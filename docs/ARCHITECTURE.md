# LEGACY SOCIAL ♧ Architecture
Your identity. Your cyberspace. Your legacy.

## Stack
- Web: React + Vite (PWA later)
- API: Node + Express 4, modular (auth, social, messaging, ai, security, executive)
- Database: PostgreSQL (Neon, Frankfurt)
- Media: Cloudflare R2, quarantine then scan then publish, signed URLs
- AI: Claude API, server-side only, per-user daily limits
- Later: Redis (rate limits, queues), WebSockets (DMs, notifications)

## Apps
- apps: web (users), api, ceo-portal (separate app, separate identity table, never public signup)

## Legacy AI rules
- Every AI row has owner_id, taken from the verified session only
- Postgres row-level security as a second lock
- Per-user encryption of conversations
- CEO role has no query path to AI or DM content
