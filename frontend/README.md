# Client Scope Workspace

A zero-auth, local-first React + TypeScript + Vite single-page application (SPA) built according to the specification in [agent_docs](./agent_docs/client_scope_workspace_frontend_agent_tasks_specification.md).

It enables freelancers, agencies, and product leads to turn unstructured client emails, Slack threads, and transcripts into prioritized semantic buckets, executive scope briefs, clarifying questions, human-reviewed staged tasks, and a 4-stage Kanban tracking board.

---

## Core Architecture & Scope

- **Screen 1 — Welcome / Project Hub (`/`)**:
  - Lists locally persisted projects (`localStorage` key `client_scope_projects_v1`) or displays the *"It is quiet here"* empty state with optional sample project loading.
  - Supports **+ Add New Project** modal creation and full-project **JSON Export / Import** (assigning fresh UUIDs on import to prevent collisions).
- **Screen 2 — Project Workspace Shell (`/project/:projectId/*`)**:
  - Collapsible sidebar + topbar with inline project rename, `N To Confirm` counter, theme switcher (`Light`, `Dark`, `System`), JSON export, and `+ New Task` modal.
  - Strictly 4 workspace views:
    1. **Dashboard (`dashboard`)**: 4 KPI cards, Latest Scope Brief, Priority Distribution, 4-Stage Breakdown, and pipeline shortcuts.
    2. **Agent / Message Analyzer (`agent`)**: Stage 1 intake (with sample loader) producing 4 semantic priority buckets (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), executive summary, detected risks, and copyable clarifying questions; Stage 2 pushes extracted tasks into isolated `"To Confirm"` staging.
    3. **Saved History (`history`)**: Searchable chronological audit log of past `AgentReport` runs with raw message inspection, copyable questions, **Open in Agent**, and **Re-extract Tasks to Staging**.
    4. **Tracking Boards (`board`)**: Separate **`Staging: To Confirm (From Agent)`** tray above a strict **4-stage Kanban board** (`BACKLOG`, `IN PROGRESS`, `CLIENT REVIEW`, `DONE`) with drag-and-drop and accessible stage-shift buttons.

---

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Run TypeScript check (`tsc -b`) and build `dist/` |
| `npm run lint` | Run Oxlint across `src/` |
| `npm run preview` | Preview production bundle |

---

## Backend Analyzer Integration (`src/agent/apiClient.ts`)

When `VITE_ANALYZER_API_URL` is unset, `apiClient.ts` uses a built-in deterministic heuristic analyzer and task extractor so the full workflow works offline.

To connect a backend analyzer service, create `.env.local` (see `.env.example`):

```env
VITE_ANALYZER_API_URL=http://localhost:8000
```

Expected endpoints:
- `POST /analyze` `{ message: string }` → `AgentReport`
- `POST /generate-tasks` `{ rawMessage: string, report: AgentReport }` → `{ tasks: ProposedTaskDraft[] }`
