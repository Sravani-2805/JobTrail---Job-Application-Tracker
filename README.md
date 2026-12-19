# JobTrail

A job application tracker for students and early-career engineers, built on the MERN stack with an **AI assistant that runs locally through Ollama** (no API keys, no data leaves your machine).

## The problem

Job hunting is scattered across spreadsheets, browser tabs and email. JobTrail keeps every application in one pipeline (Wishlist, Applied, Interview, Offer, Closed) and uses a local LLM to turn a pasted job description into a summary, key skills, likely interview questions and a tailored cover letter draft.

## Features

- Email and password accounts with JWT sessions; every record is scoped to its owner
- Kanban board with drag-and-drop between stages, plus keyboard-accessible cards
- Pipeline overview bar with live counts and response rate
- Create, edit, delete applications (company, role, stage, priority, location, salary, link, date, notes, job description)
- Search by company, role or location; filter by priority
- **AI insights** (Ollama): summary, skills to emphasise, interview questions, tailoring tips
- **AI cover letters** in three tones, saved to the application and copyable
- Live status indicator showing whether Ollama is running and the model is installed
- Input validation on client and server, consistent JSON errors, rate limiting, security headers

## Tech stack

| Layer | Tools |
| --- | --- |
| Database | MongoDB, Mongoose |
| API | Node.js, Express 4, Zod (validation), JWT, bcryptjs, helmet, express-rate-limit |
| Frontend | React 18, React Router 6, Vite, lucide-react, plain CSS |
| AI | Ollama (default model `llama3.2`) via its local REST API |
| Tests | Jest, Supertest, mongodb-memory-server |

### API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications?q=&status=` | List (search/filter) |
| GET | `/api/applications/stats` | Counts by stage, response rate |
| POST | `/api/applications` | Create |
| GET/PATCH/DELETE | `/api/applications/:id` | Read, update, delete |
| GET | `/api/ai/status` | Is Ollama up, is the model installed |
| POST | `/api/ai/analyze` | `{ applicationId }` job description insights |
| POST | `/api/ai/cover-letter` | `{ applicationId, tone }` cover letter |

All routes except register/login and `/api/health` require `Authorization: Bearer <token>`.

## Setup

Prerequisites: Node.js 18+, MongoDB (local install **or** Docker), [Ollama](https://ollama.com).

```bash
# 1. Install everything
npm run install:all

# 2. MongoDB (skip if you already run it locally)
docker compose up -d

# 3. Local AI model
ollama pull llama3.2
ollama serve          

cp server/.env.example server/.env


```bash
npm run dev           
npm run seed         
Open http://localhost:5173. The app works without Ollama; only the AI tabs need it, and the top bar tells you when it is offline.

To use a different model, set `OLLAMA_MODEL` in `server/.env` (for example `qwen2.5:3b` or `phi3`).


```bash
npm test
```

The suite runs against an in-memory MongoDB and mocks Ollama. It covers registration and login validation, duplicate emails, token protection, full CRUD, ownership isolation between users, search and filters, stats, AI success and failure paths, and defensive parsing of model output. The first run downloads a MongoDB binary, so it needs internet once.

## Screenshots

Add screenshots after running the app (`docs/screenshots/board.png`, `drawer-ai.png`, `login.png`) and embed them:

```md
![Board](docs/screenshots/board.png)
```

## Known limitations

- Output quality depends on the local model; small models can produce generic questions or occasionally malformed JSON (the server retries parsing defensively but may return an error asking you to retry).
- AI requests are synchronous and can take up to a minute on CPU-only machines (no streaming yet).
- Job descriptions are pasted manually; there is no URL scraper.
- No password reset or email verification; JWT is stored in `localStorage`.
- No pagination on the applications list (fine for hundreds of records, not thousands).
- Drag-and-drop uses the HTML5 API, so it does not work on touch screens; use the stage dropdown in the detail panel on mobile.

## AI development experience (Code0)

> **Complete this section yourself before submitting.** It must describe how *you* actually used the Code0 VS Code extension, what you verified independently and what the outcome was. The reviewers evaluate this and your ability to explain the code. See `docs/CODE0_LOG.md` for a template and suggested activities.

**Overview:** _Write 3-4 sentences: how you used Code0 across the project (understanding, generating, debugging, refactoring, testing)._

| # | Task | How Code0 helped | What I verified independently | Outcome |
| --- | --- | --- | --- | --- |
| 1 | _e.g. Understanding the ownership-scoping logic in `applicationController.js`_ | _..._ | _..._ | _..._ |
| 2 | _..._ | _..._ | _..._ | _..._ |
| 3 | _..._ | _..._ | _..._ | _..._ |
