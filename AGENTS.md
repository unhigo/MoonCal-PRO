# Project Guidelines & Integrations

## Context.dev Integration

- **Environment Variable**: `CONTEXT_DEV_API_KEY` (Server-side secret, configured in `.env` and `.env.example`).
- **Server Wrapper Module**: `/server/contextDev.ts`
  - Encapsulates `new ContextDev({ apiKey, timeout: 30000, maxRetries: 2 })`.
  - Exposes `searchAstroWeb(query, limit)` and `scrapePageMarkdown(url)`.
- **Server API Endpoints**:
  - `GET /api/context/status` — Verifies configuration and client state.
  - `POST /api/context/search` — Web search via Context.dev (`POST /web/search`). Docs: https://docs.context.dev/api-reference/web-scraping/search
  - `POST /api/context/scrape` — Clean Markdown scraping via Context.dev (`GET /web/scrape/markdown`). Docs: https://docs.context.dev/api-reference/web-scraping/markdown
- **Official Documentation**:
  - https://docs.context.dev
  - https://docs.context.dev/quickstart.md
