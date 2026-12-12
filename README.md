# Bhai — The Agentic Study Orchestrator

**Your Intelligent Academic Companion.** Phase 1 provides persistent academic data, validated services, read APIs, and a responsive student dashboard. Every included student record is fictional and synthetic.

## Repository architecture

```text
frontend/                   Complete Next.js application runtime
  app/                      Thin App Router pages and API adapters
  components/               Client and presentation components
  views/                    Server-rendered page implementations
  styles/                   Tailwind global styles
  public/                   Static assets
  package.json              Application dependencies and scripts
  next.config.ts            Next.js and external-directory configuration
  tsconfig.json             Strict TypeScript and cross-boundary aliases
backend/                    Server-side application boundary
  api/                      API handlers called by App Router
  data/bhai.db              Local SQLite database (ignored)
  db/                       Drizzle schema, connection, initialization, seed
  schemas/                  Zod request validation
  scripts/                  Database CLI entry points
  services/                 Typed business and persistence services
  utils/                    Backend-only utilities
  drizzle.config.ts         Drizzle configuration
ai-services/                Server-only AI boundary; Phase 2 reserved
tests/                      Isolated data-foundation tests
package.json                Lightweight root command/workspace delegation
package-lock.json           npm-required workspace lockfile
```

This is one application, not a collection of servers. The root npm workspace installs one dependency graph and delegates commands to `frontend/`. Next.js external-directory support lets server routes consume `backend/` and `ai-services/`; client components import only frontend modules. Database and AI entry points are server-only.

The root `package-lock.json` is intentionally retained because npm workspaces require the authoritative lockfile beside the workspace-owning package. `frontend/package-lock.json` records the standalone application dependency set, but normal reviewer setup uses the root lockfile and a single install command.

Tailwind CSS 4 is compiled through `@tailwindcss/turbopack`, so this project does not require a separate PostCSS configuration file.

## Setup

Prerequisites: Node.js 22+ and npm 10+.

```bash
npm install
copy frontend\.env.example frontend\.env.local
npm run dev
```

Open `http://localhost:3000`. The root command initializes the existing database idempotently before starting the single Next.js server. AI keys are not required for Phase 1.

```env
GOOGLE_GENERATIVE_AI_API_KEY=
GROQ_API_KEY=
PRIMARY_MODEL=gemini-3.5-flash-lite
FALLBACK_MODEL=gemini-3.1-flash-lite
LLM_TIMEOUT_MS=60000
AGENT_MAX_STEPS=6
AGENT_MAX_OUTPUT_TOKENS=2048
DATABASE_PATH=./backend/data/bhai.db
```

Relative database paths are resolved from the repository root, not the shell working directory. Model IDs remain unset until live provider verification. Secrets and local databases are ignored.

## Root commands

- `npm run dev` — initialize data and start development
- `npm run build` / `npm start` — build and serve production
- `npm run db:init` — create schema and seed missing synthetic records
- `npm run db:seed` — run the non-destructive seed
- `npm run db:generate` — generate Drizzle migrations
- `npm run typecheck` — strict TypeScript check
- `npm run lint` — lint frontend, backend, AI boundary, and tests
- `npm test` — run isolated Vitest tests

Seeds use stable IDs and conflict-ignore inserts. They never truncate tables or overwrite user-created tasks.

## Synthetic personas

- **Rohan Mehta:** Semester 5, OS ATKT in four days, 13/31 notes pages complete (42%, exactly 18 remaining), 0/3 PYQs, Deadlocks at 30%, and Memory Management at 45%.
- **Ananya Iyer:** Semester 7 exam-week student with strong progress, incomplete PYQs, upcoming tasks, and no ATKT.
- **Aarav Shah:** Semester 3 inconsistent learner with low reading hours, weak modules, overdue tasks, and limited saved work.

## APIs

- `GET /api/students`
- `GET /api/students/:studentId`
- `GET /api/study-plan/:studentId`
- `POST /api/bhai` — streamed agent turn using SSE
- `POST /api/actions` — confirmed deterministic Action Card execution

Responses use `{ success, data }` or `{ success: false, error: { code, message, details? } }`.

## Agentic intelligence

Phase 2 adds a genuine Gemini function-calling path through the Vercel AI SDK. Account-specific `ListModels` discovery confirmed `generateContent` availability for the stable primary `gemini-3.5-flash-lite` and fallback `gemini-3.1-flash-lite`. Both officially support function calling and free-tier usage. The installed provider uses the Generate Content streaming endpoint, so no Interactions API migration is required.

Paid Standard trace estimates use the documented per-million-token prices: `$0.30` input / `$2.50` output for Gemini 3.5 Flash-Lite, and `$0.25` input / `$1.50` output for Gemini 3.1 Flash-Lite. Free-tier requests remain free; estimates are informational and only calculated when actual usage metadata is returned.

The agent exposes five grounded tools: student progress, weak topics, saved artifacts, ranged study plans, and structured Action Card recommendations. Uzi, Kabir, and Lilic execute specialist handlers rather than acting as display labels. The chat endpoint streams SSE events for tools, specialist handoffs, text, Action Cards, errors, and final trace metadata.

Action Cards execute through `POST /api/actions`. Scheduling requires confirmation, validates ownership, persists idempotently, and refreshes the dashboard. Opening artifacts, loading quiz material, and retrieving Uzi references are deterministic and do not require model calls.

Token controls include eight-message history, compact tool outputs, subject filtering, a six-step limit, 1,200 maximum output tokens, zero SDK retries, one fallback attempt, and a 20-second timeout. Provider tests use dependency-injected mocks; they cannot access the configured Gemini key.

## Status

Implemented: persistent academic foundation, dynamic Gemini tool-calling architecture, streamed chat/events, specialist handlers, confirmed Action Cards, provider timeout/fallback, persona isolation, developer traces, and deterministic offline evaluation fixtures.

Live Gemini generation remains intentionally unverified to preserve quota. Authentication, deployment, vector storage, and final visual redesign remain out of scope.
