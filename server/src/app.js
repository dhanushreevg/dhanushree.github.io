import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { database } from './database.js';
import { SQLiteSessionStore } from './session-store.js';

const app = express();
const allowedOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';
const sessionSecret = process.env.SESSION_SECRET;
if (process.env.NODE_ENV === 'production' && (!sessionSecret || sessionSecret.length < 32)) {
  throw new Error('Set SESSION_SECRET to a random value of at least 32 characters in production.');
}
app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
app.use(helmet());
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(session({
  store: new SQLiteSessionStore(),
  secret: sessionSecret ?? 'development-only-change-this-secret-before-deploying',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
}));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });
const userById = database.prepare('SELECT id, name, email FROM users WHERE id = ?');
const passwordSchema = z.string().min(8).max(72)
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 bytes or fewer.');
const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(254),
  password: passwordSchema,
});
const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72)
    .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 bytes or fewer.'),
});
const progressSchema = z.object({ lessonId: z.number().int().positive() });
const answerSchema = z.object({
  questionId: z.number().int().positive(),
  optionIndex: z.number().int().min(0).max(3),
});
const answersSchema = z.object({
  answers: z.array(z.object({
    questionId: z.number().int().positive(),
    optionIndex: z.number().int().min(0).max(3),
  })).min(1).max(20),
}).superRefine(({ answers }, context) => {
  const ids = answers.map((answer) => answer.questionId);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Each question can only be answered once.' });
  }
});

function validate(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const error = new Error(result.error.issues[0]?.message ?? 'Invalid request.');
    error.status = 400;
    throw error;
  }
  return result.data;
}

function requireUser(request, response, next) {
  if (!request.session.userId) return response.status(401).json({ error: 'Please sign in to access your learning dashboard.' });
  next();
}

function regenerateSession(request) {
  return new Promise((resolve, reject) => {
    request.session.regenerate((error) => error ? reject(error) : resolve());
  });
}

function lessonDto(row) {
  return { ...row, content: JSON.parse(row.content) };
}

app.get('/api/health', (_request, response) => response.json({ status: 'ok' }));
app.get('/api/overview', (_request, response) => {
  response.json({
    topics: database.prepare('SELECT COUNT(*) AS count FROM topics').get().count,
    lessons: database.prepare('SELECT COUNT(*) AS count FROM lessons').get().count,
    algorithms: database.prepare('SELECT COUNT(*) AS count FROM algorithms').get().count,
  });
});

app.get('/api/topics', (_request, response) => {
  const topics = database.prepare(`
    SELECT t.*, COUNT(l.id) AS lesson_count
    FROM topics t LEFT JOIN lessons l ON l.topic_id = t.id
    GROUP BY t.id ORDER BY t.sort_order
  `).all();
  response.json(topics);
});

app.get('/api/topics/:slug', (request, response) => {
  const topic = database.prepare('SELECT * FROM topics WHERE slug = ?').get(request.params.slug);
  if (!topic) return response.status(404).json({ error: 'Topic not found.' });
  const lessons = database.prepare('SELECT * FROM lessons WHERE topic_id = ? ORDER BY sort_order').all(topic.id).map(lessonDto);
  response.json({ ...topic, lessons });
});

app.get('/api/lessons', (_request, response) => {
  response.json(database.prepare(`
    SELECT l.*, t.title AS topic_title, t.slug AS topic_slug
    FROM lessons l JOIN topics t ON t.id = l.topic_id
    ORDER BY t.sort_order, l.sort_order
  `).all().map(lessonDto));
});

app.get('/api/lessons/:slug', (request, response) => {
  const lesson = database.prepare(`
    SELECT l.*, t.title AS topic_title, t.slug AS topic_slug
    FROM lessons l JOIN topics t ON t.id = l.topic_id WHERE l.slug = ?
  `).get(request.params.slug);
  if (!lesson) return response.status(404).json({ error: 'Lesson not found.' });
  const lessons = database.prepare('SELECT slug, title FROM lessons WHERE topic_id = ? ORDER BY sort_order').all(lesson.topic_id);
  const index = lessons.findIndex((item) => item.slug === lesson.slug);
  response.json({ ...lessonDto(lesson), previous: lessons[index - 1] ?? null, next: lessons[index + 1] ?? null });
});

