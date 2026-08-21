import { createECDH, createHash } from "crypto"
import webpush from "web-push"
import { getPool } from "@/lib/db"

export type PushCategory = "lead" | "support" | "system"

export interface PushPreferences {
  push_on_lead: boolean
  push_on_support: boolean
  push_on_system: boolean
}

export const DEFAULT_PUSH_PREFERENCES: PushPreferences = {
  push_on_lead: true,
  push_on_support: true,
  push_on_system: true,
}

let schemaPromise: Promise<void> | null = null
let vapidConfigured = false

function base64Url(buffer: Buffer) {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "")
}

function getVapidKeys() {
  const configuredPublicKey = process.env.VAPID_PUBLIC_KEY
  const configuredPrivateKey = process.env.VAPID_PRIVATE_KEY
  if (configuredPublicKey && configuredPrivateKey) {
    return {
      publicKey: configuredPublicKey,
      privateKey: configuredPrivateKey,
    }
  }

  const secret = process.env.JWT_SECRET || process.env.SESSION_SECRET
  if (!secret) throw new Error("SESSION_SECRET/JWT_SECRET não configurado")

  // A mesma chave da aplicação gera uma identidade VAPID estável sem guardar
  // uma nova credencial. Se esse segredo for trocado, os aparelhos precisam
  // ativar as notificações novamente.
  const ecdh = createECDH("prime256v1")
  let privateKey = createHash("sha256").update(`qrflow-web-push:${secret}`).digest()
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      ecdh.setPrivateKey(privateKey)
      break
    } catch {
      privateKey = createHash("sha256").update(privateKey).digest()
    }
  }
  if (!ecdh.getPrivateKey().length) throw new Error("Não foi possível gerar a chave Web Push")

  return {
    privateKey: base64Url(privateKey),
    publicKey: base64Url(ecdh.getPublicKey(undefined, "uncompressed")),
  }
}

export function getVapidPublicKey() {
  return getVapidKeys().publicKey
}

function configureVapid() {
  if (vapidConfigured) return
  const { publicKey, privateKey } = getVapidKeys()
  webpush.setVapidDetails("mailto:suporte@qrflow.com.br", publicKey, privateKey)
  vapidConfigured = true
}

export function normalizePushPreferences(value: unknown): PushPreferences {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {}
  return {
    push_on_lead: source.push_on_lead !== false,
    push_on_support: source.push_on_support !== false,
    push_on_system: source.push_on_system !== false,
  }
}

export async function ensurePushInfrastructure() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const db = getPool()
      await db.query(`
        ALTER TABLE notifications
          ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb,
          ADD COLUMN IF NOT EXISTS event_key TEXT,
          ADD COLUMN IF NOT EXISTS read BOOLEAN DEFAULT FALSE;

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
      `)
    })().catch((error) => {
      schemaPromise = null
      throw error
    })
  }
  await schemaPromise
}

function preferenceFor(category: PushCategory) {
  if (category === "lead") return "push_on_lead" as const
  if (category === "support") return "push_on_support" as const
  return "push_on_system" as const
}

function safeDashboardLink(link?: string) {
  if (!link || !link.startsWith("/dashboard")) return "/dashboard"
  return link
}

interface SendPushParams {
  userId: string
  notificationId: string
  category: PushCategory
  title?: string
  body?: string
  link?: string
}

export async function sendPushToUser({
  userId,
  notificationId,
  category,
  title = "QR Flow",
  body = "Você recebeu uma nova notificação.",
  link,
}: SendPushParams) {
  await ensurePushInfrastructure()
  configureVapid()

  const db = getPool()
  const profile = await db.query(
    "SELECT notification_preferences FROM profiles WHERE id = $1 LIMIT 1",
    [userId]
  )
  const preferences = normalizePushPreferences(profile.rows[0]?.notification_preferences)
  if (!preferences[preferenceFor(category)]) return

  const subscriptions = await db.query(
    `SELECT id, endpoint, p256dh, auth
       FROM push_subscriptions
      WHERE user_id = $1 AND enabled = TRUE`,
    [userId]
  )

  const payload = JSON.stringify({
    title,
    body,
    icon: "/icon-192.png",
    badge: "/icon-light-32x32.png",
    tag: `qrflow-${notificationId}`,
    url: safeDashboardLink(link),
    notificationId,
  })

  await Promise.allSettled(
    subscriptions.rows.map(async (subscription: {
      id: string
      endpoint: string
      p256dh: string
      auth: string
    }) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          payload,
          {
            TTL: 300,
            urgency: category === "lead" || category === "support" ? "high" : "normal",
            timeout: 4000,
          }
        )
        await db.query(
          "UPDATE push_subscriptions SET last_seen_at = NOW(), updated_at = NOW() WHERE id = $1",
          [subscription.id]
        )
      } catch (error: any) {
        const status = Number(error?.statusCode || 0)
        if (status === 404 || status === 410) {
          await db.query("DELETE FROM push_subscriptions WHERE id = $1", [subscription.id])
          return
        }
        console.error("Falha ao enviar web push:", status || error?.message || error)
      }
    })
  )
}