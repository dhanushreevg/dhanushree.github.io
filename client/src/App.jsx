import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, BrainCircuit, Check, CheckCircle2,
  ChevronRight, CircleHelp, Clock3, Code2, Github, GraduationCap, Layers3, Linkedin, LogOut, Menu, MessageCircle,
  Network, ScanEye, Search, Sparkles, Target, Trophy, WandSparkles, X,
} from 'lucide-react';
import { api, useApiData } from './services/api.js';

const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

function App() {
  const [user, setUser] = useState(null);
  const [userLoaded, setUserLoaded] = useState(false);

  useEffect(() => {
    api('/auth/me')
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => setUser(null))
      .finally(() => setUserLoaded(true));
  }, []);

  const context = useMemo(() => ({ user, setUser, userLoaded }), [user, userLoaded]);
  return (
    <AppContext.Provider value={context}>
      <div className="app-shell">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/topics/:slug" element={<TopicPage />} />
            <Route path="/lessons/:slug" element={<LessonPage />} />
            <Route path="/algorithms" element={<AlgorithmsPage />} />
            <Route path="/python" element={<PythonPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AppContext.Provider>
  );
}

function Header() {
  const { user, setUser } = useApp();
  const [searchValue, setSearchValue] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const navigate = useNavigate();
  const searchInput = useRef(null);

  useEffect(() => {
    function focusSearch(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  async function logout() {
    setLogoutError('');
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      navigate('/');
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  function search(event) {
    event.preventDefault();
    const query = searchValue.trim();
    if (query) navigate(`/search?q=${encodeURIComponent(query)}`);
    setMenuOpen(false);
  }

  const links = [
    ['/explore', 'Explore'],
    ['/algorithms', 'Algorithms'],
    ['/python', 'Python lab'],
    ['/quiz', 'AI quiz'],
  ];

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="AI Explorer home">
          <span className="brand-mark"><Sparkles size={19} strokeWidth={2.5} /></span>
          <span>ai<span className="brand-accent">explorer</span></span>
        </Link>
        <button className="icon-button mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="main-navigation">
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav id="main-navigation" className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {links.map(([href, label]) => (
            <NavLink key={href} to={href} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className={`header-actions ${menuOpen ? 'is-open' : ''}`}>
          <form className="header-search" onSubmit={search} role="search">
            <Search size={16} aria-hidden="true" />
            <input ref={searchInput} aria-label="Search AI Explorer" placeholder="Search lessons..." value={searchValue} onChange={(event) => setSearchValue(event.target.value)} />
            <kbd>⌘ K</kbd>
          </form>
          {user ? (
            <>
              <Link className="avatar-link" to="/dashboard" aria-label="Open dashboard">{user.name.slice(0, 1).toUpperCase()}</Link>
              <button className="icon-button" aria-label="Sign out" onClick={logout}><LogOut size={18} /></button>
            </>
          ) : <Link className="button button-dark button-small" to="/login">Sign in <ArrowRight size={15} /></Link>}
        </div>
        {logoutError && <p className="header-error" role="alert">{logoutError}</p>}
      </div>
    </header>
  );
}

function Footer() {
  const location = useLocation();
  const shareUrl = encodeURIComponent(new URL(`${location.pathname}${location.search}`, window.location.origin).toString());
  const shareText = encodeURIComponent('Explore AI Explorer — a friendly place to learn AI, machine learning, and Python.');
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link className="brand footer-brand" to="/"><span className="brand-mark"><Sparkles size={17} /></span><span>ai<span className="brand-accent">explorer</span></span></Link>
        <p>Explore. Learn. Experiment. Build.</p>
        <div className="footer-links">
          <Link to="/explore">Explore</Link><Link to="/python">Python lab</Link><Link to="/quiz">AI quiz</Link>
        </div>
        <div className="footer-social" aria-label="Share AI Explorer">
          <a href="https://github.com/dhanushreevg/dhanushree.github.io" target="_blank" rel="noreferrer" aria-label="AI Explorer on GitHub"><Github size={15} /></a>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noreferrer" aria-label="Share AI Explorer on LinkedIn"><Linkedin size={15} /></a>
          <a href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`} target="_blank" rel="noreferrer" aria-label="Share AI Explorer on X">𝕏</a>
        </div>
        <span className="footer-note">Made for curious minds.</span>
      </div>
    </footer>
  );
}

function ButtonLink({ to, children, variant = 'primary', className = '', ...props }) {
  return <Link className={`button button-${variant} ${className}`} to={to} {...props}>{children}</Link>;
}

function SectionHeading({ eyebrow, title, description, link, linkLabel = 'Explore all' }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {link && <Link to={link} className="text-link">{linkLabel}<ArrowRight size={16} /></Link>}
    </div>
  );
}

function Loading({ label = 'Loading learning content...' }) {
  return <div className="state-card" role="status"><span className="spinner" />{label}</div>;
}

function ErrorState({ message, retry }) {
  return <div className="state-card error-state" role="alert"><CircleHelp size={20} /><span>{message}</span>{retry && <button className="text-link" onClick={retry}>Try again</button>}</div>;
}

function EmptyState({ title, children }) {
  return <div className="empty-state"><span className="empty-icon"><BookOpen size={22} /></span><h3>{title}</h3><p>{children}</p></div>;
}

function HomePage() {
  const { data: topics, loading, error } = useApiData('/topics');
  const { data: overview, error: overviewError } = useApiData('/overview');
  const { data: algorithms, loading: algorithmsLoading, error: algorithmsError } = useApiData('/algorithms');
  const { data: lessons, loading: lessonsLoading, error: lessonsError } = useApiData('/lessons');
  const featuredTopics = topics?.slice(0, 3) ?? [];
  const featuredAlgorithms = algorithms?.slice(0, 3) ?? [];

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="live-dot" /> A CLEAR PATH INTO AI</div>
            <h1>Understand AI,<br /><span>one idea at a time.</span></h1>
            <p className="hero-description">Start with the fundamentals, see how real methods work, then try a little Python. Short lessons keep each new idea approachable.</p>
            <div className="hero-actions">
              <ButtonLink to="/explore" variant="primary">Browse learning paths <ArrowRight size={17} /></ButtonLink>
              <ButtonLink to="/quiz" variant="outline"><CircleHelp size={16} /> Try a quick quiz</ButtonLink>
            </div>
            <div className="hero-proof" aria-label="What you can do on AI Explorer">
              <span><Check size={14} /> Beginner-friendly</span>
              <span><Check size={14} /> Practical examples</span>
              <span><Check size={14} /> Copyable Python</span>
            </div>
          </div>
          <div className="hero-art" aria-label="A simplified machine learning example">
            <div className="model-board">
              <div className="model-board-heading"><span><span className="board-dot" /> A SIMPLE MODEL FLOW</span><span>EXAMPLE 01</span></div>
              <div className="model-flow">
                <div className="model-step model-input"><span className="model-step-icon"><Layers3 size={19} /></span><span className="model-step-number">01 · INPUT</span><strong>Examples</strong><small>Past home sales</small></div>
                <ArrowRight className="model-flow-arrow" size={18} aria-hidden="true" />
                <div className="model-step model-learning"><span className="model-step-icon"><BrainCircuit size={19} /></span><span className="model-step-number">02 · LEARN</span><strong>Find a pattern</strong><small>Size and location</small></div>
                <ArrowRight className="model-flow-arrow" size={18} aria-hidden="true" />
                <div className="model-step model-output"><span className="model-step-icon"><Target size={19} /></span><span className="model-step-number">03 · PREDICT</span><strong>Estimate</strong><small>A new home’s price</small></div>
              </div>
              <p className="model-insight"><Sparkles size={16} /> A model uses examples to make a useful estimate—not a guaranteed answer.</p>
              <div className="model-board-footer"><span>DATA</span><i /><span>PATTERN</span><i /><span>PREDICTION</span></div>
            </div>
          </div>
        </div>
        <div className="hero-bottom">
          <span>LEARN THE IDEAS. SEE THEM IN PRACTICE.</span>
          <div><span>FOUNDATIONS</span><span>MODEL FAMILIES</span><span>PYTHON PRACTICE</span></div>
        </div>
      </section>

      <section className="content-section path-section">
        <div className="container">
          <SectionHeading eyebrow="A GOOD PLACE TO BEGIN" title="Find your learning path" description="No intimidating jargon. Just thoughtful, bite-sized ways into the world of AI." link="/explore" />
          {loading && <Loading />}
          {error && <ErrorState message={error} />}
          {!loading && !error && <div className="path-grid">
            {featuredTopics.map((topic) => <TopicCard topic={topic} key={topic.slug} />)}
            <PythonPathCard />
          </div>}
        </div>
      </section>

      <section className="concept-band">
        <div className="container concept-layout">
          <div className="concept-copy">
            <span className="eyebrow">THE BIG PICTURE</span><h2>AI is a big field.<br /><span>We make it feel smaller.</span></h2>
            <p>Start with what a model learns, explore what it can do, then connect the dots. Each concept builds on the last—without asking you to know it all already.</p>
            <ButtonLink to="/explore" variant="dark">Explore all topics <ArrowRight size={16} /></ButtonLink>
          </div>
          <div className="concept-map">
            <div className="map-line line-a" /><div className="map-line line-b" /><div className="map-line line-c" /><div className="map-line line-d" />
            <Link to="/topics/artificial-intelligence" className="map-node node-main"><Sparkles size={24} /><b>Artificial<br />intelligence</b></Link>
            <Link to="/topics/machine-learning" className="map-node node-ml"><span className="node-symbol">01</span><b>Machine<br />learning</b></Link>
            <Link to="/topics/deep-learning" className="map-node node-dl"><span className="node-symbol">02</span><b>Deep<br />learning</b></Link>
            <Link to="/topics/natural-language-processing" className="map-node node-nlp"><span className="node-symbol">Aa</span><b>Language</b></Link>
            <Link to="/topics/computer-vision" className="map-node node-cv"><span className="node-symbol">◉</span><b>Vision</b></Link>
            <span className="map-caption">Choose a node to open its learning path <ArrowDownRight size={14} /></span>
          </div>
        </div>
      </section>

      <section className="content-section lesson-picks-section">
        <div className="container">
          <SectionHeading eyebrow="START WITH A LESSON" title="Small reads, useful ideas." description="Pick a short introduction and build your understanding one step at a time." link="/explore" linkLabel="Browse all paths" />
          {lessonsLoading && <Loading />}
          {lessonsError && <ErrorState message={lessonsError} />}
          {!lessonsLoading && !lessonsError && <div className="lesson-picks-grid">
            {lessons?.slice(0, 3).map((lesson, index) => <Link className={`lesson-pick-card lesson-pick-${index + 1}`} to={`/lessons/${lesson.slug}`} key={lesson.id}>
              <span className="lesson-pick-topic">{lesson.topic_title}</span>
              <h3>{lesson.title}</h3>
              <p>{lesson.summary}</p>
              <span className="lesson-pick-meta"><Clock3 size={14} /> {lesson.duration} min <ArrowUpRight size={15} /></span>
            </Link>)}
          </div>}
        </div>
      </section>

      <QuickQuizPreview />

      <section className="content-section algorithm-section">
        <div className="container">
          <SectionHeading eyebrow="TOOLS FOR THINKING" title="Algorithms, without the mystery" description="Get to know the building blocks behind the predictions and patterns you hear about." link="/algorithms" />
          {algorithmsLoading && <Loading />}
          {algorithmsError && <ErrorState message={algorithmsError} />}
          {!algorithmsLoading && !algorithmsError && <div className="algorithm-grid">
            {featuredAlgorithms.map((algorithm, index) => <AlgorithmCard algorithm={algorithm} index={index} key={algorithm.slug} />)}
          </div>}
        </div>
      </section>

      <section className="numbers-section">
        <div className="container numbers-inner">
          <div className="numbers-copy"><span className="eyebrow eyebrow-light">BUILT FOR THE CURIOUS</span><h2>Learn something<br />real. At your pace.</h2><p>Explore a growing collection of clear explanations, practical examples, and beginner-friendly learning paths.</p></div>
          <div className="number-cards">
            {overviewError ? <ErrorState message={overviewError} /> : <>
              {overview ? <>
                <div className="number-card"><span className="number-icon"><Layers3 size={19} /></span><strong>{overview.topics}</strong><span>learning paths</span></div>
                <div className="number-card"><span className="number-icon number-icon-orange"><BookOpen size={19} /></span><strong>{overview.lessons}</strong><span>short lessons</span></div>
                <div className="number-card"><span className="number-icon number-icon-blue"><Target size={19} /></span><strong>{overview.algorithms}</strong><span>algorithms to explore</span></div>
              </> : <p className="number-load-state" role="status">Loading current content counts…</p>}
            </>}
          </div>
          <small className="numbers-footnote">Counts reflect the learning content currently available on AI Explorer.</small>
        </div>
      </section>

      <section className="content-section final-cta-section">
        <div className="container final-cta"><div className="cta-sparkle"><Sparkles size={22} /></div><div><span className="eyebrow">YOUR NEXT IDEA STARTS HERE</span><h2>Ready to get curious?</h2><p>Take a quick quiz, explore your first topic, or make something with Python.</p></div><ButtonLink to="/quiz" variant="dark">Try the AI quiz <ArrowRight size={16} /></ButtonLink></div>
      </section>
    </>
  );
}

function TopicCard({ topic }) {
  const icons = {
    sparkles: Sparkles,
    'brain-circuit': BrainCircuit,
    network: Network,
    'message-circle': MessageCircle,
    'scan-eye': ScanEye,
    'wand-sparkles': WandSparkles,
  };
  const TopicIcon = icons[topic.icon] ?? BookOpen;
  return (
    <Link to={`/topics/${topic.slug}`} className={`path-card topic-card card-${topic.color}`}>
      <div className="path-card-top"><span className={`topic-icon topic-${topic.color}`}><TopicIcon size={21} /></span><span className="card-arrow"><ArrowUpRight size={18} /></span></div>
      <span className="card-tag">{topic.level} LEARNING PATH</span><h3>{topic.title}</h3><p>{topic.description}</p>
      <span className="card-meta"><BookOpen size={14} /> {topic.lesson_count} {topic.lesson_count === 1 ? 'lesson' : 'lessons'} <span className="meta-spacer" /><span className="meta-level">{topic.level}</span></span>
    </Link>
  );
}

function PythonPathCard() {
  return <Link to="/python" className="path-card python-card">
    <div className="path-card-top"><span className="topic-icon topic-yellow"><Code2 size={22} /></span><span className="card-arrow"><ArrowUpRight size={18} /></span></div>
    <span className="card-tag">HANDS-ON PRACTICE</span><h3>Python for AI</h3><p>Get comfortable with the language behind data science and machine learning.</p>
    <span className="card-meta"><BookOpen size={14} /> 8 tutorials <span className="meta-spacer" /><span className="meta-level">Beginner</span></span>
  </Link>;
}

function QuickQuizPreview() {
  const { data: questions, loading, error: loadError } = useApiData('/quiz');
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const question = questions?.[0];

  async function answer(optionIndex) {
    if (!question || selected !== null || checking) return;
    setSelected(optionIndex);
    setChecking(true);
    setError('');
    try {
      setFeedback(await api('/quiz/check', {
        method: 'POST',
        body: JSON.stringify({ questionId: question.id, optionIndex }),
      }));
    } catch (requestError) {
      setSelected(null);
      setError(requestError.message);
    } finally {
      setChecking(false);
    }
  }

  return <section className="quick-check-section">
    <div className="container quick-check-layout">
      <div className="quick-check-intro">
        <span className="eyebrow">TRY A QUESTION</span>
        <h2>See what you already know.</h2>
        <p>Choose an answer to get instant feedback. The full quiz has twelve questions and saves scores when you’re signed in.</p>
        <ButtonLink to="/quiz" variant="outline">Open the full quiz <ArrowRight size={15} /></ButtonLink>
      </div>
      <div className="quick-check-card">
        {loading && <Loading label="Loading a sample question..." />}
        {loadError && <ErrorState message={loadError} />}
        {question && <>
          <div className="quick-check-heading"><span>QUICK CHECK</span><span className="quiz-topic">{question.topic}</span></div>
          <h3>{question.prompt}</h3>
          <div className="quick-check-options">{question.options.map((option, index) => {
            const isSelected = selected === index;
            const answerClass = feedback && isSelected ? feedback.correct ? 'correct-answer' : 'incorrect-answer' : '';
            return <button type="button" className={`answer-option ${answerClass}`} key={option} disabled={selected !== null || checking} onClick={() => answer(index)}>
              <span className="answer-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>
              {feedback && isSelected && <span className="answer-feedback">{feedback.correct ? <CheckCircle2 size={17} /> : <X size={17} />}</span>}
            </button>;
          })}</div>
          {checking && <p className="quick-check-status" role="status">Checking your answer…</p>}
          {feedback && <p className={`quick-check-feedback ${feedback.correct ? 'answer-is-correct' : 'answer-is-incorrect'}`} role="status">
            <strong>{feedback.correct ? 'That’s right.' : 'Not quite.'}</strong> {feedback.explanation}
          </p>}
          {error && <p className="form-error" role="alert">{error}</p>}
        </>}
      </div>
    </div>
  </section>;
}

function ExplorePage() {
  const { data: topics, loading, error } = useApiData('/topics');
  const [filter, setFilter] = useState('all');
  const groups = [
    { id: 'all', label: 'All paths' },
    { id: 'foundations', label: 'Foundations' },
    { id: 'models', label: 'Model families' },
    { id: 'applications', label: 'Application areas' },
    { id: 'python', label: 'Python' },
  ];
  const groupSlugs = {
    foundations: ['artificial-intelligence', 'machine-learning'],
    models: ['deep-learning', 'generative-ai'],
    applications: ['natural-language-processing', 'computer-vision'],
  };
  const visibleTopics = topics?.filter((topic) => filter === 'all' || groupSlugs[filter]?.includes(topic.slug)) ?? [];
  const showPython = filter === 'all' || filter === 'foundations' || filter === 'python';

  return <section className="page-section"><div className="container">
    <PageIntro eyebrow="YOUR LEARNING MAP" title="Explore AI, one idea at a time." description="Pick a path that catches your eye. Every lesson starts with the basics and connects the idea to the world around you." />
    {loading && <Loading />}{error && <ErrorState message={error} />}
    {!loading && !error && <>
      <div className="topic-filters" role="group" aria-label="Filter learning paths">
        {groups.map((group) => <button key={group.id} type="button" className={filter === group.id ? 'topic-filter active' : 'topic-filter'} aria-pressed={filter === group.id} onClick={() => setFilter(group.id)}>{group.label}</button>)}
      </div>
      <div className="path-grid explore-grid">
        {visibleTopics.map((topic) => <TopicCard key={topic.slug} topic={topic} />)}
        {showPython && <PythonPathCard />}
      </div>
      {!visibleTopics.length && !showPython && <EmptyState title="No paths in this group">Choose another filter to keep exploring.</EmptyState>}
    </>}
  </div></section>;
}

function PageIntro({ eyebrow, title, description }) {
  return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>;
}

function TopicPage() {
  const { slug } = useParams();
  const { data: topic, loading, error } = useApiData(`/topics/${slug}`);
  return <section className="page-section"><div className="container">
    <Link className="back-link" to="/explore"><ArrowLeft size={15} /> All learning paths</Link>
    {loading && <Loading />}{error && <ErrorState message={error} />}
    {topic && <><div className="topic-hero"><span className={`topic-icon topic-${topic.color}`}><Sparkles size={22} /></span><span className="eyebrow">{topic.level} LEARNING PATH</span><h1>{topic.title}</h1><p>{topic.description}</p><div className="topic-stats"><span><BookOpen size={15} /> {topic.lessons.length} {topic.lessons.length === 1 ? 'lesson' : 'lessons'}</span><span><Clock3 size={15} /> {topic.lessons.reduce((total, lesson) => total + lesson.duration, 0)} minutes</span></div></div>
      <div className="lesson-list-heading"><h2>Start learning</h2><span>Lessons in this path</span></div>
      <div className="lesson-list">{topic.lessons.map((lesson, index) => <Link className="lesson-row" to={`/lessons/${lesson.slug}`} key={lesson.id}><span className="lesson-number">{String(index + 1).padStart(2, '0')}</span><span className="lesson-row-copy"><strong>{lesson.title}</strong><span>{lesson.summary}</span></span><span className="lesson-duration"><Clock3 size={14} /> {lesson.duration} min</span><ChevronRight size={18} className="lesson-chevron" /></Link>)}</div>
    </>}
  </div></section>;
}

function LessonPage() {
  const { slug } = useParams();
  const { data: lesson, loading, error } = useApiData(`/lessons/${slug}`);
  const { user } = useApp();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    setSaved(false);
    setCompleted(false);
    setMessage('');
    if (!user || !lesson) return undefined;
    let active = true;
    api('/dashboard')
      .then(({ savedLessons, progress }) => {
        if (!active) return;
        setSaved(savedLessons.some((savedLesson) => savedLesson.id === lesson.id));
        setCompleted(progress.completedLessons.some((completedLesson) => completedLesson.id === lesson.id));
      })
      .catch((statusError) => active && setMessage(statusError.message));
    return () => { active = false; };
  }, [slug, lesson?.id, user]);

  async function requireLogin() {
    if (!user) {
      setMessage('Save lessons and track your learning progress from your account.');
      return false;
    }
    return true;
  }
  async function toggleSave() {
    if (!(await requireLogin())) return;
    try {
      const result = await api(`/saved-lessons/${lesson.id}`, { method: 'POST' });
      setSaved(result.saved);
      setMessage(result.saved ? 'Lesson saved to your dashboard.' : 'Lesson removed from your saved list.');
    } catch (saveError) { setMessage(saveError.message); }
  }
  async function markComplete() {
    if (!(await requireLogin())) return;
    try {
      await api('/progress', { method: 'POST', body: JSON.stringify({ lessonId: lesson.id }) });
      setCompleted(true);
      setMessage('Progress saved to your dashboard.');
    } catch (progressError) { setMessage(progressError.message); }
  }

  return <section className="page-section lesson-page"><div className="container reading-container">
    {loading && <Loading />}{error && <ErrorState message={error} />}
    {lesson && <>
      <Link className="back-link" to={`/topics/${lesson.topic_slug}`}><ArrowLeft size={15} /> {lesson.topic_title}</Link>
      <div className="lesson-heading"><span className="eyebrow">{lesson.topic_title.toUpperCase()} · {lesson.duration} MIN READ</span><h1>{lesson.title}</h1><p>{lesson.summary}</p><div className="lesson-actions"><button className={`button ${saved ? 'button-saved' : 'button-soft'}`} onClick={toggleSave}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved' : 'Save lesson'}</button><span className="reading-tag"><GraduationCap size={16} /> Beginner friendly</span></div>{message && <p className="inline-message" role="status">{message}{!user && <> <Link to="/login">Sign in</Link> to continue.</>}</p>}</div>
      <article className="lesson-content">
        <p className="lesson-lead">{lesson.content.explanation}</p>
        <div className="lesson-callout"><span className="callout-icon"><Sparkles size={18} /></span><div><strong>Let’s make it concrete</strong><p>{lesson.content.example}</p></div></div>
        <h2>Ideas to take with you</h2><div className="concept-chips">{lesson.content.concepts.map((concept) => <span key={concept}>{concept}</span>)}</div>
        <h2>Where you’ll see it</h2><ul className="check-list">{lesson.content.applications.map((application) => <li key={application}><CheckCircle2 size={17} />{application}</li>)}</ul>
        <h2>Keep exploring</h2><div className="related-links">{lesson.content.relatedTopics.map((related) => <Link key={related.slug} to={`/topics/${related.slug}`}>{related.title}<ArrowUpRight size={15} /></Link>)}</div>
        <div className="lesson-complete"><div><strong>That’s a great start.</strong><p>Mark this lesson complete to keep track of your learning.</p></div><button className={`button ${completed ? 'button-saved' : 'button-dark'}`} onClick={markComplete}>{completed ? <><Check size={17} /> Completed</> : <>Mark as complete <Check size={17} /></>}</button></div>
      </article>
      <div className="lesson-pagination">{lesson.previous ? <Link to={`/lessons/${lesson.previous.slug}`}><span><ArrowLeft size={15} /> PREVIOUS</span><strong>{lesson.previous.title}</strong></Link> : <span />}
        {lesson.next && <Link className="next-lesson" to={`/lessons/${lesson.next.slug}`}><span>NEXT LESSON <ArrowRight size={15} /></span><strong>{lesson.next.title}</strong></Link>}</div>
    </>}
  </div></section>;
}

function AlgorithmsPage() {
  const { data: algorithms, loading, error } = useApiData('/algorithms');
  useScrollToHash(Boolean(algorithms));
  return <section className="page-section"><div className="container">
    <PageIntro eyebrow="THE TOOLKIT" title="Algorithms, made approachable." description="An algorithm is a way to turn examples into an answer. Meet the methods that power many everyday AI experiences." />
    {loading && <Loading />}{error && <ErrorState message={error} />}
    {!loading && !error && <div className="algorithm-grid algorithm-grid-full">{algorithms?.map((algorithm, index) => <AlgorithmCard key={algorithm.slug} algorithm={algorithm} index={index} expanded />)}</div>}
  </div></section>;
}

function AlgorithmCard({ algorithm, index, expanded = false }) {
  return <article id={algorithm.slug} className={`algorithm-card algorithm-${algorithm.color}`}>
    <div className="algorithm-visual"><AlgorithmVisual algorithm={algorithm} color={algorithm.color} /><span className="algorithm-number">{String(index + 1).padStart(2, '0')}</span></div>
    <span className="algorithm-category">{algorithm.category}</span><h3>{algorithm.title}</h3><p>{algorithm.summary}</p>
    {expanded && <div className="algorithm-details"><div><strong>How it works</strong><p>{algorithm.how_it_works}</p></div><div><strong>A real-world example</strong><p>{algorithm.example}</p></div></div>}
  </article>;
}

function AlgorithmVisual({ algorithm, color }) {
  const colors = { blue: '#5667e9', violet: '#8655d8', orange: '#e88647', cyan: '#41aeb8', pink: '#db5d91', purple: '#8055cc' };
  const accent = colors[color] ?? colors.blue;
  const warm = '#e89056';
  const cool = '#4c86c6';
  const diagrams = {
    'linear-regression': <>
      <path d="M18 82H145M22 15V82" stroke="#cfd4df" />
      <path d="M30 72L134 25" fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
      <g fill="#e89056"><circle cx="42" cy="68" r="3.5" /><circle cx="61" cy="59" r="3.5" /><circle cx="78" cy="54" r="3.5" /></g>
      <g fill={accent}><circle cx="96" cy="41" r="3.5" /><circle cx="116" cy="37" r="3.5" /><circle cx="128" cy="28" r="3.5" /></g>
    </>,
    'logistic-regression': <>
      <path d="M18 82H145M22 15V82" stroke="#cfd4df" />
      <path d="M25 73C56 73 60 69 70 57S83 31 96 26 118 22 140 22" fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
      <g fill="#e89056"><circle cx="35" cy="66" r="3.5" /><circle cx="49" cy="70" r="3.5" /><circle cx="62" cy="61" r="3.5" /></g>
      <g fill={cool}><circle cx="99" cy="37" r="3.5" /><circle cx="116" cy="27" r="3.5" /><circle cx="132" cy="29" r="3.5" /></g>
    </>,
    'decision-trees': <>
      <g fill="none" stroke="#9c9fb0" strokeWidth="1.5"><path d="M80 24L45 47M80 24L115 47M45 58L27 76M45 58L62 76M115 58L97 76M115 58L133 76" /></g>
      <g fill={accent} stroke="white" strokeWidth="2"><circle cx="80" cy="21" r="8" /><circle cx="45" cy="52" r="7" /><circle cx="115" cy="52" r="7" /></g>
      <g fill="#e89056" stroke="white" strokeWidth="2"><circle cx="27" cy="79" r="6" /><circle cx="62" cy="79" r="6" /></g>
      <g fill={cool} stroke="white" strokeWidth="2"><circle cx="97" cy="79" r="6" /><circle cx="133" cy="79" r="6" /></g>
    </>,
    'k-nearest-neighbors': <>
      <g fill="#e89056"><circle cx="32" cy="35" r="4" /><circle cx="47" cy="47" r="4" /><circle cx="35" cy="60" r="4" /><circle cx="56" cy="31" r="4" /></g>
      <g fill={cool}><circle cx="110" cy="34" r="4" /><circle cx="125" cy="48" r="4" /><circle cx="107" cy="62" r="4" /><circle cx="132" cy="67" r="4" /></g>
      <circle cx="77" cy="50" r="11" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="3 3" />
      <circle cx="77" cy="50" r="5" fill={accent} stroke="white" strokeWidth="2" />
    </>,
    'random-forest': <>
      <g fill="none" stroke="#9299aa" strokeWidth="1.5"><path d="M37 24L24 40M37 24L50 40M24 49L18 64M24 49L31 64M50 49L44 64M50 49L57 64M80 20L67 37M80 20L93 37M67 46L60 61M67 46L74 61M93 46L86 61M93 46L100 61M123 24L110 40M123 24L136 40M110 49L104 64M110 49L117 64M136 49L129 64M136 49L143 64" /></g>
      <g fill={accent}><circle cx="37" cy="22" r="5" /><circle cx="80" cy="18" r="5" /><circle cx="123" cy="22" r="5" /></g>
      <path d="M80 71V84M48 84H112M48 84V91M80 84V91M112 84V91" fill="none" stroke={accent} strokeWidth="2" />
    </>,
    'k-means-clustering': <>
      <g fill="#e89056"><circle cx="34" cy="35" r="4" /><circle cx="47" cy="42" r="4" /><circle cx="37" cy="55" r="4" /><circle cx="55" cy="57" r="4" /></g>
      <g fill={cool}><circle cx="104" cy="31" r="4" /><circle cx="119" cy="39" r="4" /><circle cx="108" cy="52" r="4" /><circle cx="128" cy="57" r="4" /></g>
      <g fill="#61a77d"><circle cx="66" cy="61" r="4" /><circle cx="75" cy="72" r="4" /><circle cx="87" cy="62" r="4" /><circle cx="80" cy="49" r="4" /></g>
      <g fill="white" stroke={accent} strokeWidth="2"><path d="M44 38L49 43L44 48L39 43Z" /><path d="M116 36L121 41L116 46L111 41Z" /><path d="M77 56L82 61L77 66L72 61Z" /></g>
    </>,
    'support-vector-machines': <>
      <path d="M18 82H145M22 15V82" stroke="#cfd4df" />
      <path d="M42 77L117 23" stroke={accent} strokeWidth="2.5" />
      <path d="M32 79L107 25M52 79L127 25" stroke={accent} strokeWidth="1" strokeDasharray="4 4" opacity=".55" />
      <g fill="#e89056"><circle cx="42" cy="36" r="4" /><circle cx="57" cy="49" r="4" /><circle cx="73" cy="62" r="4" /></g>
      <g fill={cool}><circle cx="104" cy="39" r="4" /><circle cx="119" cy="54" r="4" /><circle cx="92" cy="28" r="4" /></g>
      <circle cx="73" cy="62" r="7" fill="none" stroke="#e89056" strokeWidth="1.5" />
      <circle cx="104" cy="39" r="7" fill="none" stroke={cool} strokeWidth="1.5" />
    </>,
  };
  return <svg viewBox="0 0 160 100" role="img" aria-label={`${algorithm.title} diagram`}>
    {diagrams[algorithm.slug] ?? <text x="80" y="52" fill={accent} textAnchor="middle" fontSize="10">Diagram unavailable</text>}
  </svg>;
}

function PythonPage() {
  const { data: tutorials, loading, error } = useApiData('/python');
  useScrollToHash(Boolean(tutorials));
  return <section className="page-section"><div className="container">
    <PageIntro eyebrow="PYTHON LAB" title="A little code goes a long way." description="Learn Python through small, readable examples—from your first print statement to a first glimpse of machine learning." />
    <div className="python-note"><span className="note-icon"><Code2 size={21} /></span><p><strong>Read, copy, experiment.</strong> These examples are for learning and are not executed in your browser. Try them in a Python environment when you’re ready.</p></div>
    {loading && <Loading />}{error && <ErrorState message={error} />}
    {!loading && !error && <div className="tutorial-list">{tutorials?.map((tutorial, index) => <PythonTutorial key={tutorial.slug} tutorial={tutorial} index={index} />)}</div>}
  </div></section>;
}

function PythonTutorial({ tutorial, index }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  async function copy() {
    setCopyError('');
    try {
      await navigator.clipboard.writeText(tutorial.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError('Clipboard unavailable. Select the code above to copy it manually.');
    }
  }
  return <article id={tutorial.slug} className="tutorial-card"><div className="tutorial-info"><span className="tutorial-step">LESSON {String(index + 1).padStart(2, '0')} · {tutorial.category.toUpperCase()}</span><h2>{tutorial.title}</h2><p>{tutorial.summary}</p></div><div><div className="code-window"><div className="code-toolbar"><span className="code-lights"><i /><i /><i /></span><span>python</span><button onClick={copy} aria-label={`Copy ${tutorial.title} code`}>{copied ? <><Check size={14} /> Copied</> : <><Code2 size={14} /> Copy code</>}</button></div><pre><code>{highlightCode(tutorial.code)}</code></pre></div>{copyError && <p className="copy-error" role="status">{copyError}</p>}</div></article>;
}

function useScrollToHash(ready) {
  useEffect(() => {
    if (!ready || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [ready]);
}

function highlightCode(code) {
  const pattern = /(#.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:import|from|as|def|return|for|in|if|else|True|False|print)\b|\b\d+(?:\.\d+)?\b)/g;
  return code.split(pattern).filter((part) => part !== '').map((part, index) => {
    let className = '';
    if (/^#/.test(part)) className = 'syntax-comment';
    else if (/^["']/.test(part)) className = 'syntax-string';
    else if (/^(import|from|as|def|return|for|in|if|else|True|False|print)$/.test(part)) className = 'syntax-keyword';
    else if (/^\d/.test(part)) className = 'syntax-number';
    return className ? <span key={index} className={className}>{part}</span> : part;
  });
}

function QuizPage() {
  const { data: questions, loading, error } = useApiData('/quiz');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quizError, setQuizError] = useState('');
  const currentQuestion = questions?.[index];
  const selected = answers[index];
  const progress = questions?.length ? (index / questions.length) * 100 : 0;

  async function choose(optionIndex) {
    if (selected !== undefined || result || checking) return;
    setAnswers((current) => {
      const next = [...current];
      next[index] = { questionId: currentQuestion.id, optionIndex };
      return next;
    });
    setChecking(true);
    setQuizError('');
    try {
      const answerFeedback = await api('/quiz/check', {
        method: 'POST',
        body: JSON.stringify({ questionId: currentQuestion.id, optionIndex }),
      });
      setFeedback(answerFeedback);
    } catch (checkError) {
      setAnswers((current) => current.filter((_, answerIndex) => answerIndex !== index));
      setQuizError(checkError.message);
    } finally { setChecking(false); }
  }

  async function next() {
    if (selected === undefined || !feedback) return;
    if (index + 1 < questions.length) {
      setIndex((current) => current + 1);
      setFeedback(null);
      return;
    }
    setSubmitting(true);
    setQuizError('');
    try {
      const completed = await api('/quiz/results', { method: 'POST', body: JSON.stringify({ answers }) });
      setResult(completed);
    } catch (submitError) {
      setQuizError(submitError.message);
    } finally { setSubmitting(false); }
  }

  function restart() {
    setIndex(0);
    setAnswers([]);
    setResult(null);
    setFeedback(null);
    setQuizError('');
  }

  return <section className="page-section quiz-page"><div className="container quiz-container">
    <PageIntro eyebrow="QUICK KNOWLEDGE CHECK" title="Your AI curiosity quiz." description="Twelve friendly questions to check your bearings. No pressure—every answer teaches you something." />
    {loading && <Loading />}{(error || quizError) && <ErrorState message={error || quizError} />}
    {result ? <div className="quiz-result"><div className="result-badge"><Trophy size={30} /></div><span className="eyebrow">QUIZ COMPLETE</span><h2>{result.score === result.total ? 'Brilliant work!' : result.score >= result.total / 2 ? 'You’re finding your way.' : 'Every expert starts somewhere.'}</h2><p>You got <strong>{result.score} out of {result.total}</strong> questions right.</p><div className="result-meter"><span style={{ width: `${(result.score / result.total) * 100}%` }} /></div><p className="result-note">{result.saved ? 'Your score has been saved to your dashboard.' : 'Sign in to save future quiz scores to your dashboard.'}</p><button className="button button-dark" onClick={restart}>Try again <ArrowRight size={16} /></button></div> :
      currentQuestion && <div className="quiz-card">
        <div className="quiz-card-head"><span>QUESTION {String(index + 1).padStart(2, '0')} <span className="quiz-total">/ {String(questions.length).padStart(2, '0')}</span></span><span className="quiz-topic">{currentQuestion.topic}</span></div>
        <div className="quiz-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{ width: `${Math.max(progress, 5)}%` }} /></div>
        <h2>{currentQuestion.prompt}</h2>
        <div className="answer-options">{currentQuestion.options.map((option, optionIndex) => {
          const isSelected = selected === optionIndex;
          const stateClass = selected !== undefined && isSelected ? feedback?.correct ? 'correct-answer' : 'incorrect-answer' : '';
          return <button key={option} className={`answer-option ${stateClass}`} onClick={() => choose(optionIndex)} disabled={selected !== undefined || checking}>
            <span className="answer-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>
            {isSelected && feedback && <span className="answer-feedback">{feedback.correct ? <CheckCircle2 size={18} /> : <X size={18} />}</span>}
          </button>;
        })}</div>
        {feedback && <div className={`answer-explanation ${feedback.correct ? 'answer-is-correct' : 'answer-is-incorrect'}`}><Sparkles size={16} /><span><strong>{feedback.correct ? 'That’s right!' : 'Not quite.'}</strong> {feedback.explanation}</span></div>}
        <div className="quiz-card-footer"><span>{checking ? 'Checking your answer...' : `${index + 1} of ${questions.length} questions`}</span><button className="button button-dark" onClick={next} disabled={selected === undefined || !feedback || submitting || checking}>{submitting ? 'Checking answers...' : index + 1 === questions.length ? 'See my score' : 'Next question'} <ArrowRight size={16} /></button></div>
      </div>}
  </div></section>;
}

function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { user, setUser } = useApp();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate('/dashboard', { replace: true }); }, [user, navigate]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify({ ...(mode === 'register' ? { name } : {}), email, password }) });
      setUser(response.user);
      navigate('/dashboard');
    } catch (submitError) { setError(submitError.message); }
    finally { setBusy(false); }
  }

  return <section className="page-section auth-page"><div className="auth-card">
    <span className="auth-icon"><GraduationCap size={23} /></span><span className="eyebrow">YOUR LEARNING SPACE</span>
    <h1>{mode === 'login' ? 'Welcome back.' : 'Start your journey.'}</h1><p>{mode === 'login' ? 'Sign in to pick up where your curiosity left off.' : 'Create an account to save lessons and track your progress.'}</p>
    <div className="auth-toggle"><button type="button" className={mode === 'login' ? 'active' : ''} aria-pressed={mode === 'login'} onClick={() => { setMode('login'); setError(''); }}>Sign in</button><button type="button" className={mode === 'register' ? 'active' : ''} aria-pressed={mode === 'register'} onClick={() => { setMode('register'); setError(''); }}>Create account</button></div>
    <form className="auth-form" onSubmit={submit}>
      {mode === 'register' && <label>Your name<input autoComplete="name" required minLength="2" maxLength="60" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ada Lovelace" /></label>}
      <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
      <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'register' ? 8 : 1} maxLength="72" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark auth-submit" disabled={busy}>{busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create my account'} <ArrowRight size={16} /></button>
    </form>
    <p className="auth-footnote"><CheckCircle2 size={14} /> Your password is securely hashed before it is stored.</p>
  </div></section>;
}

function DashboardPage() {
  const { user, userLoaded } = useApp();
  const navigate = useNavigate();
  const { data, loading, error } = useApiData(user ? '/dashboard' : '/auth/me');

  useEffect(() => { if (userLoaded && !user) navigate('/login'); }, [userLoaded, user, navigate]);
  if (!user) return <section className="page-section"><div className="container">{!userLoaded ? <Loading /> : <Loading label="Taking you to sign in..." />}</div></section>;

  return <section className="page-section"><div className="container">
    <div className="dashboard-welcome"><div><span className="eyebrow">YOUR PERSONAL LEARNING SPACE</span><h1>Hey, {user.name.split(' ')[0]} <span className="wave">✦</span></h1><p>A little progress is still progress. Here’s where your learning journey stands.</p></div><ButtonLink to="/explore" variant="dark">Find your next lesson <ArrowRight size={16} /></ButtonLink></div>
    {loading && <Loading />}{error && <ErrorState message={error} />}
    {data && <>
      <div className="dashboard-stats"><div className="dashboard-stat"><span className="stat-icon stat-violet"><CheckCircle2 size={19} /></span><span className="stat-label">Lessons completed</span><strong>{data.progress.completed}<small> / {data.progress.total}</small></strong></div><div className="dashboard-stat"><span className="stat-icon stat-orange"><Bookmark size={19} /></span><span className="stat-label">Saved for later</span><strong>{data.savedLessons.length}</strong></div><div className="dashboard-stat"><span className="stat-icon stat-blue"><Trophy size={19} /></span><span className="stat-label">Quiz attempts</span><strong>{data.quizResults.length}</strong></div></div>
      <div className="dashboard-grid"><section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR JOURNEY</span><h2>Completed lessons</h2></div><span className="panel-count">{data.progress.completed}</span></div>
        {data.progress.completedLessons.length ? <div className="dashboard-list">{data.progress.completedLessons.map((lesson) => <Link to={`/lessons/${lesson.slug}`} key={lesson.id}><span className="list-check"><Check size={15} /></span><span><strong>{lesson.title}</strong><small>{lesson.topic_title}</small></span><ArrowUpRight size={16} /></Link>)}</div> : <EmptyState title="Your first lesson is waiting">Explore a topic and mark a lesson complete to see your progress here.</EmptyState>}
      </section><section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">BOOKMARKS</span><h2>Saved lessons</h2></div><Bookmark size={19} /></div>
        {data.savedLessons.length ? <div className="dashboard-list">{data.savedLessons.map((lesson) => <Link to={`/lessons/${lesson.slug}`} key={lesson.id}><span className="list-bookmark"><Bookmark size={15} /></span><span><strong>{lesson.title}</strong><small>{lesson.topic_title}</small></span><ArrowUpRight size={16} /></Link>)}</div> : <EmptyState title="Keep a good one close">Save lessons you want to revisit. They’ll show up here.</EmptyState>}
      </section></div>
      <div className="dashboard-grid dashboard-bottom"><section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">PRACTICE</span><h2>Quiz scores</h2></div><Link className="text-link" to="/quiz">Take a quiz <ArrowRight size={14} /></Link></div>
        {data.quizResults.length ? <div className="score-list">{data.quizResults.map((result, index) => <div key={`${result.completed_at}-${index}`}><span><Trophy size={16} /> {new Date(result.completed_at + 'Z').toLocaleDateString()}</span><strong>{result.score}<small> / {result.total}</small></strong></div>)}</div> : <EmptyState title="Try a quiz when you’re ready">Your results are saved here after you take a quiz while signed in.</EmptyState>}
      </section><section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">RECENT ACTIVITY</span><h2>Your learning moments</h2></div><Clock3 size={18} /></div>
        {data.recentActivity.length ? <div className="activity-list">{data.recentActivity.map((item, index) => <div key={`${item.type}-${item.at}-${index}`}><span className={`activity-dot ${item.type === 'quiz' ? 'activity-quiz' : ''}`} /><span><strong>{item.title}</strong><small>{new Date(item.at + 'Z').toLocaleString()}</small></span></div>)}</div> : <EmptyState title="This space is yours">Complete a lesson or take the quiz to start your activity timeline.</EmptyState>}
      </section></div>
    </>}
  </div></section>;
}

function SearchPage() {
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';
  const { data: results, loading, error } = useApiData(`/search?q=${encodeURIComponent(query)}`);
  const links = { topic: (item) => `/topics/${item.slug}`, lesson: (item) => `/lessons/${item.slug}`, algorithm: (item) => `/algorithms#${item.slug}`, python: (item) => `/python#${item.slug}` };
  return <section className="page-section"><div className="container">
    <PageIntro eyebrow="SEARCH AI EXPLORER" title={query ? `Results for “${query}”` : 'Search our learning library'} description="Find a topic, lesson, algorithm, or Python tutorial to explore next." />
    {!query && <EmptyState title="Try a search">Enter a word or phrase in the search bar above.</EmptyState>}
    {query && loading && <Loading />}{query && error && <ErrorState message={error} />}
    {query && results && !results.length && <EmptyState title="No matches just yet">Try a different search term, like “learning”, “Python”, or “vision”.</EmptyState>}
    {results?.length > 0 && <div className="search-results">{results.map((result, index) => <Link key={`${result.type}-${result.slug}-${index}`} to={links[result.type](result)} className="search-result"><span className={`search-result-icon result-${result.type}`}>{result.type === 'python' ? <Code2 size={18} /> : result.type === 'algorithm' ? <Target size={18} /> : <BookOpen size={18} />}</span><span><small>{result.type}</small><strong>{result.title}</strong><p>{result.summary}</p></span><ArrowUpRight size={17} /></Link>)}</div>}
  </div></section>;
}

function NotFoundPage() {
  return <section className="page-section not-found"><div className="container"><span className="eyebrow">404 · THIS PAGE IS STILL A MYSTERY</span><h1>We can’t find that idea.</h1><p>The page may have moved, or it may not exist yet.</p><ButtonLink to="/explore" variant="dark">Back to exploring <ArrowRight size={16} /></ButtonLink></div></section>;
}

export default App;
