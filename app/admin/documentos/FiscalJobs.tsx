"use client"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

type Job = { payment_id: string; state: string; invoice_number: string | null;
  invoice_status: string | null; last_error: string | null; email_sent_at: string | null }
const labels: Record<string, string> = { pending: "Aguardando emissão", creating: "Conferindo emissão",
  awaiting: "Aguardando autorização", email_pending: "Envio pendente", sent: "Email enviado", needs_review: "Revisão necessária" }
export default function FiscalJobs() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const headers = () => {
    const token = sessionStorage.getItem("qrflow_token")
    return { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  }
  const load = async () => {
    setBusy(true)
    try {
      const response = await fetch("/api/admin/fiscal", { headers: headers(), cache: "no-store" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Erro ao consultar notas")
      setEnabled(data.enabled); setJobs(data.jobs); setMessage("")
    } catch (error) {
      setEnabled(null); setJobs([])
      setMessage(error instanceof Error ? error.message : "Erro ao consultar notas")
    }
    finally { setBusy(false) }
  }
  useEffect(() => { void load() }, [])
  const retry = async (paymentId: string) => {
    setBusy(true)
    try {
      const response = await fetch("/api/admin/fiscal", { method: "POST", headers: headers(),
        body: JSON.stringify({ paymentId }) })
      const data = await response.json()
      if (!response.ok || !data.queued) throw new Error(data.error || "Reenvio indisponível neste estado")
      await load(); setMessage("Reenvio agendado. A mesma NFS-e será conferida e enviada pelo processamento automático.")
    } catch (error) { setMessage(error instanceof Error ? error.message : "Erro ao agendar reenvio") }
    finally { setBusy(false) }
  }
  return <section className="mb-6 rounded-lg border bg-card text-card-foreground p-4" aria-label="Notas fiscais Asaas" aria-busy={busy}>
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-semibold">Notas fiscais Asaas</h2>
      <Button variant="outline" disabled={busy} onClick={load}>Atualizar notas</Button>
    </div>
    {enabled === null && busy && <p className="mt-2 text-sm text-muted-foreground">Consultando notas fiscais…</p>}
    {enabled === false && <p className="mt-2 text-sm text-muted-foreground">Automação fiscal ainda não habilitada. Nenhuma NFS-e será emitida automaticamente.</p>}
    {message && <p role="status" className="mt-2 text-sm">{message}</p>}
    {enabled && jobs.length === 0 && <p className="mt-2 text-sm">Nenhuma nota registrada.</p>}
    {jobs.length > 0 && <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm">
      <thead><tr><th>Pagamento</th><th>NFS-e</th><th>Situação</th><th>Último envio aceito pelo e-mail</th><th>Ação</th></tr></thead>
      <tbody>{jobs.map(job => <tr key={job.payment_id} className="border-t">
        <td className="py-3">{job.payment_id}</td><td>{job.invoice_number || "Aguardando"}</td>
        <td>{labels[job.state] || job.state}{job.last_error && <span className="block text-xs text-slate-600">{job.last_error}</span>}</td>
        <td>{job.email_sent_at ? new Date(job.email_sent_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "Sem envio confirmado"}</td>
        <td>{job.invoice_status === "AUTHORIZED" && ["sent", "email_pending"].includes(job.state) &&
          <Button variant="outline" disabled={busy} onClick={() => retry(job.payment_id)}>Reenviar NFS-e</Button>}</td>
      </tr>)}</tbody>
    </table></div>}
    <p className="mt-3 text-xs text-muted-foreground">Fatura/recibo não substitui NFS-e. O envio aceito pelo servidor de e-mail não confirma a entrega na caixa do cliente.</p>
  </section>
}
