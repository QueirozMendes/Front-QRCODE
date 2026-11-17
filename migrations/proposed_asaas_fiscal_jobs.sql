-- PROPOSED ONLY. Review/apply in a disposable database, then staging; never runtime DDL.
BEGIN;
CREATE TABLE asaas_fiscal_jobs (
  environment TEXT NOT NULL CHECK (environment IN ('sandbox', 'production')),
  payment_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN
    ('pending', 'creating', 'awaiting', 'email_pending', 'sending', 'sent', 'needs_review')),
  invoice_id TEXT,
  invoice_status TEXT,
  invoice_number TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error TEXT,
  email_sent_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (environment, payment_id),
  UNIQUE (environment, invoice_id)
);
CREATE INDEX asaas_fiscal_due ON asaas_fiscal_jobs(next_attempt_at)
  WHERE state NOT IN ('sent', 'needs_review');
COMMIT;
