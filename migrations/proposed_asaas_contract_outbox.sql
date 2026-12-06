-- PROPOSTA APENAS PARA HOMOLOGACAO. Nao executar em producao sem backup.
-- Cada pagamento cria no maximo uma pendencia de entrega contratual.
CREATE TABLE IF NOT EXISTS asaas_contract_outbox (
  payment_id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id),
  plan_type TEXT NOT NULL CHECK (plan_type IN ('start','avancado','master_hub')),
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly','yearly')),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','processing','sent','needs_review')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS asaas_contract_outbox_pending_idx
  ON asaas_contract_outbox (created_at)
  WHERE status IN ('pending','needs_review');
