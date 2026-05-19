/**
 * Next.js instrumentation hook — runs once per server process at startup
 * (both `next dev` and production). Used here to resurrect all per-user
 * WhatsApp bots whose credentials are persisted on disk, so the bots stay
 * alive across redeploys / cold starts without requiring the user to open
 * the dashboard.
 *
 * Only runs in the nodejs runtime — edge runtime has no fs/baileys.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return
  try {
    const { restoreAllWASessions } = await import("./lib/wa-engine")
    // Fire-and-forget: don't block the server from accepting requests.
    restoreAllWASessions().catch((e) =>
      console.error("[instrumentation] restoreAllWASessions:", e?.message || e)
    )
  } catch (err: any) {
    console.error("[instrumentation] register error:", err?.message || err)
  }
}
