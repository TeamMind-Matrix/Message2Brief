# Message to Brief: Backend

Two Cloudflare Workers that run the AI reasoning for Message to Brief. Neither Worker is publicly reachable. The Pages Functions call them through Service Bindings.

## Workers

| Worker | Folder | Binding | Job |
|---|---|---|---|
| Worker 1 | `CloudflareWorkers/my-first-worker/` | `[VERIFY: STAGE1 or STAGE2]` | Stage logic |
| Worker 2 | `CloudflareWorkers/my-second-worker/` | `[VERIFY: STAGE1 or STAGE2]` | Stage logic |

Stage 1 analyzes a raw client message, with recent report history for context, and produces a structured brief. Stage 2 takes the message and a Stage 1 report and extracts candidate tasks.

Each Worker folder contains:

- `src/index.ts`: entry point and request handling
- `src/config.ts`: configuration
- `src/skills.ts` and `src/tool.ts`: reasoning helpers `[VERIFY]`
- `wrangler.jsonc`: Worker configuration
- `vitest.config.mts`: test setup

`[VERIFY]` the model, provider, SDK, prompt, and schema used in each Worker.

## Why Two Workers

Each stage has different inputs, outputs, and cost. Separate Workers let you deploy, tune, and monitor each stage on its own.

## Network Posture

```
Pages Function ──(Service Binding)──► STAGE1 / STAGE2 Workers
        ▲
   Browser (public)
```

- The Workers are called only through Service Bindings from the Pages project.
- Disable the public `*.workers.dev` routes on both Workers:
  - **Dashboard:** Workers & Pages → [worker] → Settings → Domains & Routes → Disable
  - **Config:** `workers_dev: false` in each `wrangler.jsonc` `[VERIFY]`

## Local Development

```bash
cd backend/CloudflareWorkers/my-first-worker   # or my-second-worker
npm ci
npx wrangler dev
```

Put local secrets in `.dev.vars` inside the Worker folder. This file is gitignored and must never be committed.

## Testing

```bash
npm test           # Uses vitest.config.mts [VERIFY the script exists in package.json]
```

## Deployment

Run these from each Worker folder:

```bash
npx wrangler deploy                              # Deploy the Worker
npx wrangler deploy --outdir bundled/ --dry-run  # Inspect the bundle and its size
```

Deploy both Workers before the frontend, so the Pages Service Bindings have a live target.

## Secrets

```bash
npx wrangler secret put <SECRET_NAME>
```

Run this inside the Worker that needs the secret. Secrets are stored in Cloudflare and never written to the repository or `wrangler.jsonc`.

## Troubleshooting

- **Pages call fails with a binding error:** Confirm the Worker is deployed and the binding in the Pages project points to it.
- **Long reasoning requests time out:** Check the Worker's CPU and wall-time limits for your plan, and the upstream provider's timeout `[VERIFY]`.
- **Worker is publicly reachable:** Disable `workers.dev` on that Worker.
- **Secret missing at runtime:** Re-run `wrangler secret put` for the correct Worker.
