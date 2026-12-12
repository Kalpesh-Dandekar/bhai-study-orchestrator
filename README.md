# Bhai — The Agentic Study Orchestrator

> One intelligent academic workspace. Multiple specialist agents. Personalized study intelligence.

**Bhai** is an agentic AI-powered academic study orchestrator that connects student progress, examination information, saved learning resources, specialist agents and study planning into one personalized conversational experience.

Instead of operating as a conventional chatbot, Bhai dynamically selects validated tools, retrieves student-specific academic information, delegates tasks to specialist handlers and generates actionable recommendations. Students remain in control through human-confirmed actions before persistent changes are made.

**Developed as a proof of concept for the Brainheaters AI Full-Stack Developer Internship Pre-Selection Assignment.**

**Repository:** https://github.com/Kalpesh-Dandekar/bhai-study-orchestrator

**Loom Demonstration:** https://www.loom.com/share/ee7bc3c0301a462c896d735b8ac9c267

---

## 1. Project Overview

Engineering students often manage academic information across disconnected platforms, notes, practice resources and study schedules.

This creates challenges such as:

- Identifying weak academic topics.
- Tracking study material completion.
- Finding previously generated learning resources.
- Planning preparation around examination dates.
- Coordinating multiple academic assistance tools.
- Converting recommendations into actionable study tasks.

Bhai addresses this problem through a central agentic orchestration layer that connects academic data and specialized capabilities into one workspace.

The system uses Gemini function calling to dynamically select tools, retrieve grounded information and coordinate specialist handlers.

## 2. Key Features

| Feature | Description |
|---|---|
| Agentic AI Orchestration | Dynamically selects validated tools based on student queries. |
| Personalized Academic Intelligence | Uses student-specific progress, examinations and weaknesses. |
| Specialist Delegation | Coordinates Uzi, Kabir and Lilic handlers. |
| Student Personas | Includes three independently seeded academic scenarios. |
| Progress Intelligence | Tracks study material, reading targets and examination progress. |
| Weak Topic Analysis | Identifies academic weaknesses using quiz and lab performance. |
| Resource Retrieval | Retrieves saved Pluto notes and specialist artifacts. |
| Study Planning | Generates personalized revision recommendations and study tasks. |
| Interactive Action Cards | Enables human-confirmed academic actions. |
| Streaming Responses | Streams assistant responses and execution events. |
| Developer Trace | Exposes tool execution, model attempts, latency, usage and fallback metadata. |
| Reliability | Supports timeout handling, cancellation and bounded model fallback. |

## 3. Technology Stack

| Layer | Technologies | Purpose |
|---|---|---|
| Frontend | Next.js App Router, React, TypeScript | Application interface and routing |
| Styling | Tailwind CSS 4 | Responsive UI and design system |
| Icons | Lucide | Interface icons |
| AI Integration | Vercel AI SDK, Google Gemini | Streaming and function calling |
| Validation | Zod | Tool input and output validation |
| Backend | Next.js Route Handlers, TypeScript | API and orchestration services |
| Database | SQLite, better-sqlite3 | Local persistent academic data |
| ORM | Drizzle ORM | Database schema and queries |
| Rendering | React Markdown, remark-gfm | Safe Markdown and GitHub Flavored Markdown |
| Testing | Vitest | Automated and regression testing |

## 4. System Architecture

```mermaid
flowchart TD
    A["Student"] --> B["Next.js Workspace"]
    B --> C["App Router API"]
    C --> D["Bhai Master Orchestrator"]
    D <--> E["Google Gemini"]

    D --> F["Zod-Validated Tools"]

    F --> G["Student Progress"]
    F --> H["Weak Topic Analysis"]
    F --> I["Saved Artifact Retrieval"]
    F --> J["Study Plan"]
    F --> K["Action Recommendations"]

    G --> L[("SQLite Database")]
    H --> L
    I --> L
    J --> L
    K --> L

    F --> M["Specialist Handlers"]
    M --> N["Uzi"]
    M --> O["Kabir"]
    M --> P["Lilic"]

    N --> L
    O --> L
    P --> L

    D --> Q["Streaming Response"]
    Q --> B

    B --> R["Human Confirmation"]
    R --> S["Action API"]
    S --> L

    D --> T["Developer Trace"]
    T --> B
```

### Architectural Principles

- Server-side student identity binding.
- Student-scoped data access.
- Schema-validated tool execution.
- Dynamic specialist delegation.
- Human confirmation before persistent mutations.
- Deterministic database-backed operations.
- Bounded AI execution and controlled fallback.

The application uses one Next.js runtime and one local database. Frontend client components do not import server-only database dependencies or API credentials.

## 5. Repository Structure