app.get('/api/algorithms', (_request, response) => {
  response.json(database.prepare('SELECT * FROM algorithms ORDER BY id').all());
});

app.get('/api/python', (_request, response) => {
  response.json(database.prepare('SELECT * FROM python_tutorials ORDER BY sort_order').all());
});

app.get('/api/search', (request, response) => {
  const query = z.string().trim().min(1).max(100).safeParse(request.query.q);
  if (!query.success) return response.status(400).json({ error: 'Enter a search term between 1 and 100 characters.' });
  const pattern = `%${query.data.replace(/[%_\\]/g, '\\$&')}%`;
  const results = [
    ...database.prepare(`SELECT slug, title, summary, 'lesson' AS type FROM lessons WHERE title LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\'`).all(pattern, pattern),
    ...database.prepare(`SELECT slug, title, description AS summary, 'topic' AS type FROM topics WHERE title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\'`).all(pattern, pattern),
    ...database.prepare(`SELECT slug, title, summary, 'algorithm' AS type FROM algorithms WHERE title LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\'`).all(pattern, pattern),
    ...database.prepare(`SELECT slug, title, summary, 'python' AS type FROM python_tutorials WHERE title LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\'`).all(pattern, pattern),
  ].slice(0, 20);
  response.json(results);
});

app.get('/api/quiz', (_request, response) => {
  const questions = database.prepare('SELECT id, prompt, options, topic FROM quiz_questions ORDER BY id').all()
    .map(({ options, ...question }) => ({ ...question, options: JSON.parse(options) }));
  response.json(questions);
});

app.post('/api/quiz/check', (request, response) => {
  const { questionId, optionIndex } = validate(answerSchema, request.body);
  const question = database.prepare('SELECT correct_index, explanation FROM quiz_questions WHERE id = ?').get(questionId);
  if (!question) return response.status(404).json({ error: 'Quiz question not found.' });
  response.json({ correct: question.correct_index === optionIndex, explanation: question.explanation });
});

app.post('/api/quiz/results', (request, response) => {
  const { answers } = validate(answersSchema, request.body);
  const questionIds = answers.map(({ questionId }) => questionId);
  const questions = database.prepare(`SELECT id, correct_index, explanation FROM quiz_questions WHERE id IN (${questionIds.map(() => '?').join(',')})`).all(...questionIds);
  if (questions.length !== questionIds.length) return response.status(400).json({ error: 'One or more quiz questions are no longer available.' });
  const byId = new Map(questions.map((question) => [question.id, question]));
  const details = answers.map(({ questionId, optionIndex }) => ({
    questionId,
    correct: byId.get(questionId).correct_index === optionIndex,
    explanation: byId.get(questionId).explanation,
  }));
  const score = details.filter((detail) => detail.correct).length;
  if (request.session.userId) {
    database.prepare('INSERT INTO quiz_results (user_id, score, total) VALUES (?, ?, ?)').run(request.session.userId, score, answers.length);
  }
  response.json({ score, total: answers.length, details, saved: Boolean(request.session.userId) });
});

