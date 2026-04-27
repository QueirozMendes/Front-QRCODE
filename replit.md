# QR Flow - Dynamic QR Code System

## Overview
QR Flow is a Next.js 14 application for creating and managing dynamic QR codes. It provides advanced customization, analytics, and integrations for businesses and individuals, aiming to be a robust solution in the QR code market, especially in Brazil due to MercadoPago integration.

## User Preferences
Not specified.

## System Architecture
QR Flow is built on **Next.js 14** with the App Router and **TypeScript**. Styling uses **Tailwind CSS 4** with `tw-animate-css` for animations, and **Radix UI primitives** with `shadcn/ui` for UI components.

**Core Features & Design:**
-   **Dynamic QR Code Generation**: Supports 8 types (URL, vCard, WiFi, WhatsApp, Email, SMS, Pix, Location) with type-specific encoding.
-   **Design Customization**: 20 professional design templates across various industries, with customizable corner styles and gradients.
-   **Dashboard & Management**:
    -   **Folders System**: Organize QR codes with custom colors, icons, and descriptions.
    -   **Team Management**: Multi-user support (`admin`, `member`, `viewer` roles) with granular permissions.
    -   **Marketing Automations**: Configurable automations based on triggers and actions, with execution logging.
    -   **WhatsApp Integration**: Settings for providers, message templates, and notifications.
    -   **Custom Domains**: White-labeling via CNAME and TXT record DNS verification.
    -   **Analytics**: Tracks scans (device, browser, OS, geo, UTM parameters) and campaign performance. Integrates with Google Analytics.
    -   **Lead Management**: Custom lead capture forms with API key integration, scoring, status tracking, and an external leads API.
-   **Authentication & Authorization**: Custom JWT authentication (bcryptjs + jsonwebtoken) stored in an httpOnly cookie and sessionStorage. Password reset via email link.
-   **Payment & Subscriptions**: MercadoPago integration for one-time payments and recurring subscriptions. A webhook handles payment events.
-   **API Design**: All API routes use `getAuthUser(request)` and `getPool()` for raw SQL queries.
-   **UI/UX**: Utilizes `shadcn/ui` for a consistent interface, including a toast notification system and help cards on dashboard pages.
-   **Security**: Server-side ownership validation for `track-scan` and `capture-lead` APIs. JWT signed with `JWT_SECRET`.
-   **Data Storage**: **Replit PostgreSQL** is the primary and sole database, containing all 13 core application tables plus 3 local-only tables. Supabase is no longer used for data storage.

## External Dependencies
-   **Payments**: MercadoPago
-   **Charts**: Recharts
-   **QR Code Library**: `qr-code-styling`
-   **UI Components**: Radix UI, shadcn/ui
-   **Styling**: Tailwind CSS 4, `tw-animate-css`
-   **Database**: Replit PostgreSQL
-   **Email Notifications**: Nodemailer (Gmail)