```text
bhai-study-orchestrator/
│
├── frontend/
│   ├── app/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── chat/
│   │   └── student/
│   ├── views/
│   ├── styles/
│   ├── public/
│   └── configuration files
│
├── backend/
│   ├── api/
│   ├── db/
│   ├── schemas/
│   ├── services/
│   ├── utils/
│   ├── scripts/
│   └── data/
│
├── ai-services/
│   ├── agent/
│   ├── tools/
│   ├── specialists/
│   ├── providers/
│   └── config/
│
├── tests/
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

Runtime SQLite files and generated build artifacts are excluded from version control.

## 6. Getting Started

### Prerequisites

- Node.js 22 or later.
- npm 10 or later.
- Google Gemini API key.

### Step 1 — Clone the repository

```bash
git clone https://github.com/Kalpesh-Dandekar/bhai-study-orchestrator.git

cd bhai-study-orchestrator
```

### Step 2 — Install dependencies

```bash
npm install
```

### Step 3 — Configure environment variables

Windows PowerShell:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
```

macOS/Linux:

```bash
cp frontend/.env.example frontend/.env.local
```

Open `frontend/.env.local` and configure:

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here

PRIMARY_MODEL=gemini-3.5-flash-lite
FALLBACK_MODEL=gemini-3.1-flash-lite

LLM_TIMEOUT_MS=60000
AGENT_MAX_STEPS=6
AGENT_MAX_OUTPUT_TOKENS=2048

DATABASE_PATH=./backend/data/bhai.db
```

Keep API keys server-side. Never commit `.env.local`.

### Step 4 — Initialize the database

```bash
npm run db:init
```

The initialization process creates the SQLite database and inserts missing seeded records.

Repeated initialization is non-destructive and preserves existing tasks and user-created records.

### Step 5 — Start the application

```bash
npm run dev
```

Open:

http://localhost:3000

On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution restrictions prevent running npm.ps1.

## 7. Seeded Student Personas

Bhai includes three synthetic student personas for demonstrating personalized academic intelligence.

| Persona | Academic Scenario |
|---|---|
| Rohan Mehta | Semester 5 Computer Engineering student preparing for an Operating Systems ATKT examination. |
| Ananya Iyer | Semester 7 Information Technology student managing multiple subjects and examination preparation. |
| Aarav Shah | Semester 3 Electronics and Telecommunication student with inconsistent study progress and weak modules. |

Each persona has independent seeded academic information, progress records, weak topics, study plans and saved resources.

The persona selector allows reviewers to inspect different academic scenarios without requiring additional accounts.

These are demonstration personas, not real student records.

## 8. Agentic Orchestration

Bhai acts as the central orchestrator.

Rather than relying on hardcoded response paths, the model dynamically selects the tools required to address the student's request.

### Mandatory Tools

| Tool | Responsibility |
|---|---|
| `get_student_progress` | Retrieves academic progress, material completion, reading targets and examination dates. |
| `get_weak_topics` | Identifies and ranks weak topics using available quiz and lab performance. |
| `get_agent_artifacts` | Retrieves saved Pluto notes and Kabir/Lilic learning resources. |
| `get_study_plan` | Retrieves existing tasks and study workloads. |
| `mutate_study_plan_or_recommend_action` | Prepares structured study recommendations and Action Cards. |

All mandatory tools use Zod-based input and output validation.

Student identity is supplied by the server using the active persona. Model-generated arguments cannot override the active student identity.

Subject display names are resolved to canonical student-owned database identifiers before Action Cards are emitted.

## 9. Specialist Agents

Bhai coordinates three local specialist handlers.

| Specialist | Responsibility |
|---|---|
| Uzi | Retrieves curated university-rule references and provides applicability information. |
| Kabir | Retrieves existing question banks, PYQs and practice resources. |
| Lilic | Retrieves saved explanations and learning resources, including relevant Memory Management material. |

The specialists operate as local handlers within the proof of concept.

They demonstrate specialist delegation and orchestration without claiming integration with Brainheaters' production agents.

Pluto resources are retrieved from the saved academic artifacts.

## 10. Action Cards and Human-in-the-Loop Execution

Bhai converts recommendations into structured Action Cards.

Five supported types:

| Action Card | Function |
|---|---|
| `SCHEDULE_REVISION` | Creates a revision task after user confirmation. |
| `OPEN_PLUTO_NOTE` | Opens a saved Pluto note. |
| `OPEN_KABIR_PACK` | Opens an existing Kabir question pack. |
| `START_QUIZ` | Opens an interactive practice experience. |
| `ASK_UZI_RULE` | Displays retrieved university-rule guidance. |

### Scheduling Workflow

1. Bhai identifies a useful study action.
2. The orchestrator prepares a structured Action Card.
3. The student reviews the task details.
4. The student explicitly confirms the action.
5. The backend validates the request.
6. The task is persisted in SQLite.
7. The Student Snapshot refreshes.

### Safety and Consistency

- Student ownership validation.
- Subject identifier validation.
- Past-date rejection using Asia/Kolkata.
- Idempotency protection against duplicate task creation.
- Preservation of historical overdue tasks.
- Human confirmation before database mutations.

### Quiz Experience

The quiz interface supports question-by-question navigation, answer retention, progress tracking and completion review.

Saved written-practice resources do not contain validated answer keys. Therefore, they are presented as unscored practice rather than generating fabricated correctness scores.

## 11. AI Reliability and Developer Observability

### Gemini Configuration

| Role | Model |
|---|---|
| Primary | `gemini-3.5-flash-lite` |
| Fallback | `gemini-3.1-flash-lite` |

The selected account's model availability and quota may vary.

### Reliability Controls

- Configurable provider timeout.
- Six-step orchestration limit.
- 2,048-token output budget.
- SDK retries disabled.
- Maximum one fallback attempt.
- No automatic fallback after visible assistant text.
- Cancellation propagation.
- Partial response preservation.
- Action Card preservation after interruptions.

### Developer Trace

Each assistant response has an associated Developer Trace containing available information about:

- Model used.
- Provider attempts.
- Tool names and arguments.
- Tool execution durations.
- Specialist handoffs.
- Input and output token usage.
- Total latency.
- Finish reason.
- Interruption reason.
- Fallback status.
- Estimated paid-tier cost.

Unavailable usage information is not fabricated.

Cost estimates use documented paid Standard pricing and actual returned token counts. They do not represent actual free-tier billing.

## 12. Simulated Fallback Demonstration

The project includes a development-only offline fallback demonstration.

It deliberately fails the primary attempt and exercises the actual fallback orchestration path using a deterministic mock secondary provider.

Start the application:

```bash
npm run dev
```

Open browser Developer Tools on `http://localhost:3000`, navigate to Console and execute:

