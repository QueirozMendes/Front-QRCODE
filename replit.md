# QR Flow - Dynamic QR Code System

## Overview
A Next.js 14 application for creating and managing dynamic QR codes. Built with React 18, TypeScript, Tailwind CSS 4, and Supabase for backend/auth. Includes MercadoPago integration for payments (Brazilian market).

## Project Architecture
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4 with tw-animate-css
- **UI Components**: Radix UI primitives + shadcn/ui
- **Backend/Auth**: Supabase (SSR client)
- **Payments**: MercadoPago
- **Charts**: Recharts
- **QR Code**: qr-code-styling

## Project Structure
- `app/` - Next.js App Router pages and API routes
- `app/api/` - API routes (capture-lead, send-email, setup-database, track-scan, webhooks, analytics, mercadopago, folders, teams, automations, domains, whatsapp)
- `app/dashboard/` - Dashboard pages (analytics, campaigns, links, leads, subscriptions, profile, pastas, equipe, automacoes, whatsapp, dominios)
- `lib/qr-types.ts` - QR Code type definitions (URL, vCard, WiFi, WhatsApp, Email, SMS, Pix, Location)
- `lib/qr-templates.ts` - 20 professional design templates organized by category
- `components/` - Reusable UI components (shadcn/ui based)
- `lib/` - Utility libraries (supabase client/server, mercadopago, constants)
- `hooks/` - Custom React hooks

## Environment Variables Required
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
- `MERCADOPAGO_ACCESS_TOKEN` - MercadoPago API access token
- `NEXT_PUBLIC_APP_URL` - Application URL
- `NEXT_PUBLIC_SUPPORT_EMAIL` - Support email address

## Development
- Dev server runs on port 5000 (0.0.0.0)
- `npm run dev` starts the development server
- `npm run build` builds for production
- `npm run start` starts the production server

## Key Design Decisions
- API routes use lazy factory functions (`getSupabaseAdmin()`, `getMercadoPagoClient()`) to defer environment variable access until request time, preventing build-time crashes when env vars aren't set
- `allowedDevOrigins` in next.config.mjs uses hostname-only format (no protocol) with `REPLIT_DEV_DOMAIN`
- Placeholder env vars set for development: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `MERCADOPAGO_ACCESS_TOKEN`

## Database Schema (Supabase) - 17 Tables
- `profiles` - User profiles (id, email, full_name, role, subscription, trial limits, notification_preferences)
- `organizations` - Organizations/companies
- `organization_members` - Organization membership (org_id, user_id, role)
- `campaigns` - Marketing campaigns (ga_tracking_id, metadata)
- `folders` - Folder categories for organizing QR Codes (color, icon, sort_order)
- `qrcodes` - QR codes (23 cols: scan_count, qr_type, qr_type_data, template_id, folder_id, qr_corner_style, qr_gradient)
- `links` - Short links with click tracking
- `scans` - QR code scan events (21 cols: device, browser, OS, geo, UTM params)
- `forms` - Custom lead capture forms (api_key for external integration)
- `form_submissions` - Form submission data
- `leads` - Captured leads (tags, form_id, score, status, source)
- `team_members` - Team management (owner_id, role, permissions, status)
- `custom_domains` - White-label domains (verification_token, ssl_status, dns_records)
- `automations` - Marketing automations (trigger_type, action_type, conditions)
- `automation_logs` - Automation execution history
- `whatsapp_config` - WhatsApp integration settings (provider, templates, notification prefs)
- `notifications` - Notification center (type, read status, link, metadata)
- Full schema script: `scripts/complete_database_schema.sql`
- DB connection: `aws-0-us-west-2.pooler.supabase.com:6543` (project ref: soooerigstteznhhsrop)
- Master user: gabrielmqueiroz12@gmail.com (role: master, subscription: master_hub)
- Trial users get 3-day period, 5 QR code limit, 5 campaign limit

## Security Notes
- track-scan API derives user_id/organization_id from qrcode record server-side (not from client)
- capture-lead API derives user_id from qrcode or campaign record server-side
- Service role key used only in API routes, never exposed to client
- RLS enabled on all tables; service role bypasses for server-side operations

## External Leads API
- Endpoint: `POST /api/leads/external`
- Authentication: API key via `x-api-key` header or `?api_key=` query param
- Each form in the `forms` table has a unique `api_key` column
- Accepted fields: email (required), name, phone, company, message
- API keys are generated client-side using `crypto.getRandomValues()` (cryptographically secure)
- GET /api/leads/external returns API documentation as JSON

