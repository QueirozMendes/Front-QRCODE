# SEO Strategy

## In scope
- Public marketing pages: `/`, `/precos`, `/demonstracao`, `/produtos/**`, `/recursos/**`, `/solucoes/**`
- Public trust and support pages: `/suporte`, `/privacidade`, `/termos`
- Crawl-governance files and routes: `app/robots.ts`, `app/sitemap.ts`, metadata in `app/layout.tsx`
- Public transactional pages only for crawlability review when explicitly indexable or included in the sitemap: `/login`, `/cadastro`

## Out of scope
- Authenticated dashboard routes: `/dashboard/**`
- Admin routes: `/admin/**`
- API routes: `/api/**`
- Setup and internal utility flows: `/setup/**`
- Password recovery/reset pages except where robots/indexation rules affect crawl governance

## Target audience
- Brazilian businesses and marketers using QR codes, WhatsApp, email marketing, CRM, and campaign analytics.

## Primary keywords
- qr code dinâmico
- gerador de qr code
- analytics qr code
- disparo WhatsApp em massa
- email marketing
- CRM de leads
- automação de marketing

## Notes
- Framework: Next.js 14 App Router with server-rendered metadata.
- Public marketing routes are SSR-capable and should be fully visible to Google, social crawlers, and AI crawlers.
- Dashboard/client-heavy authenticated surfaces are not part of the SEO scan unless they leak into crawlable public URLs.
- Utility auth pages such as `/login`, `/recuperar-senha`, and `/redefinir-senha` are publicly reachable but are not intended as search landing pages.
- Social preview metadata should prefer valid generated image routes or real committed assets; do not point OG/Twitter tags at placeholder file paths that are not present in `public/`.

## Dismissed categories
- (None yet)
