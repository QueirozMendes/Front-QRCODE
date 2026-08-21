"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { BellRing, Check, Loader2, MonitorSmartphone, Smartphone, TriangleAlert } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

type Preferences = { push_on_lead: boolean; push_on_support: boolean; push_on_system: boolean }

function urlBase64ToUint8Array(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4)
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/")
  const raw = window.atob(base64)
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)))
}

export default function PushNotificationSettings() {
  const { accessToken } = useAuth()
  const [preferences, setPreferences] = useState<Preferences>({ push_on_lead: true, push_on_support: true, push_on_system: true })
  const [devices, setDevices] = useState(0)
  const [status, setStatus] = useState<"loading" | "ready" | "unsupported" | "denied" | "error">("loading")
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [localActive, setLocalActive] = useState(false)

  const headers = useMemo<Record<string, string>>(() => accessToken ? { Authorization: `Bearer ${accessToken}` } as Record<string, string> : {}, [accessToken])
  const isIOS = typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent)
  const isStandalone = typeof window !== "undefined" && (window.matchMedia?.("(display-mode: standalone)").matches || (navigator as any).standalone)

  const load = useCallback(async () => {
    if (!accessToken) return
    try {
      const response = await fetch("/api/notifications/preferences", { headers })
      if (!response.ok) throw new Error()
      const data = await response.json()
      setPreferences((current) => ({ ...current, ...(data.preferences || {}) }))
      setDevices(Number(data.devices || 0))
      const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window
      if (!supported) setStatus("unsupported")
      else if (Notification.permission === "denied") setStatus("denied")
      else {
        const registration = await navigator.serviceWorker.getRegistration()
        setLocalActive(!!(await registration?.pushManager.getSubscription()))
        setStatus("ready")
      }
    } catch { setStatus("error") }
  }, [accessToken, headers])

  useEffect(() => { load() }, [load])

  const savePreferences = async (next: Preferences) => {
    setPreferences(next)
    setSaved(false)
    try {
      const response = await fetch("/api/notifications/preferences", { method: "PUT", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ preferences: next }) })
      if (!response.ok) throw new Error()
      setSaved(true)
      window.setTimeout(() => setSaved(false), 1800)
    } catch { setStatus("error") }
  }

  const togglePush = async () => {
    if (status === "denied") return
    setBusy(true)
    try {
      const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission
      if (permission !== "granted") { setStatus("denied"); return }
      const registration = await navigator.serviceWorker.register("/sw.js")
      const keyResponse = await fetch("/api/push/vapid-public-key", { headers })
      if (!keyResponse.ok) throw new Error()
      const { publicKey } = await keyResponse.json()
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) })
      const response = await fetch("/api/push/subscriptions", { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ subscription }) })
      if (!response.ok) throw new Error()
      setLocalActive(true)
      await load()
    } catch { setStatus("error") } finally { setBusy(false) }
  }

  const disablePush = async () => {
    setBusy(true)
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      const subscription = await registration?.pushManager.getSubscription()
      if (subscription) {
        await fetch("/api/push/subscriptions", { method: "DELETE", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: subscription.endpoint }) })
        await subscription.unsubscribe()
      }
      setLocalActive(false)
      await load()
    } catch { setStatus("error") } finally { setBusy(false) }
  }

  const enabled = localActive
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6" aria-labelledby="alertas-title">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300"><BellRing className="h-5 w-5" /></div>
          <div><h2 id="alertas-title" className="font-semibold text-slate-900 dark:text-white">Alertas no aparelho</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Receba avisos importantes mesmo quando o QR Flow estiver fechado.</p></div>
        </div>
        <button type="button" role="switch" aria-checked={enabled} aria-label="Ativar alertas no aparelho" disabled={busy || status === "loading" || status === "unsupported" || status === "denied" || (isIOS && !isStandalone)} onClick={enabled ? disablePush : togglePush} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${enabled ? "bg-purple-600" : "bg-slate-200 dark:bg-slate-700"} disabled:cursor-not-allowed disabled:opacity-60`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-6" : "translate-x-1"}`} /></button>
      </div>
      {isIOS && !isStandalone && <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:bg-amber-900/20 dark:text-amber-200"><TriangleAlert className="h-4 w-4 shrink-0" />No iPhone, adicione o QR Flow à Tela de Início antes de ativar os alertas.</p>}
      {status === "denied" && <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700 dark:bg-red-900/20 dark:text-red-200">A permissão foi bloqueada pelo navegador. Permita notificações nas configurações do site.</p>}
      {status === "unsupported" && <p className="mt-4 rounded-xl bg-slate-100 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">Este navegador não oferece suporte a alertas push.</p>}
      {status === "error" && <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700 dark:bg-red-900/20 dark:text-red-200">Não foi possível atualizar os alertas. Tente novamente.</p>}
      <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
        <div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Categorias</h3><p className="text-xs text-slate-500">Escolha o que merece interromper seu dia.</p></div>{saved && <span className="flex items-center gap-1 text-xs font-medium text-emerald-600"><Check className="h-3.5 w-3.5" />Salvo</span>}</div>
        {[["push_on_lead", "Novos leads", "Quando alguém preencher um formulário", UsersIcon], ["push_on_support", "Suporte", "Respostas e atualizações da equipe", MonitorSmartphone], ["push_on_system", "Sistema", "Segurança e mudanças importantes", Smartphone]].map(([key, label, description, Icon]) => (
          <label key={key as string} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800"><Icon className="h-4 w-4" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-700 dark:text-slate-200">{label as string}</span><span className="block truncate text-xs text-slate-500">{description as string}</span></span><input className="h-4 w-4 accent-purple-600" type="checkbox" checked={preferences[key as keyof Preferences]} onChange={(e) => savePreferences({ ...preferences, [key as string]: e.target.checked })} /></label>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-slate-400"><MonitorSmartphone className="h-3.5 w-3.5" />{busy ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Atualizando...</> : `${devices} ${devices === 1 ? "aparelho ativo" : "aparelhos ativos"}`}</p>
    </section>
  )
}

function UsersIcon(props: { className?: string }) { return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={props.className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg> }