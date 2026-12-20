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
| 1 | Understanding how a request flows from `applicationRoutes.js` to MongoDB and how users only see their own applications | I asked Code0 to explain the flow. It [describe in one line what it said: route, auth middleware, validation, controller, model] | I opened `applicationController.js` and confirmed every query filters by `user: req.user.id`. [Add anything Code0 missed or got wrong.] | I can now explain the full request flow and the ownership check in my own words |
| 2 | Fixing the detail drawer so long AI insights can be scrolled | Code0 proposed a CSS edit in `styles.css` that set the overlay to screen height (`100dvh`) and put the drawer in a grid row, so the header and tabs stay fixed | I read the diff before approving it, then ran Analyse in the browser and scrolled the drawer. [Say whether it worked, or what follow-up fix you needed.] | [For example: "Scrolling works and the header stays fixed", plus any change you made yourself] |
| 3 | Adding an optional `interviewDate` field to applications (model, validation, form, card) | [Write after you do it: what Code0 changed, in which files] | [For example: saved a date, refreshed to confirm it persisted in MongoDB, ran `npm test`] | [Result, and anything you rejected or changed] |
