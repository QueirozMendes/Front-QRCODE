# QR Flow - Dynamic QR Code System

## Overview
QR Flow is a Next.js 14 application designed for creating and managing dynamic QR codes. It offers extensive customization, analytics, and integrations, positioning itself as a comprehensive solution for businesses and individuals. A key strategic focus is the Brazilian market, supported by MercadoPago integration. The project aims to provide robust QR code generation, advanced analytics, and powerful marketing automation tools.

## User Preferences
Not specified.

## System Architecture
QR Flow is built on **Next.js 14** using the App Router and **TypeScript**. The UI/UX relies on **Tailwind CSS 4** for styling (including `tw-animate-css` for animations) and **Radix UI primitives** integrated with `shadcn/ui` for components, ensuring a consistent design with features like toast notifications and help cards.

**Core Features & Technical Implementations:**
-   **Dynamic QR Code Generation**: Supports 8 distinct types (URL, vCard, WiFi, WhatsApp, Email, SMS, Pix, Location) with specific encoding logic for each.
-   **Design Customization**: Provides 20 professional design templates, customizable corner styles, and gradient options.
-   **Dashboard & Management**:
    -   **Folders**: System for organizing QR codes with custom colors, icons, and descriptions.
    -   **Team Management**: Multi-user support with `admin`, `member`, and `viewer` roles, including granular permissions.
    -   **Marketing Automations**: Configurable triggers and actions with execution logging.
    -   **WhatsApp Integration**: Settings for providers, message templates, and notifications.
    -   **Custom Domains**: White-labeling functionality through CNAME and TXT record DNS verification.
    -   **Analytics**: Comprehensive tracking of scans (device, browser, OS, geo, UTM parameters) and campaign performance, with Google Analytics integration.
    -   **Lead Management (CRM Kanban)**: Custom lead capture forms, API key integration, scoring, status tracking, and an external leads API. Implemented with custom pipelines and stages, drag-and-drop Kanban board using `@hello-pangea/dnd`, value tracking, and lead aging alerts.
    -   **Email Marketing Module**: Visual drag-and-drop editor with 8 block types, 5 built-in templates, variable substitution, recipient management (system leads or CSV), and campaign statistics (open rates, clicks, bounces).
    -   **Support Chat System**: Live support chat widget for users and an admin panel for ticket management, including real-time updates and notifications.
    -   **Admin Broadcast System**: Master users can send notifications to all or specific users with configurable type and links.
-   **Authentication & Authorization**: Custom JWT authentication utilizing `bcryptjs` and `jsonwebtoken`, stored in httpOnly cookies and sessionStorage. Password reset functionality via email.
-   **Payment & Subscriptions**: Integrated with MercadoPago for one-time payments and recurring subscriptions. A webhook handles payment events, ensuring atomic contract generation to prevent race conditions.
-   **API Design**: All API routes use a consistent pattern with `getAuthUser(request)` for authentication and `getPool()` for raw SQL queries. Security is enforced with server-side ownership validation for `track-scan` and `capture-lead` APIs, and JWTs are signed with `JWT_SECRET`.
-   **Data Storage**: **Replit PostgreSQL** is the sole and primary database, managing all application data across 13 core tables plus 3 local-only tables.
-   **Theming**: Global dark/light mode switcher using `next-themes` with a custom dark mode palette.

## External Dependencies
-   **Payments**: MercadoPago
-   **Charts**: Recharts
-   **QR Code Generation**: `qr-code-styling`
-   **UI Components**: Radix UI, shadcn/ui
-   **Styling**: Tailwind CSS 4, `tw-animate-css`
-   **Database**: Replit PostgreSQL
-   **Email Notifications**: Nodemailer (via Gmail)
-   **Theming**: `next-themes`
-   **Drag-and-Drop**: `@hello-pangea/dnd` (for CRM Kanban)