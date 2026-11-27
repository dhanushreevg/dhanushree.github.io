# AI Explorer

AI Explorer is a beginner-friendly learning platform for artificial intelligence, machine learning, deep learning, language models, computer vision, and Python. It is built as a React/Vite client and an Express REST API backed by SQLite.

## What’s included

- Topic paths and lessons with examples, applications, and lesson navigation.
- A searchable library of topics, lessons, algorithms, and Python tutorials.
- Seven illustrated algorithm explainers and eight copyable Python examples.
- A 12-question quiz with answer feedback, server-calculated scores, and a results view.
- Registration and sign-in with bcrypt password hashing and SQLite-backed sessions.
- An authenticated dashboard for completed lessons, bookmarks, quiz results, and activity.
- Topic filters, a one-question interactive quiz preview, and direct links to matching search results.
- Responsive layouts for mobile, tablet, and desktop, including reduced-motion support.

The Python examples are educational snippets; the website does not execute code in the browser.

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Run locally

From the repository root:

```bash
npm install
cp server/.env.example server/.env
```

Set `SESSION_SECRET` in `server/.env` to a long, random value before using accounts. For example, generate one with `openssl rand -hex 32`. Keep `.env` private; it is ignored by Git.

Start the Vite client and API together:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API listens at [http://localhost:3001](http://localhost:3001), and Vite proxies `/api` requests to it. Run the services independently, if preferred:

```bash
npm run dev --workspace server
npm run dev --workspace client
```

Create a production client build with:

```bash
npm run build
```

Run the API integration tests with:

```bash
npm test
```

For a static client deployed separately from the API, set `VITE_API_BASE_URL` to the public API base URL (including `/api`) when building the client. If the client and API share an origin, keep the default `/api` and route it through a reverse proxy.

Start the API without the development file watcher with:

```bash
npm start
```

## Data and accounts

The API creates `server/data/ai-explorer.sqlite` on first startup and seeds it with the platform’s learning content and quiz questions. Application data and sessions share this SQLite database. The database is intentionally excluded from Git. To use a different local database file, set `DATABASE_PATH` in the server environment.

Register through the website to create an account. Passwords are hashed with bcrypt; the app never stores or returns a plain-text password. Session cookies are HTTP-only and same-site. Learning progress, saved lessons, and quiz scores are only persisted for authenticated users. Guests can browse lessons, search, and complete quizzes; guest scores are not saved.

## REST API

All endpoints are prefixed with `/api`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/overview` | Counts of seeded topics, lessons, and algorithms |
| `GET` | `/topics`, `/topics/:slug` | Topic paths and their lessons |
| `GET` | `/lessons`, `/lessons/:slug` | Lesson collection and lesson navigation |
| `GET` | `/algorithms` | Algorithm explainers |
| `GET` | `/python` | Python tutorials and code examples |
| `GET` | `/search?q=...` | Search across learning content |
| `GET` | `/quiz` | Quiz questions and choices |
| `POST` | `/quiz/check` | Check an answer and return feedback |
| `POST` | `/quiz/results` | Calculate and optionally save a quiz score |
| `POST` | `/auth/register`, `/auth/login` | Create an account or start a session |
| `GET` | `/auth/me`, `POST /auth/logout` | Current session and sign-out |
| `GET` | `/dashboard` | Authenticated progress, bookmarks, scores, and activity |
| `POST` | `/progress` | Mark a lesson complete (authenticated) |
| `POST` | `/saved-lessons/:lessonId` | Toggle a saved lesson (authenticated) |

JSON bodies are validated on input. Authentication endpoints have a rate limit; progress and saved-lesson endpoints require a valid session. Passwords are hashed with bcrypt, authentication rotates the session ID, and Helmet supplies standard security headers. Session cookies are HTTP-only and same-site, and are marked secure in production. The API does not include password recovery or email verification; those require an email delivery service and are not represented as available features.

## Deployment notes

Deploy the client as a static Vite site and deploy the API as a Node.js service. Set `VITE_API_BASE_URL` at client build time if the API is on a different origin; otherwise route `/api` to the API with a reverse proxy. Set `CLIENT_ORIGIN` to the exact deployed client origin, configure a strong `SESSION_SECRET`, set `NODE_ENV=production`, and use HTTPS so session cookies are marked secure. Set `TRUST_PROXY=true` only when the API is behind exactly one trusted reverse proxy; it is disabled by default.

SQLite is suitable for local development and a single persistent API instance. For deployment, use a host with durable disk storage for `server/data/ai-explorer.sqlite` and ensure the service account can write to that directory. For horizontally scaled or ephemeral deployments, move application data and session storage to managed persistent services before scaling.
