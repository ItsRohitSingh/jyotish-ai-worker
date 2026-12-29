# JyotishAI Worker

Cloudflare Worker API for Lahiri sidereal chart calculation, Kundli Milan, SSE Gemini readings, and rate limiting.

## Setup

Use Node.js 22.19.0 or newer (Wrangler's supported range).

```powershell
cd .\jyotish-ai-worker
npm install
Copy-Item .dev.vars.example .dev.vars
wrangler secret put GEMINI_API_KEY
npm run dev
```

For local development, edit `.dev.vars` and set `GEMINI_API_KEY`. Never commit `.dev.vars`.

## Commands

```powershell
npm run typecheck
npm run test:ephemeris
npm run dev
npm run deploy
```

## Endpoints

- `POST /api/kundli/calculate`
- `POST /api/kundli/ask` — SSE streaming by default; send `Accept: application/json` for `{ answer, demo, model }`
- `POST /api/kundli/milan`
- `POST /api/kundli/predictions`
- `GET /api/cities?q=...`
- `GET /api/health`

## Structure

- `src/index.ts` — Hono routes, validation, CORS, and SSE response
- `src/engine/` — Lahiri ephemeris, dasha, timezone, and Milan math
- `src/services/` — Gemini streaming and rate limiting
- `src/data/cities.ts` — bundled city autocomplete dataset
- `scripts/verify-ephemeris.ts` — reproducible ephemeris and Milan sanity checks