app.post('/api/auth/register', authLimiter, async (request, response, next) => {
  try {
    const { name, email, password } = validate(registerSchema, request.body);
    if (database.prepare('SELECT 1 FROM users WHERE email = ? COLLATE NOCASE').get(email)) {
      return response.status(409).json({ error: 'An account with that email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const result = database.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)').run(name, email.toLowerCase(), passwordHash);
    await regenerateSession(request);
    request.session.userId = Number(result.lastInsertRowid);
    response.status(201).json({ user: userById.get(request.session.userId) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/login', authLimiter, async (request, response, next) => {
  try {
    const { email, password } = validate(loginSchema, request.body);
    const user = database.prepare('SELECT id, name, email, password_hash FROM users WHERE email = ? COLLATE NOCASE').get(email);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return response.status(401).json({ error: 'Email or password is incorrect.' });
    }
    await regenerateSession(request);
    request.session.userId = user.id;
    response.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', (request, response, next) => {
  if (!request.session.userId) return response.json({ user: null });
  const user = userById.get(request.session.userId);
  if (!user) {
    return request.session.destroy((error) => {
      if (error) return next(error);
      response.json({ user: null });
    });
  }
  response.json({ user });
});

app.post('/api/auth/logout', (request, response, next) => {
  request.session.destroy((error) => {
    if (error) return next(error);
    response.clearCookie('connect.sid', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
    response.status(204).end();
  });
});

app.post('/api/progress', requireUser, (request, response) => {
  const { lessonId } = validate(progressSchema, request.body);
  const lesson = database.prepare('SELECT id FROM lessons WHERE id = ?').get(lessonId);
  if (!lesson) return response.status(404).json({ error: 'Lesson not found.' });
  database.prepare('INSERT OR IGNORE INTO progress (user_id, lesson_id) VALUES (?, ?)').run(request.session.userId, lessonId);
  response.status(201).json({ completed: true });
});

app.post('/api/saved-lessons/:lessonId', requireUser, (request, response) => {
  const lessonId = Number(request.params.lessonId);
  if (!Number.isSafeInteger(lessonId) || lessonId < 1) return response.status(400).json({ error: 'Invalid lesson ID.' });
  if (!database.prepare('SELECT id FROM lessons WHERE id = ?').get(lessonId)) return response.status(404).json({ error: 'Lesson not found.' });
  const existing = database.prepare('SELECT 1 FROM saved_lessons WHERE user_id = ? AND lesson_id = ?').get(request.session.userId, lessonId);
  if (existing) {
    database.prepare('DELETE FROM saved_lessons WHERE user_id = ? AND lesson_id = ?').run(request.session.userId, lessonId);
    return response.json({ saved: false });
  }
  database.prepare('INSERT INTO saved_lessons (user_id, lesson_id) VALUES (?, ?)').run(request.session.userId, lessonId);
  response.json({ saved: true });
});

app.get('/api/dashboard', requireUser, (request, response) => {
  const userId = request.session.userId;
  const completedLessons = database.prepare(`
    SELECT l.id, l.slug, l.title, t.title AS topic_title, p.completed_at
    FROM progress p JOIN lessons l ON l.id = p.lesson_id
    JOIN topics t ON t.id = l.topic_id WHERE p.user_id = ? ORDER BY p.completed_at DESC
  `).all(userId);
  const savedLessons = database.prepare(`
    SELECT l.id, l.slug, l.title, t.title AS topic_title, s.saved_at
    FROM saved_lessons s JOIN lessons l ON l.id = s.lesson_id
    JOIN topics t ON t.id = l.topic_id WHERE s.user_id = ? ORDER BY s.saved_at DESC
  `).all(userId);
  const quizResults = database.prepare('SELECT score, total, completed_at FROM quiz_results WHERE user_id = ? ORDER BY completed_at DESC LIMIT 10').all(userId);
  const recentActivity = [
    ...completedLessons.map((lesson) => ({ type: 'lesson', title: `Completed ${lesson.title}`, at: lesson.completed_at })),
    ...quizResults.map((result) => ({ type: 'quiz', title: `Scored ${result.score} of ${result.total} on the AI quiz`, at: result.completed_at })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  response.json({
    progress: {
      completed: completedLessons.length,
      total: database.prepare('SELECT COUNT(*) AS count FROM lessons').get().count,
      completedLessons,
    },
    savedLessons,
    quizResults,
    recentActivity,
  });
});

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API endpoint not found.' });
});

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && 'body' in error) return response.status(400).json({ error: 'Request body must be valid JSON.' });
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  response.status(status).json({ error: error.status ? error.message : 'Something went wrong. Please try again.' });
});

export { app };
