---
name: Google login via Clerk broker
description: How "Entrar com Google" works alongside the app's own JWT auth
---

- The app keeps its own auth (bcrypt + JWT `qrflow_token`, `profiles` table). Replit-managed Clerk is used ONLY as the Google identity broker — do not migrate other auth flows to Clerk.
- **Why:** existing users have passwords and every API route verifies the app JWT; a full Clerk migration would be high-risk.
- **How to apply:** `/api/auth/google` verifies the Clerk session token (with `authorizedParties`), requires a VERIFIED `oauth_google` external account whose email equals the primary email, then matches/creates a profile by email and mints the normal app JWT + cookie. New Google users get the same 7-day trial as password signup (no password/phone).
- Production Clerk FAPI proxy lives at `/api/__clerk` (Next route handler, prod-only, buffered responses for Cloud Run); `Clerk-Proxy-Url` host is allowlisted (qrflow.com.br / www / *.replit.app) — never trust raw forwarded headers.
- Google button is hidden in cadastro checkout/invite modes on purpose (payment + invite flows need the form).
