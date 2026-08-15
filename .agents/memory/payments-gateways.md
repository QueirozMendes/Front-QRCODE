---
name: Payment gateways (Mercado Pago + Asaas)
description: Durable constraints and decisions for the dual-gateway billing setup
---

- Canonical plan keys are `start`, `avancado` (no cedilla), `master_hub` — UI labels ("Avançado", "Master Hub") must map explicitly, never via `toLowerCase()`. **Why:** cedilla mismatch once broke checkout for paying customers.
- Asaas API keys must NOT be IP-restricted in the Asaas panel. **Why:** Replit deployments have dynamic outbound IPs; an IP allowlist silently breaks payments after redeploys. Use the full-range (0.0.0.0–255.255.255.255) "no restriction" setting.
- Asaas webhook (`/api/asaas/webhook`) fails closed in production: requires `ASAAS_WEBHOOK_TOKEN` matching the token configured in the Asaas webhook settings.
- Both gateways share one activation path: same profiles UPDATE, same `contract_sent_at` claim (one contract email per user regardless of gateway), and `active_payment_ref` binds cancellations to the entitling payment so old refunds can't cancel renewed plans.
- Idempotency claims for Asaas use the strict (fail-closed) variant; the Mercado Pago helper is deliberately fail-open — don't "unify" them.
- Asaas requires CPF/CNPJ on the customer; the subscriptions UI collects it on demand and stores it in `profiles.cpf`.
