# Message to Brief

Message to Brief turns raw client messages (emails, chats, meeting notes, feature dumps) into structured briefs, clarifying questions, and actionable tasks. A two-stage AI pipeline separates urgent items from vague ones, and the results land in a multi-view project workspace.

## What It Does

- **Stage 1 (Analysis):** Reads a raw client message, along with recent report history, and produces a structured brief with priority buckets, a summary, and clarifying questions.
- **Stage 2 (Task Extraction):** Takes the message and a Stage 1 report, then drafts candidate tasks into a **To Confirm** staging queue for review.
- **Workspace:** Projects, dashboard, analyzer, saved report history, a tracking board, and notifications for background jobs.

## Architecture

```
Browser (React SPA)
        │
        ▼
Cloudflare Pages  ──  messagetobrief.pages.dev
  ├── Static assets (dist/)
  └── Pages Functions (functions/api/)
        │   stage1.ts, stage2.ts
        │
        │  Service Bindings (STAGE1, STAGE2)
        ├──────────────► STAGE1 Worker  (brief synthesis)
        └──────────────► STAGE2 Worker  (task extraction)
```

The browser only talks to Pages. Pages Functions call the two Workers through Service Bindings. The Workers are kept off the public `*.workers.dev` routes, so the AI logic is only reachable through the Pages project.

## Why Cloudflare Workers

- **Private calls:** Service Bindings let Pages invoke the Workers directly. Disabling their public `workers.dev` routes keeps them off the open internet.
- **One platform:** The frontend (Pages + Functions) and the backend (Workers) share the same deployment model, CLI (Wrangler), and dashboard.
- **Edge runtime, no servers:** Workers run on Cloudflare's network with nothing to provision or patch.
- **Usage-based cost:** Billing follows actual requests, which suits on-demand analysis jobs.
- **Separate stages:** Each stage is its own Worker, so each can be deployed, tuned, and monitored on its own.

## Repository Layout

```
message-to-brief/
├── .gitignore                  # node_modules/, dist/, .wrangler/, .dev.vars, .env*, *.ps1
├── LICENSE                     # AGPLv3
├── README.md                   # This file
├── backend/
│   └── CloudflareWorkers/
│       ├── my-first-worker/    # Worker 1 (wrangler.jsonc, src/)
│       └── my-second-worker/   # Worker 2 (wrangler.jsonc, src/)
└── frontend/
    ├── functions/api/          # stage1.ts, stage2.ts (Pages Functions)
    ├── public/                 # favicon.svg, icons.svg
    ├── src/                    # React app
    ├── vite.config.ts
    └── wrangler.toml           # Pages config and bindings
```

Each Worker and the frontend keep their own `package.json` and `package-lock.json`.

## Quick Start

```bash
git clone <repo-url> message-to-brief
cd message-to-brief

# Backend: install dependencies for each Worker
cd backend/CloudflareWorkers/my-first-worker && npm ci && cd -
cd backend/CloudflareWorkers/my-second-worker && npm ci && cd -

# Frontend
cd frontend && npm ci && npm run dev
```

See `frontend/README.md` and `backend/README.md` for details.

## Deployment

1. **Deploy both Workers** from their own folders:

   ```bash
   cd backend/CloudflareWorkers/my-first-worker && npx wrangler deploy && cd -
   cd backend/CloudflareWorkers/my-second-worker && npx wrangler deploy && cd -
   ```

2. **Check the Service Bindings** in the Cloudflare Pages project. `STAGE1` and `STAGE2` should point to the correct Workers `[VERIFY which Worker maps to which binding]`.

3. **Build and deploy the frontend:**

   ```bash
   cd frontend
   npm run build
   npx wrangler pages deploy dist --project-name=messagetobrief --branch=main --commit-dirty=true
   ```

## Secrets

Provider keys and other credentials go in Wrangler secrets for deployed Workers (`npx wrangler secret put <NAME>`, run from the relevant Worker folder). For local development, use `.dev.vars` in each Worker folder. Both are gitignored. Never commit them.

## License

Licensed under the **GNU Affero General Public License v3.0**. See `LICENSE`. If you run a modified version as a network service, AGPLv3 requires you to make its source available to its users. This summary is not legal advice.