```javascript
fetch('/api/bhai', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    studentId: 'rohan',
    messages: [
      {
        role: 'user',
        content: 'Offline fallback demonstration'
      }
    ],
    simulatePrimaryFailure: true
  })
}).then(r => r.text()).then(console.log)
```

Expected demonstration:

1. Primary attempt fails intentionally.
2. Secondary mock attempt succeeds.
3. Response explicitly identifies the simulation.
4. Developer Trace reports `fallbackTriggered: true`.
5. Two provider attempts are displayed.

**Important:** This is an offline simulated demonstration, not a live Gemini fallback test. It consumes no Gemini generation tokens and does not insert a chat message into conversation history. The simulation flag is restricted to development.

## 13. Testing and Verification

The project includes automated tests for database behavior, tool validation, orchestration, fallback, Action Cards, ownership protection and reliability.

Run the verification commands:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

### Submission Verification

| Check | Result |
|---|---|
| Automated tests | 55 passed |
| Type checking | Passed |
| ESLint | Passed |
| Production build | Passed |
| Fresh database initialization | Passed |
| Repeatable seeding | Passed |
| Scheduling persistence | Verified |
| Secret protection scan | 0 findings |

The automated suite uses isolated temporary databases and mocked providers. No live Gemini generation is required to run the tests.

Eight prompt-routing scenarios are covered by offline evaluation fixtures; these are not a live answer-quality benchmark.

## 14. Security Considerations

- API keys remain server-side.
- Secret environment files are excluded from Git.
- Tool arguments and outputs are validated using Zod.
- Student ownership is checked before data access and mutation.
- Database changes require explicit confirmation.
- Duplicate scheduling requests are protected through idempotency.
- Runtime databases and build artifacts are excluded from version control.

The seeded persona selector is for demonstration purposes and is not an authentication or multi-user production security boundary.

## 15. Current Limitations

Bhai is a standalone proof of concept.

Known limitations include:

- Student data is based on seeded demonstration personas.
- University-rule information is curated and is not a substitute for verified current official policy.
- Specialist handlers are local implementations, not Brainheaters production integrations.
- Conversations and their Developer Traces are maintained in memory and are not persisted across reloads.
- Written practice remains unscored where validated answer keys are unavailable.
- No production authentication or external database integration is included.
- Desktop and mobile browser visual verification remains a manual check; automated browser verification was unavailable during development.
- Live secondary-model fallback has not been independently verified.

## 16. Project Release

**Current release:** `v1.0.0-submission`

**GitHub repository:**  
https://github.com/Kalpesh-Dandekar/bhai-study-orchestrator

**Loom demonstration:**  
https://www.loom.com/share/ee7bc3c0301a462c896d735b8ac9c267

---

## Built for the Brainheaters AI Full-Stack Developer Internship Pre-Selection Assignment

Bhai demonstrates how agentic orchestration, validated tools, specialist delegation, persistent academic workflows and human-in-the-loop execution can be combined into one personalized academic experience.

**From disconnected academic information to actionable study intelligence.**
