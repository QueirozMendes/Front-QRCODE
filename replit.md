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
- `app/api/` - API routes (capture-lead, send-email, setup-database, track-scan, webhooks, analytics, mercadopago)
- `app/dashboard/` - Dashboard pages (analytics, campaigns, links, leads, subscriptions, profile)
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

## Recent Changes
- 2026-02-18: Fixed all build errors - refactored API routes to use lazy Supabase/MercadoPago client initialization
- 2026-02-18: Removed ~100 unused framework dependencies (vue, svelte, remix, vite) causing duplicate React errors
- 2026-02-18: Fixed ClientPage.tsx chat message timestamp property, layout.tsx hydration mismatch
- 2026-02-18: Configured allowedDevOrigins for Replit proxy environment
- Initial Replit setup: configured port 5000, allowed dev origins for Replit proxy