## Signup/Auth System
- Signup: POST /api/auth/signup (server-side, uses supabase.auth.signUp with anon key)
- Rate limited: 5 attempts per IP per 15 minutes
- Auto-creates profile with trial subscription (7 days, 5 QR codes, 5 campaigns)
- Profile creation fallback: if server-side fails, AuthContext creates profile on first login
- Login: client-side via AuthContext (signInWithPassword), stores accessToken
- Password recovery: /recuperar-senha (sends reset email via Supabase)
- Password reset: /redefinir-senha (updates password via Supabase)
- All API routes use Bearer token auth (Authorization header)
- Profile API: GET/PUT /api/profile with Bearer token auth

## Payment System (MercadoPago)
- Subscription flow: /dashboard/assinaturas → /api/mercadopago/create-preference → MercadoPago checkout
- Supports both one-time payments (Preference) and recurring subscriptions (PreApproval)
- Monthly billing uses PreApproval (auto-recurring charges)
- Yearly billing uses Preference (single annual payment)
- Webhook: /api/webhooks/mercadopago handles payment.approved and subscription events
- On payment approval, updates profiles.subscription and subscription dates
- Payment status feedback shown on /dashboard/assinaturas via URL params
- Prices: Start R$29/mês, Avançado R$79/mês, Master Hub R$199/mês

## New Features (Advanced)
- **8 QR Code Types**: URL (dynamic), vCard, WiFi, WhatsApp, Email, SMS, Pix, Location
- **20 Design Templates**: Organized by category (corporate, events, restaurant, retail, real estate, health, education, creative)
- **Folders System**: Organize QR Codes in folders with colors, icons, descriptions
- **Team Management**: Multi-user with 3 roles (admin, member, viewer) and granular permissions
- **Marketing Automations**: 6 trigger types x 6 action types, execution logging
- **WhatsApp Integration**: Notifications, message templates, provider config
- **Custom Domains**: White-label with DNS verification (CNAME + TXT)
- **Database Migration**: scripts/020_new_features_migration.sql (7 new tables)

