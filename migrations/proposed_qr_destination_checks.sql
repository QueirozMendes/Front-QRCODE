-- PROPOSAL ONLY: not executed automatically.
-- Requires a production backup and a separately reviewed migration.
CREATE TABLE IF NOT EXISTS qr_destination_checks (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  qrcode_id UUID NOT NULL,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  state TEXT NOT NULL CHECK (state IN ('online', 'offline', 'blocked', 'unknown')),
  http_status INTEGER CHECK (http_status BETWEEN 100 AND 599),
  duration_ms INTEGER CHECK (duration_ms >= 0),
  reason_code TEXT,
  CONSTRAINT qr_destination_checks_qrcode_fk
    FOREIGN KEY (qrcode_id) REFERENCES qrcodes(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS qr_destination_checks_user_qrcode_date_idx
  ON qr_destination_checks (user_id, qrcode_id, checked_at DESC);
