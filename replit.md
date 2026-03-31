# QR Flow - Dynamic QR Code System

## Overview
QR Flow is a Next.js 14 application designed for the creation and comprehensive management of dynamic QR codes. It targets businesses and individuals seeking to leverage QR technology for marketing, data collection, and operational efficiency. The platform offers advanced customization, analytics, and integrations, positioning itself as a robust solution in the dynamic QR code market, particularly within the Brazilian context due to its MercadoPago integration.

## User Preferences
Not specified.

## System Architecture
QR Flow is built on **Next.js 14** using the App Router, with **TypeScript** for strong typing. The UI is styled with **Tailwind CSS 4** and enhanced with `tw-animate-css` for animations. **Radix UI primitives** and `shadcn/ui` provide a foundation for robust and accessible UI components.

**Key Features and Implementations:**
-   **Dynamic QR Code Generation**: Supports 8 types including URL, vCard, WiFi, WhatsApp, Email, SMS, Pix, and Location, each with type-specific encoding.
-   **Design Customization**: Offers 20 professional design templates categorized for various industries (corporate, events, restaurant, retail, real estate, health, education, creative). Users can customize corner styles and gradients.
-   **Dashboard & Management**:
    -   **Folders System**: Organize QR codes with custom colors, icons, and descriptions.
    -   **Team Management**: Multi-user support with `admin`, `member`, and `viewer` roles, including granular permissions.
    -   **Marketing Automations**: Configurable automations based on 6 trigger types and 6 action types, with execution logging.
    -   **WhatsApp Integration**: Settings for providers, message templates, and notification preferences.
    -   **Custom Domains**: White-labeling capabilities with CNAME and TXT record DNS verification for custom domain integration.
    -   **Analytics**: Comprehensive scan tracking (device, browser, OS, geo, UTM parameters) and campaign-specific analytics (scans by date, device, browser, OS, country, sources). Integration with Google Analytics via tracking ID.
    -   **Lead Management**: Custom lead capture forms with API key integration, lead scoring, and status tracking. External leads API for third-party form submissions.
-   **Authentication & Authorization**: Custom JWT auth (bcryptjs + jsonwebtoken) — NO Supabase. JWT stored in httpOnly cookie `qrflow_token` (30 days) + exposed in sessionStorage for client use. `getAuthUser()` in `lib/db.ts` checks Bearer header first, then cookie. Rate limiting on signup. Password reset via email link with token in URL. Supabase client files are stubs that return null (for backward compat with legacy imports).
-   **Payment & Subscriptions**: Integration with MercadoPago for payment processing, supporting both one-time payments (Preference) and recurring monthly subscriptions (PreApproval). A webhook handles payment approvals and subscription events, updating user `profiles.subscription` status.
-   **API Design**: ALL API routes use `getAuthUser(request)` from `lib/db.ts` + `getPool()` for raw SQL queries. No Supabase in API routes. Routes structured for: campaigns (create/list/delete/toggle/update-url/update-ga/detail/pdf), qrcodes, links, leads (list/delete/external), forms (list/create/delete/update-key/update-style), folders, teams, domains, automations, whatsapp, notifications, profile, dashboard/stats, analytics/overview, track-scan, capture-lead, s/[shortCode], r/[shortCode], redirect/[shortCode], mercadopago, webhooks, admin, backup.
-   **UI/UX**: Utilizes `shadcn/ui` components for a consistent and modern interface. Toast notification system for user feedback. Help/explanation cards are provided on all dashboard pages to guide users. Dashboard pages use `accessToken` from `useAuth()` (JWT) — Supabase session calls are stubs returning null but are never reached since `accessToken` is checked first.
-   **Security**: `track-scan` and `capture-lead` APIs perform server-side ownership validation. JWT signed with `JWT_SECRET` env var.
-   **Data Storage**:
    -   **Replit PostgreSQL**: Primary and ONLY database. All 13 tables: profiles, campaigns, folders, qrcodes, links, scans, leads, team_members, notifications, whatsapp_config, custom_domains, automations, automation_logs. Plus 3 local-only tables: contact_submissions, leads_backup, trial_signups, forms. `password_hash`, `password_reset_token`, `password_reset_expires_at` columns added to profiles.
    -   **Supabase**: NO LONGER USED. All Supabase client files are stubs. Env vars still present but not needed for operation.

## External Dependencies
-   **Backend & Auth**: Supabase
-   **Payments**: MercadoPago
-   **Charts**: Recharts
-   **QR Code Library**: `qr-code-styling`
-   **UI Components**: Radix UI, shadcn/ui
-   **Styling**: Tailwind CSS 4, `tw-animate-css`
-   **Local Database (Backup/Control)**: Replit PostgreSQL (full mirror of Supabase + local-only tables)
-   **Email Notifications**: Nodemailer (Gmail)

