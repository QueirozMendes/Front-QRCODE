-- PROPOSTA. NÃO EXECUTAR NA PRODUÇÃO SEM BACKUP, REVISÃO E HOMOLOGAÇÃO.
CREATE TABLE IF NOT EXISTS asaas_checkout_intents (
 id UUID PRIMARY KEY,
 user_id UUID NOT NULL REFERENCES profiles(id),
 plan_type TEXT NOT NULL CHECK (plan_type IN ('start','avancado','master_hub')),
 billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly','yearly')),
 method TEXT NOT NULL CHECK (method IN ('pix','boleto','cartao')),
 status TEXT NOT NULL CHECK (status IN ('creating','ready','needs_reconciliation','cancelled')),
 provider_id TEXT,
 invoice_url TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Impede duas tentativas simultâneas abertas por conta. A liberação de
-- 'needs_reconciliation' deve ser manual após consultar o Asaas.
CREATE UNIQUE INDEX IF NOT EXISTS asaas_checkout_one_open_per_user
 ON asaas_checkout_intents(user_id)
 WHERE status IN ('creating','ready','needs_reconciliation');