## Recent Changes
- 2026-04-27: Subscription flow com 2 caminhos — Em `/precos`, cada plano (Start/Avançado/Master Hub) abre `ChoiceModal` com 2 opções: "Teste grátis 7 dias" ou "Assinar agora". Trial vai para `/cadastro?plan=X&cycle=Y&mode=trial` (cadastro normal). Checkout vai para `/cadastro?plan=X&cycle=Y&mode=checkout` — após signup+login bem-sucedidos, chama `/api/mercadopago/create-preference` e redireciona para `init_point` do Mercado Pago. Banner roxo (checkout) ou verde (trial) exibido no formulário mostrando plano escolhido + preço. Plano Vitalício abre `LifetimeModal` (não auto-checkout) → `POST /api/contact/lifetime` → email para CEO + Co-CEO + WhatsApp/Email links. Webhook MP (`/api/webhooks/mercadopago`) gera contrato `QRF-YYYYMMDD-XXXXXX` e dispara `sendSubscriptionContractEmail` exatamente uma vez por usuário, gated por **claim atômico** (`UPDATE profiles SET contract_sent_at = now() WHERE id = $1 AND contract_sent_at IS NULL RETURNING ...`) que previne race condition em retries paralelos do MP — se o envio falhar após o claim, o slot é liberado para retry. Webhook agora também valida `x-signature` header (HMAC-SHA256) quando `MERCADOPAGO_WEBHOOK_SECRET` está configurado (gracefully optional). Endpoint `/api/contact/lifetime` salva lead primeiro (best-effort) e depois envia email para CEOs; se o email falhar, retorna 502 para o usuário tentar novamente. Co-CEO `aassisdemelo@gmail.com` criado em produção via `POST /api/admin/create-user` (role=master, master_hub, trial 3650d).
- 2026-04-07: Theme Switcher (dark/light mode) — `next-themes` ThemeProvider ativado no `app/layout.tsx` (atributo `class`, defaultTheme `light`). Novo componente `components/ThemeToggle.tsx` com ícones Sol/Lua, aparece no header da navigation (desktop + mobile) e no sidebar do dashboard (desktop + mobile). Dark mode palette atualizada no `app/globals.css`: fundo deep dark purple-black `oklch(0.12)`, cards `oklch(0.17)`, accent hover `oklch(0.30)`, bordas com tom roxo sutil. Transição suave `0.3s ease` no body. `Navigation.tsx` reescrito com `dark:` em todos os elementos (header, dropdowns, mobile menu, botões). `DashboardSidebar.tsx` reescrito com `dark:` (sidebar, nav items ativos, user section). `DashboardHeader.tsx` atualizado: top bar, dropdown de notificações, modal com `dark:` classes. `DashboardLayout` atualizado para `dark:bg-slate-950`.
- 2026-04-07: Correção global hover:text-white — substituído por hover:text-purple-300 (links em footers escuros) e hover:text-slate-900 (botões com fundo colorido). Variáveis CSS `--accent` e `--accent-foreground` corrigidas para texto roxo escuro em vez de branco, eliminando texto invisível sobre fundo claro em todos os Button variant="outline".
- 2026-04-07: Frontend redesign — Homepage (ClientPage.tsx) atualizada: hero headline mudado para "A plataforma completa de Marketing Digital", stats bar atualizada com taxa WhatsApp (94%) e 5.000+ integrações, seção funcionalidades expandida com 3 novos cards (Disparos WhatsApp, E-mail Marketing, Automações, Domínios Personalizados), 2 novas seções em destaque (WhatsApp e E-mail Marketing) com mockups interativos, 4 novas perguntas no FAQ (WhatsApp, E-mail Marketing, Automações, Domínios), CTA final atualizado. Criadas 3 novas páginas: `/produtos/whatsapp`, `/produtos/email-marketing`, `/produtos/automacoes` — cada uma com hero, como funciona, funcionalidades, comparativos/templates, depoimentos e CTA. Navigation atualizada: E-mail Marketing e Automações adicionados ao dropdown de Produtos (desktop e mobile), dropdown alargado para w-72. Footer atualizado: descrição e 3 novos links de produtos. Sitemap atualizado com 3 novas URLs (prioridade 0.7-0.8). SEO da homepage (page.tsx) atualizado: title, description e keywords incluindo WhatsApp marketing, e-mail marketing, automação.
- 2026-04-03: CPF + Telefone obrigatórios no cadastro — campos `phone` e `cpf` adicionados à tabela `profiles`; coluna `cpf` adicionada à tabela `leads`. Formulário de cadastro agora exige telefone (com máscara DDD) e CPF (com máscara `000.000.000-00`), com validação no frontend e backend (incluindo dígitos verificadores). Mensagem de segurança "Seus dados estão seguros e sem compromisso" exibida em destaque. Dados salvos automaticamente em `profiles` + na seção de leads do CEO com nome, email, telefone e CPF. Visualização e edição de CPF adicionadas ao modal de lead. Exportação CSV inclui coluna CPF.
- 2026-04-02: CEO Notification Broadcast — New "Enviar Notificação" section in `/dashboard/admin`. Master can write a title, message, type (sistema/informação/sucesso/aviso), and optional link, then select "Todos os usuários" or a specific user from a dropdown. API `POST /api/admin/broadcast-notification` updated to accept optional `target_user_id` param (sends to all if "all", or to a single user if specific ID provided). Uses existing `createNotification()` lib.
- 2026-04-01: E-mail Marketing module — `email_campaigns` and `email_campaign_recipients` tables (auto-created via `/api/email-marketing/init`). Full Canvas visual editor (`components/email-marketing/EmailCanvasEditor.tsx`) with 8 block types (header, hero, text, image, button, divider, footer, spacer), drag-reorder, color pickers, per-block settings, live preview via iframe. 5 built-in templates (Promoção, Newsletter, Boas-vindas, Lembrete, Em Branco). 4-step wizard: template → editor → destinatários → revisão/envio. Variable substitution `{{nome}}`, `{{email}}`. Recipient sources: leads do sistema (filtrado por campanha) ou CSV personalizado. Mala direta (personalized bulk send) via existing Gmail/Nodemailer. Stats: taxa de abertura, cliques, bounces. Dashboard at `/dashboard/email-marketing`. Sidebar item com badge "novo".
- 2026-03-31: Live support chat system — `support_tickets` and `support_messages` tables. API routes at `/api/support/ticket`, `/api/support/messages`, `/api/support/tickets` (master), `/api/support/unread`. `ChatWidget.tsx` floating chat bubble (bottom-right, non-master only) with 3s polling, Web Audio notification, unread badge. `AdminSupportPanel.tsx` in CEO admin page with ticket list, 4s polling, ping sound, reply + resolve actions.
- 2026-03-31: Campaign linkage system — `forms.campaign_id` FK added. `saveWebsiteLead()` auto-links to master's capture campaign. `capture-lead` API reads campaign_id from form. `/api/forms/update-campaign` PATCH. `/api/admin/link-leads` POST (master bulk migration). `FormulariosClientPage` updated with campaign link UI.
- 2026-03-31: Dashboard overhauled — Ações Rápidas, Scans dos Últimos 7 Dias chart, Top QR Codes, Leads Recentes, Status da Conta. V1.0 badge in navigation. Home "Nossos Serviços" section added.