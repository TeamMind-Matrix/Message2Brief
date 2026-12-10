# Message to Brief: Frontend

The web app for Message to Brief. It is a React + TypeScript + Vite single-page app. Cloudflare Pages Functions serve the `/api/` routes and forward requests to the two Workers.

## Stack

- React + TypeScript, built with Vite (`npm run build` outputs `dist/`)
- React Router (`src/routes.tsx`)
- Theme support via `ThemeContext` and `ThemeSwitcher`
- `lucide-react` icons
- Cloudflare Pages Functions (`functions/api/stage1.ts`, `functions/api/stage2.ts`)

## UI Design

The interface is inspired by JetBrains IDEs and cloud consoles, so it should feel familiar to developers. It uses a left-hand navigation sidebar, tool-window-style panels, a main content area, and a floating toast stack for background activity.

## Workspace Views

| Route | View | Source |
|---|---|---|
| `/` | Projects | `welcome/WelcomePage.tsx`, `ProjectList.tsx`, `NewProjectModal.tsx` |
| `/project/:id/dashboard` | Dashboard | `dashboard/DashboardPage.tsx` |
| `/project/:id/agent` | Analyzer | `agent/AgentPage.tsx` |
| `/project/:id/history` | Saved History | `history/HistoryPage.tsx` |
| `/project/:id/board` | Tracking Board | `tracking-board/TrackingBoardPage.tsx` |
| `/project/:id/notifications` | Notifications | `agent/NotificationsPage.tsx` |

`[VERIFY]` route paths against `src/routes.tsx`.

### Analyzer Components

- **`MessageInputPanel`:** Paste a raw message, load a sample, or load the tour sample. Triggers Stage 1.
- **`ReportPreviewPanel`:** Shows the Stage 1 brief and triggers Stage 2.
- **`StagingTray`:** Holds tasks in `to_confirm` status. Edit, confirm one or all into the board, or discard.

### Tracking Board Components

- **`KanbanColumn`, `TaskCardItem`:** Board columns and task cards.
- **`TaskEditorModal`:** Create and edit tasks.

## Background Jobs

Stage 1 and Stage 2 run as background jobs managed by `BackgroundJobsContext.tsx` and `backgroundJobsStore.ts` in `src/agent/`. The provider is mounted at the app root in `src/main.tsx`.

- Jobs keep running when you move between workspace views.
- Reasoning models can take a while, so the UI cycles through phase labels and shows a live elapsed timer in the Analyzer banner and in `BackgroundJobsToast.tsx`.
- Closing a toast hides only that card. The job keeps running.
- On completion or failure, the job is marked `unreadNotification: true`. This brings the toast back and updates the sidebar badge.
- **Limit:** Closing or reloading the tab ends in-flight requests, because job state lives in memory.

## Guided Demo Tour

`src/demomode/` contains the onboarding tour: `DemoTourContext`, `TourOverlay`, `tourData.ts`, `tourSteps.ts`, and `demoContextStore.ts`. It highlights UI elements, loads a sample message, and advances when you perform the real action.

## Local Persistence

Project data is saved in the browser's `localStorage` through the models in `src/datamodels/` (`project.ts`, `task.ts`, `agent.ts`, `storage.ts`, `ProjectContext.tsx`). No external database is required. Use **Export JSON** to download a project snapshot.

## Getting Started

```bash
cd frontend
npm ci
npm run dev        # Local dev server
npm run build      # Output to dist/
npm run preview    # Preview the production build
```

For end-to-end local testing, run both Workers as well (see `backend/README.md`).

## Project Structure

```
frontend/
├── functions/api/
│   ├── stage1.ts            # Forwards to STAGE1 via Service Binding
│   └── stage2.ts            # Forwards to STAGE2 via Service Binding
├── public/
│   ├── favicon.svg          # Custom favicon
│   └── icons.svg
├── src/
│   ├── agent/               # Analyzer, background jobs, notifications, staging
│   ├── components/          # WorkspaceLayout, PriorityBadge, ThemeSwitcher, ui/
│   ├── contexts/            # Theme and toast contexts and stores
│   ├── dashboard/           # Dashboard page and KPI cards
│   ├── datamodels/          # Project, task, agent, and storage models
│   ├── demomode/            # Guided tour
│   ├── history/             # Saved report history
│   ├── styles/              # global.css, tokens.css
│   ├── tracking-board/      # Kanban board and task editor
│   ├── welcome/             # Project list and creation
│   ├── main.tsx
│   └── routes.tsx
├── wrangler.toml            # Pages config and bindings
├── vite.config.ts
└── package.json
```

## Deploying to Cloudflare Pages

```bash
npm run build
npx wrangler pages deploy dist --project-name=messagetobrief --branch=main --commit-dirty=true
```

Confirm that `STAGE1` and `STAGE2` are bound in the Pages project settings `[VERIFY the dashboard path]`.

## Troubleshooting

- **`/api/*` returns errors:** Check that both Service Bindings exist and that the target Workers are deployed.
- **Jobs disappear after reload:** Expected. Jobs live in memory and cannot be resumed.
- **Projects missing:** `localStorage` is per browser and per origin. Export JSON to back up your data.
- **Old UI after deploy:** Hard-refresh the page or clear the site cache.
