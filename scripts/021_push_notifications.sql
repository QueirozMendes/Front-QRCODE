-- Central de notificações e Web Push
-- Migração idempotente para bancos existentes.

ALTER TABLE notifications
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS event_key TEXT,
  ADD COLUMN IF NOT EXISTS read BOOLEAN DEFAULT FALSE;

-- Versões antigas limitavam os tipos e impediam "new_lead" e "support".
DO $$
DECLARE
  item RECORD;
BEGIN
  FOR item IN
    SELECT conname
      FROM pg_constraint
     WHERE conrelid = 'notifications'::regclass
       AND contype = 'c'
       AND pg_get_constraintdef(oid) ILIKE '%type%'
  LOOP
    EXECUTE format('ALTER TABLE notifications DROP CONSTRAINT %I', item.conname);
  END LOOP;
END
$$;

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS notification_preferences JSONB DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_user_event_key
  ON notifications(user_id, event_key) WHERE event_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_enabled
  ON push_subscriptions(user_id, enabled);

-- Em instalações Supabase, aplica RLS. O QR Flow também pode rodar com a
-- autenticação própria, sem o schema auth; nesse caso o isolamento é feito nas APIs.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'auth') THEN
    EXECUTE 'ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "push_subscriptions_user_access" ON push_subscriptions';
    EXECUTE 'CREATE POLICY "push_subscriptions_user_access" ON push_subscriptions FOR ALL USING (auth.uid() = user_id)';
  END IF;
END
$$;