---
name: WhatsApp/Baileys engine
description: Durable constraints for the per-user Baileys WhatsApp bot (lib/wa-engine.ts)
---

- Never pin a fixed WhatsApp Web version in makeWASocket. **Why:** a stale pin caused endless "Connection Failure" reconnect loops in production and blocked QR generation. Use `fetchLatestBaileysVersion` (cached) with fallback.
- Reconnect must have exponential backoff and a failure cap; after loggedOut/badSession/repeated failures wipe creds (local + DB) so a fresh QR is offered instead of looping.
- `wa-sessions/` on disk is ephemeral in deployments — sessions are mirrored to Postgres `wa_sessions` (AES-256-GCM encrypted with key derived from SESSION_SECRET). Sync is debounced and generation-guarded so a stale sync can't resurrect an invalidated session.
- Deployment is Autoscale: it can scale to zero, which drops live WhatsApp sockets. For an always-on bot the app needs a Reserved VM deployment (user decision — cost implication).