## Recent Changes
- 2026-03-31: Dashboard completely overhauled — New sections: Ações Rápidas (6 quick-action buttons), Scans dos Últimos 7 Dias (custom bar chart), Top QR Codes (ranked list), Leads Recentes (last 5 with status badges), Status da Conta (plan + expiry + usage). `api/dashboard/stats` expanded to return `scansByDay`, `topQrcodes`, `recentLeads`, `profile`. Dicas Rápidas section at bottom. `api/admin/broadcast-notification` POST endpoint added (master only). Update notification broadcast sent to all 5 users.
- 2026-03-31: V1.0 badge added next to QR Flow logo in Navigation.tsx (desktop+mobile), DashboardSidebar.tsx (desktop+mobile header), NavigationOrange.tsx. Style: `bg-purple-100 text-purple-700 border-purple-200 rounded-full` (orange variant for NavigationOrange).
- 2026-03-31: Home page "Nossos Serviços" section added — 6-card 3×2 grid (QR Codes Dinâmicos, Analytics, CRM, Personalização, Disparos WhatsApp, Automações) each with visual mockup preview, 3 benefit bullets and "Conhecer" link to product page. Inserted between "Funcionalidades" and "Como Funciona" sections.


- 2026-03-30: Public pages full audit & fix — All 8 subpage files fixed: broken buttons now use `Button asChild + Link` routing to `/cadastro` (primary CTAs) or `/suporte` (demos/support); footer added to `CampanhasClientPage.tsx`; all footer broken links (`/ajuda`, `/documentacao`, `/contato`) replaced with `/suporte` across all pages; copyright year updated 2025→2026 everywhere; `qr-dinamicos/page.tsx` pricing card corrected to "Avançado" plan at R$79,00/mês (was showing "Profissional" R$119,99 — wrong plan). Files updated: `CampanhasClientPage.tsx`, `AnalyticsClientPage.tsx`, `CRMClientPage.tsx`, `PersonalizacaoClientPage.tsx`, `GeracaoClientPage.tsx`, `IntegracoesClientPage.tsx`, `RastreamentoClientPage.tsx`, `qr-dinamicos/page.tsx`.
- 2026-03-30: Public pages SEO + WhatsApp feature added to frontend — `/produtos` e `/recursos` agora incluem Disparos WhatsApp como produto/recurso/guia/caso de sucesso. Navigation (desktop+mobile) Produtos dropdown tem novo item "Disparos WhatsApp" linkando para `/produtos/whatsapp`. Metadata SEO atualizado em: `/produtos/page.tsx` (title+description+keywords+OG+Twitter+canonical), `/recursos/page.tsx` (idem), `/precos/page.tsx` (idem com planos e preços). Grid de produtos passou para `lg:grid-cols-3`. Grid de categorias de recursos também `lg:grid-cols-3`. Adicionado depoimento de Rodrigo Mendes (Disparos WhatsApp) e caso de sucesso "Rede de franquias" em Recursos.
- 2026-03-30: Notification system COMPLETE — `lib/notifications.ts` has `createNotification()`, `ensureSystemNotifications()` (seeds v1.0 welcome notification per user on first API call), `checkAndCreateScanMilestones()`. `/api/notifications` supports GET (5 or all, returns total+unread counts) and PATCH (mark_read/mark_all_read/delete/clear_read). `DashboardHeader.tsx` fully rewritten: bell icon with unread badge, dropdown shows 5 most recent, "Ver todas" opens a full-screen modal with all notifications, type-based icons (20 types), mark-read/delete/clear-read actions, auto-refresh every 30s. `createNotification` calls added to: campaigns/create, folders/route.ts (POST), broadcasts/send/route.ts (on start + complete + error), auth/signup/route.ts (welcome), whatsapp-instances/route.ts (POST).
- 2026-03-30: must_change_password flow complete — `profiles` table has `must_change_password BOOLEAN DEFAULT FALSE` column. `api/admin/create-user` now generates 12-char temp password (bcrypt hashed), sets `must_change_password = TRUE`, sends welcome email via `sendWelcomeEmail` in `lib/gmail.ts` with styled HTML template including login, temp password, plan, and CTA button. `api/auth/me` returns `must_change_password` field. `AuthContext` User interface has `must_change_password?: boolean`. `ProtectedRoute` redirects to `/dashboard/change-password` if flag is true (blocks all other dashboard pages). `api/auth/change-password` (POST) updates password hash and clears the flag. `/dashboard/change-password` page: full-screen dark gradient UI, password strength bar, shows on first login, auto-redirects to dashboard after success.
- 2026-03-30: WhatsApp Mass Messaging complete — 8 API routes (contacts/lists CRUD, contacts CRUD, import, whatsapp-instances CRUD + status check, broadcasts CRUD + send + logs). Pages: /dashboard/contatos (list management + CSV import + manual add) and /dashboard/disparos (Evolution API instances + broadcast creation/sending/progress/logs). Sidebar updated with WhatsApp sub-menu (Configurações/Contatos/Disparos), auto-expands when on any of those routes.
- 2026-03-29: CEO Admin Panel built - `/dashboard/admin` page with full platform stats (users, campaigns, QR codes, scans, leads), user table with filters (all/trial/active/expired/master), search by name/email, status badges, signup dates. API at `/api/admin/users` enforces master-only access (403 for other roles). Sidebar shows "Painel CEO" link in gold/yellow only for master role users. Data isolation confirmed: all campaign/QR/lead APIs already filter by user_id.
- 2026-03-29: iOS mobile menu fix - rebuilt Navigation mobile menu as full-screen drawer (fixed inset-0 z-[999] h-dvh) instead of top-16 positioned panel; scroll lock on body when menu opens; safe-area-inset-top on Navigation header and DashboardSidebar mobile header; dashboard layout uses calc(3.5rem + env(safe-area-inset-top)) for mobile pt to account for dynamic header height; viewport export with viewportFit: "cover" added to app/layout.tsx.
- 2026-03-24: Full database backup system - created 13 mirror tables in Replit PostgreSQL matching all Supabase tables. Added real-time backup via `backupRow()` in all write API routes (campaigns/create, capture-lead, auth/signup, folders, teams, automations, domains, whatsapp, profile, scans). Admin sync API at `/api/backup/sync` (POST for full sync, GET for stats). Initial sync completed: 5 profiles, 7 campaigns, 7 QR codes, 266 scans, etc.
- 2026-03-06: Fixed Navigation component - dropdowns (Produtos/Recursos) now work on click AND hover (previously CSS-only hover); logo is a clickable Link to home; mobile dropdowns fixed with data-dropdown attributes
- 2026-03-06: Aligned public pages (Preços, Suporte, Produtos, Recursos) with system features - consistent 20 templates/8 categories count, correct plan names, fixed email button markup on support page, added shared Footer to pricing page
- 2026-03-06: Fixed QR code creation bug - API now uses client-provided short code instead of generating a new one, ensuring QR image matches database record
- 2026-03-03: CRITICAL FIX - QR codes were encoding Replit dev URL (*.picard.replit.dev) instead of production domain (qrflow.com.br). Set NEXT_PUBLIC_APP_URL env var. Replaced all window.location.origin fallbacks with "https://qrflow.com.br". Fixed all 5 existing QR codes in database.
- 2026-03-02: Fixed Supabase email confirmation flow - created /auth/callback route, PT-BR email template, redirect to /login?verified=true on success
- 2026-03-02: Added team invite code system - unique 8-char codes generated per invite, sent in email, validated on signup page (/cadastro?invite=CODE), auto-accepts invite after registration
- 2026-03-02: Added team invite email system - sends styled HTML email to invited members via Gmail/Nodemailer with role, permissions, invite code, and CTA button
- 2026-03-02: Fixed Supabase RLS on all tables (team_members, folders, custom_domains, notifications, scans, whatsapp_config) - NO FORCE RLS + full CRUD policies
- 2026-03-02: Fixed scan tracking - removed non-existent `organization_id` column from insert in /s, /r, /api/redirect routes
- 2026-03-02: Aligned all public pages with system features - plan names (Start/Avançado/Master Hub), correct features, valid links
- 2026-03-02: Fixed Footer.tsx broken links (/documentacao, /contato, /status, /cookies) replaced with valid pages
- 2026-03-02: Updated copyright year to 2026 across all page footers
- 2026-02-27: Fixed campaign detail modal showing 0 scans - now fetches scans by both campaign_id AND qrcode_id with deduplication
- 2026-02-27: Fixed scan tracking in redirect routes (/r and /s) from fire-and-forget to Promise.all
- 2026-02-27: Added Gmail email notifications via Nodemailer for all form submissions (sender: "Contato QRFLOW - Site")
- 2026-02-27: Fixed trial form error (profiles_id_fkey) - uses server-side /api/auth/signup
- 2026-02-27: Added Brazilian phone mask (XX) XXXXX-XXXX to all phone inputs
- 2026-02-27: Created local Replit PostgreSQL with 3 tables (contact_submissions, leads_backup, trial_signups)
- 2026-02-27: Connected support page form to /api/send-email and local DB
- 2026-02-27: Fixed "Ver demonstração" button link from /suporte to /demonstracao