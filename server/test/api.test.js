import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';

let server;
let origin;
let sessionCookie;

async function request(path, { body, cookie, ...options } = {}) {
  const response = await fetch(`${origin}${path}`, {
    ...options,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(cookie ? { Cookie: cookie } : {}),
      ...options.headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = response.status === 204 ? null : await response.json();
  return { response, data };
}

before(async () => {
  process.env.DATABASE_PATH = ':memory:';
  process.env.SESSION_SECRET = 'test-session-secret-that-is-long-enough-for-tests';
  process.env.NODE_ENV = 'test';

  const { app } = await import('../src/app.js');
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test('public learning endpoints return seeded content and useful search results', async () => {
  const health = await request('/api/health');
  assert.equal(health.response.status, 200);
  assert.deepEqual(health.data, { status: 'ok' });
  assert.ok(health.response.headers.get('content-security-policy'));
  assert.equal(health.response.headers.get('x-powered-by'), null);

  const missingEndpoint = await request('/api/not-a-route');
  assert.equal(missingEndpoint.response.status, 404);
  assert.deepEqual(missingEndpoint.data, { error: 'API endpoint not found.' });

  const topics = await request('/api/topics');
  assert.equal(topics.data.length, 6);

  const lessons = await request('/api/lessons');
  assert.equal(lessons.data.length, 12);
  assert.ok(lessons.data.every((lesson) => Array.isArray(lesson.content.concepts)));

  const lesson = await request('/api/lessons/what-is-artificial-intelligence');
  assert.equal(lesson.response.status, 200);
  assert.equal(lesson.data.previous, null);
  assert.equal(lesson.data.next.title, 'Where AI Fits Into Everyday Life');

  const algorithms = await request('/api/algorithms');
  assert.equal(algorithms.data.length, 7);
  const tutorials = await request('/api/python');
  assert.equal(tutorials.data.length, 8);

  const search = await request('/api/search?q=K-Means');
  assert.equal(search.response.status, 200);
  assert.ok(search.data.some((result) => result.type === 'algorithm' && result.slug === 'k-means-clustering'));

  const invalidSearch = await request('/api/search?q=%20');
  assert.equal(invalidSearch.response.status, 400);
});

test('quiz answer feedback and result scoring are calculated by the API', async () => {
  const quiz = await request('/api/quiz');
  assert.equal(quiz.data.length, 12);
  assert.ok(quiz.data.every((question) => question.options.length === 4));

  const answer = { questionId: quiz.data[0].id, optionIndex: 0 };
  const feedback = await request('/api/quiz/check', { method: 'POST', body: answer });
  assert.equal(feedback.response.status, 200);

  const result = await request('/api/quiz/results', { method: 'POST', body: { answers: [answer] } });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.total, 1);
  assert.equal(result.data.score, Number(feedback.data.correct));
  assert.equal(result.data.saved, false);
});

test('registration, learning progress, bookmarks, quiz history, and logout work together', async () => {
  const anonymousDashboard = await request('/api/dashboard');
  assert.equal(anonymousDashboard.response.status, 401);

  const tooManyPasswordBytes = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Test Learner', email: 'long-password@example.test', password: 'é'.repeat(37) },
  });
  assert.equal(tooManyPasswordBytes.response.status, 400);

  const email = `learner-${Date.now()}@example.test`;
  const registration = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Test Learner', email, password: 'a-secure-test-password' },
  });
  assert.equal(registration.response.status, 201);
  assert.equal(registration.data.user.email, email);
  assert.deepEqual(Object.keys(registration.data.user), ['id', 'name', 'email']);
  assert.ok(registration.response.headers.get('set-cookie'));
  assert.match(registration.response.headers.get('set-cookie'), /HttpOnly/i);
  assert.match(registration.response.headers.get('set-cookie'), /SameSite=Lax/i);
  sessionCookie = registration.response.headers.get('set-cookie').split(';', 1)[0];

  const duplicate = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Test Learner', email, password: 'a-secure-test-password' },
  });
  assert.equal(duplicate.response.status, 409);

  const previousSession = sessionCookie;
  const login = await request('/api/auth/login', {
    method: 'POST',
    cookie: previousSession,
    body: { email, password: 'a-secure-test-password' },
  });
  assert.equal(login.response.status, 200);
  assert.deepEqual(Object.keys(login.data.user), ['id', 'name', 'email']);
  const renewedCookie = login.response.headers.get('set-cookie').split(';', 1)[0];
  assert.notEqual(renewedCookie, previousSession);
  const previousSessionAccess = await request('/api/dashboard', { cookie: previousSession });
  assert.equal(previousSessionAccess.response.status, 401);
  sessionCookie = renewedCookie;

  const lessons = await request('/api/lessons');
  const lessonId = lessons.data[0].id;
  const progress = await request('/api/progress', {
    method: 'POST',
    cookie: sessionCookie,
    body: { lessonId },
  });
  assert.equal(progress.response.status, 201);
  assert.equal(progress.data.completed, true);

  const bookmark = await request(`/api/saved-lessons/${lessonId}`, {
    method: 'POST',
    cookie: sessionCookie,
  });
  assert.deepEqual(bookmark.data, { saved: true });

  const quiz = await request('/api/quiz');
  const quizResult = await request('/api/quiz/results', {
    method: 'POST',
    cookie: sessionCookie,
    body: { answers: [{ questionId: quiz.data[0].id, optionIndex: 0 }] },
  });
  assert.equal(quizResult.data.saved, true);

  const dashboard = await request('/api/dashboard', { cookie: sessionCookie });
  assert.equal(dashboard.response.status, 200);
  assert.equal(dashboard.data.progress.completed, 1);
  assert.equal(dashboard.data.savedLessons.length, 1);
  assert.equal(dashboard.data.quizResults.length, 1);

  const logout = await request('/api/auth/logout', { method: 'POST', cookie: sessionCookie });
  assert.equal(logout.response.status, 204);
  const signedOutDashboard = await request('/api/dashboard', { cookie: sessionCookie });
  assert.equal(signedOutDashboard.response.status, 401);
});
