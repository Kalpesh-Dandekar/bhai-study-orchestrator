# Bhai — The Agentic Study Orchestrator

Bhai unifies disconnected academic progress, study plans, saved specialist work and examination information in one chat-first workspace. The orchestrator dynamically chooses validated tools to produce student-grounded recommendations, with human confirmation before persistent mutations.

## Features and stack

Personalized academic intelligence, genuine Gemini tool calling, Uzi/Kabir/Lilic delegation, saved Pluto resources, streaming responses, five interactive Action Cards, persistent study planning, three synthetic personas, cancellation, automatic fallback and per-response developer traces.

Next.js App Router and React power the workspace and API routes. Strict TypeScript, Tailwind CSS 4 and Lucide support the UI; React Markdown with GFM renders responses with raw HTML disabled. Zod validates mandatory tool inputs and outputs. Drizzle ORM and better-sqlite3 provide local persistence. The Vercel AI SDK Google provider handles Gemini function calling and streaming. Vitest supplies offline regression tests.

## Architecture

```mermaid
flowchart LR
 Student --> Workspace["Next.js Workspace"]
 Workspace --> API["App Router API"]
 API --> Bhai["Bhai Orchestrator"]
 Bhai --> Gemini["Gemini Generate Content"]
 Gemini --> Tools["Validated tool executions"]
 Tools --> Specialists["Local Uzi / Kabir / Lilic handlers"]
 Tools --> DB[("SQLite")]
 Specialists --> DB
 Bhai --> SSE["Streaming text, tool events, cards and trace"]
 SSE --> Workspace
 Workspace --> Confirm["Human-confirmed Action Card"]
 Confirm --> Actions["POST /api/actions"]
 Actions --> DB
```

One application and one port. Frontend client components do not import database dependencies or server credentials.

```text
frontend/       Next.js app/, components/, views/, styles/, public/, app configuration
backend/        API handlers, services, Zod schemas, Drizzle schema, initialization and seed scripts
backend/data/   Ignored runtime SQLite storage
ai-services/    Orchestrator, tools, specialist handlers, provider and reliability configuration
tests/          Isolated SQLite tests and deterministic mocked-provider regressions
package.json    Root npm workspace and delegated commands
package-lock.json  Authoritative workspace lockfile
.gitignore      Secrets, runtime data and build artifact exclusions
```

## Quick start

Use Node.js 22+ and npm 10+. From a terminal:

```bash
git clone https://github.com/Kalpesh-Dandekar/bhai-study-orchestrator.git
cd bhai-study-orchestrator
npm install
```

PowerShell: `Copy-Item frontend/.env.example frontend/.env.local`.
macOS/Linux: `cp frontend/.env.example frontend/.env.local`.