## Recent Changes
- 2026-02-27: Aligned all public pages (Preços, Produtos, Suporte, Recursos, Home) with system features and updated prices
- 2026-02-27: Updated prices: Start R$29/mês, Avançado R$79/mês, Master Hub R$199/mês (backend + frontend)
- 2026-02-27: Changed trial period from 3 days to 7 days across all pages, signup API, and AuthContext
- 2026-02-27: Redesigned cadastro page with split layout (purple sidebar + form)
- 2026-02-27: Rewrote signup API to use supabase.auth.signUp (anon key) instead of admin.auth.admin.createUser (was failing with not_admin error)
- 2026-02-27: Added profile creation fallback in AuthContext (creates profile on first login if missing)
- 2026-02-27: Added password recovery (/recuperar-senha) and password reset (/redefinir-senha) pages
- 2026-02-27: Updated MercadoPago integration: added PreApproval subscriptions for recurring monthly billing
- 2026-02-27: Updated webhook handler to process both payment and subscription events
- 2026-02-27: Added payment status feedback (success/failure/pending) banners on subscriptions page
- 2026-02-27: Added active plan indicator on subscriptions page
- 2026-02-27: Improved error handling for email confirmation, rate limits, and invalid emails
- 2026-02-20: Added 5 new dashboard pages: Pastas, Equipe, Automações, WhatsApp, Domínios
- 2026-02-20: Added 5 new API routes: /api/folders, /api/teams, /api/automations, /api/whatsapp, /api/domains
- 2026-02-20: Added 8 QR Code types (URL, vCard, WiFi, WhatsApp, Email, SMS, Pix, Location) with type-specific encoding
- 2026-02-20: Added 20 professional QR Code design templates with categories
- 2026-02-20: Rewrote QR Code creator page with type selector, template browser, and enhanced customization
- 2026-02-20: Updated sidebar with new menu items (Pastas, Equipe, Automações, WhatsApp, Domínios)
- 2026-02-20: Updated subscription plans to reflect new features across all tiers
- 2026-02-20: Created SQL migration script (020_new_features_migration.sql) with 7 new tables
- 2026-02-20: Created server-side signup API (/api/auth/signup) with rate limiting, input validation, profile creation with rollback on failure
- 2026-02-20: Rewrote registration page with plan info sidebar, improved UX, proper server-side account creation
- 2026-02-20: Fixed brand name "QR Hub" → "QR Flow" across 63 files (177 occurrences)
- 2026-02-20: Fixed profile page auth (cookie-based → Bearer token), password change with React state management
- 2026-02-26: Aligned all public pages (Preços, Produtos, Suporte, Recursos, Home) with system features: plan names Start/Avançado/Master Hub, prices R$49,90/R$99,90/R$199,90, correct features per plan, removed Custom Hub references, fixed all footer links to existing pages, fixed qrhub.com → qrflow.com.br in metadata/SEO, corrected JSON-LD schema prices
- 2026-02-20: Comprehensive Portuguese accent corrections across all files (170+ fixes)
- 2026-02-20: Major landing page rewrite with comprehensive SEO content: 10+ sections covering all features, use cases by industry, integrations detail, security/LGPD, expanded FAQ (10 questions), JSON-LD structured data (Organization, SoftwareApplication, FAQPage), 38 SEO keywords
- 2026-02-20: Added Integrations hub page (/dashboard/leads/integracoes) with 11 platforms (HubSpot, Salesforce, Pipedrive, RD Station, Mailchimp, ActiveCampaign, Zapier, Make, n8n, Google Sheets, Webhook)
- 2026-02-20: Added search, category filters, detail modals with step-by-step guides, and full API documentation with code examples (cURL, JS, Python, PHP)
- 2026-02-20: Added "Integracoes" sub-item to Leads sidebar menu
- 2026-02-19: Refactored Leads page to use server-side API routes (/api/leads/list, /api/leads/delete) with Bearer token auth
- 2026-02-19: Added Leads sub-menu in sidebar (Visão Geral + Formulários) matching Analytics pattern
- 2026-02-19: Added lead detail panel, campaign filter, pagination, improved CSV export with UTF-8 BOM
- 2026-02-19: Added Google Analytics configuration sub-page (/dashboard/analytics/google) with step-by-step setup instructions
- 2026-02-19: Added expandable sub-menu in sidebar for Analytics section (Visão Geral + Configurar GA)
- 2026-02-19: GA redirect page uses sanitized values (encodeURIComponent + regex validation) to prevent XSS
- 2026-02-19: Analytics API now filters leads, qrcodes, and totals by selected campaign (not just scans)
- 2026-02-19: Added Campaign Detail Modal with 4 tabs (Overview charts, QR Codes/Links, Leads, Tips/Insights)
- 2026-02-19: Added PDF report generation for campaigns (/api/campaigns/pdf using pdfkit)
- 2026-02-19: Added Google Analytics tracking ID integration per campaign
- 2026-02-19: Added dynamic QR code URL editing (/api/campaigns/update-url) - change destination without changing QR art
- 2026-02-19: Fixed short_code generation to use 7-char random codes instead of full URLs
- 2026-02-19: QR codes now point to redirect URL (/s/{code}) making them truly dynamic
- 2026-02-19: Created /api/campaigns/detail with full analytics aggregation (scans by date, device, browser, OS, country, sources)
- 2026-02-19: Created /api/campaigns/list, /api/campaigns/delete, /api/campaigns/toggle (all token-based auth)
- 2026-02-19: Created /api/campaigns/create API route (server-side, bypasses RLS) for saving QR Code campaigns
- 2026-02-19: Fixed MercadoPago webhook to update profiles table (not organizations)
- 2026-02-19: Fixed subscription plan type mapping in assinaturas page
- 2026-02-18: Added external leads API for third-party form integration with API key auth
- 2026-02-18: Added help/explanation cards to all dashboard pages (Dashboard, Campanhas, Links, Leads, Analytics, Perfil, Formulários)
- 2026-02-18: Added Toast notification system (Toaster component + Radix Toast) to layout
- 2026-02-18: Fixed profile save via dedicated /api/profile route (bypasses RLS)
- 2026-02-18: Fixed security in track-scan and capture-lead APIs (server-side ownership validation, proper scan_count increment)
- 2026-02-18: Connected Formulários page to real Supabase forms table
- 2026-02-18: Connected all dashboard pages to real Supabase data (Dashboard, Campanhas, Links, Leads, Perfil, Analytics)
- 2026-02-18: Refactored AuthContext from localStorage mock to real Supabase auth (signInWithPassword, getSession, onAuthStateChange)
- 2026-02-18: Fixed Cadastro signup to create profiles in database with proper error handling
- 2026-02-18: Fixed track-scan API table name (scans not qr_scans), capture-lead API to insert into leads table
- 2026-02-18: Fixed all build errors - refactored API routes to use lazy Supabase/MercadoPago client initialization
- 2026-02-18: Removed ~100 unused framework dependencies (vue, svelte, remix, vite) causing duplicate React errors
- 2026-02-18: Configured allowedDevOrigins for Replit proxy environment
- Initial Replit setup: configured port 5000, allowed dev origins for Replit proxy