Edit frontend/.env.local and set GOOGLE_GENERATIVE_AI_API_KEY to your Gemini API key. Do not commit this file.

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_server_side_key
PRIMARY_MODEL=gemini-3.5-flash-lite
FALLBACK_MODEL=gemini-3.1-flash-lite
LLM_TIMEOUT_MS=60000
AGENT_MAX_STEPS=6
AGENT_MAX_OUTPUT_TOKENS=2048
DATABASE_PATH=./backend/data/bhai.db
```

```bash
npm run db:init
npm run dev
```

Open http://localhost:3000. On Windows, use npm.cmd if PowerShell blocks npm.ps1. Development and build scripts also initialize the database idempotently. Relative database paths resolve from the repository root. Seeds insert missing stable records without truncating or overwriting existing tasks. No measured installation-time claim is made.

## Seeded scenarios

- Rohan Mehta: semester 5 Computer Engineering, Operating Systems ATKT recovery, 13/31 notes pages (42%), zero PYQs, Deadlocks 30%, Memory Management 45%.
- Ananya Iyer: semester 7 Information Technology, organized exam-week preparation across multiple subjects.
- Aarav Shah: semester 3 Electronics & Telecommunication, inconsistent reading, weak modules and overdue study work.

Exam and initial task dates are based on first seeding; existing records are preserved on later starts.

## Mandatory tools

| Tool | Responsibility |
|---|---|
| get_student_progress | Material completion, reading target and exam dates |
| get_weak_topics | Rank weakness from quiz and lab scores |
| get_agent_artifacts | Retrieve compact saved Pluto, Kabir and Lilic work |
| get_study_plan | Today, three-day and weekly workload and tasks |
| mutate_study_plan_or_recommend_action | Validate and prepare structured confirmation cards |

Student identity is bound server-side. Subject display names are resolved to student-owned canonical IDs before recommendation cards are emitted. Tool outputs are Zod-validated.

Uzi retrieves curated university references; Kabir reuses practice artifacts; Lilic reuses saved explanations. These are local specialist handlers, not connections to Brainheaters production services. Pluto artifacts are retrieved from SQLite.

## Action Cards and persistence

SCHEDULE_REVISION previews task details, checks student ownership and dates in Asia/Kolkata, then persists only after confirmation. Idempotency keys prevent duplicate inserts. Historical overdue tasks are preserved.

OPEN_PLUTO_NOTE and OPEN_KABIR_PACK open owned saved content. START_QUIZ provides question-by-question unscored written practice, answer retention, progress and completion review. Existing resources have no validated answer keys, so no correctness score is invented. ASK_UZI_RULE shows curated guidance, source, applicability and uncertainty. Successful actions refresh the server-backed snapshot.

## AI reliability and observability

Primary: gemini-3.5-flash-lite. Fallback: gemini-3.1-flash-lite. Account availability and quota may vary.

Each provider attempt has a 60-second timeout, six-step limit and 2048-token output budget. SDK retries are disabled. At most one fallback attempt is permitted before visible assistant text; missing configuration, quota exhaustion and explicit cancellation do not trigger fallback. Partial output is retained on interruption and already received cards remain available. Stop aborts the fetch and propagates cancellation to the orchestrator.

Traces expose model attempts, tool arguments and durations, specialist handoffs, actual usage when returned, finish/interruption reasons, fallback status and latency. Historical response traces remain accessible during the current in-memory conversation. Reload does not persist conversations or traces.

Paid-tier estimates use configured Standard rates and actual returned token counts; they are not invoices or measured free-tier charges. Missing usage stays unavailable.

## Loom demonstration guide

Choose Rohan, then demonstrate these prompts individually:

1. “Where am I weak right now and what should I fix first?” — multi-tool analysis.
2. “What notes or Kabir packs have I already made for Operating Systems?” — saved resource retrieval.
3. “Consult Uzi about my university ATKT rules, Kabir about saved practice, and Lilic about saved memory-management explanations.” — dynamic specialist selection.
4. “Plan my next three days for Operating Systems using actual dates and existing tasks.” — grounded planning.
5. Ask for a revision Action Card, confirm a future-dated task, then refresh to inspect persistence.
6. Open “Inspect this response trace” to inspect the trace associated with that response.

Tool choices remain dynamic; these prompts are not fixed scripts.

### Offline simulated fallback

Run npm run dev. In browser developer tools Console on localhost:3000, execute:

```javascript
fetch('/api/bhai', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    studentId: 'rohan',
    messages: [{role: 'user', content: 'Offline fallback demonstration'}],
    simulatePrimaryFailure: true
  })
}).then(r => r.text()).then(console.log)
```

Show the SSE output in the recording: the response explicitly says SIMULATED, the primary attempt fails, the secondary succeeds, and fallbackTriggered is true. This uses the real orchestrator with a deterministic secondary provider fixture and consumes no Gemini generation tokens. Usage and cost remain unavailable rather than invented. The flag is honored only in development; production uses normal behavior. The console demonstration does not insert a message into chat history.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The current submission-readiness suite passes 55 tests, preserving all 53 checkpoint tests. Tests use isolated temporary databases and mocked providers; no live generation is required. Eight prompt-routing scenarios are covered by existing evaluation fixtures, but these are offline assertions rather than a live quality benchmark. No response cache is implemented.

## Security and limitations

API keys remain server-only and secret environment files, SQLite runtime files, dependencies and build output are ignored. Zod validation, ownership checks and confirmation-based mutations protect the scoped proof-of-concept workflow. The persona selector is not authentication; this is not a multi-user production security boundary.

This is a seeded proof of concept with curated university material, not verified current official policy. Consult the relevant examination cell. There is no production Brainheaters integration, deployment, external database, authentication or automated grading of unverified answers. Browser automation could not connect in this environment; desktop/mobile visual and interaction verification remains a manual submission check. Live workflows were reported verified by the project owner; this preparation phase makes zero live Gemini generation requests.

