// Geração de documentos em PDF (fatura/recibo e contrato) — lado servidor, via jsPDF
import { jsPDF } from "jspdf"
import { COMPANY } from "@/lib/company"

export interface DocumentData {
  docNumber: string
  clientName: string
  clientEmail: string
  clientCpf?: string | null
  clientPhone?: string | null
  planName: string
  billingCycle: "monthly" | "yearly"
  price: number
  startDate: string // dd/mm/aaaa
  endDate: string // dd/mm/aaaa
  issueDate: string // dd/mm/aaaa
}

function formatBRL(v: number): string {
  return `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const PURPLE: [number, number, number] = [124, 58, 237]
const DARK: [number, number, number] = [30, 41, 59]
const GRAY: [number, number, number] = [100, 116, 139]

function header(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(30, 27, 75)
  doc.rect(0, 0, 210, 34, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(18)
  doc.text("QR Flow", 14, 15)
  doc.setFontSize(13)
  doc.text(title, 14, 26)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(200, 200, 220)
  doc.text(subtitle, 196, 15, { align: "right" })
  doc.text(`${COMPANY.name} — CNPJ ${COMPANY.cnpj}`, 196, 21, { align: "right" })
  doc.text(`${COMPANY.address} • ${COMPANY.email}`, 196, 27, { align: "right" })
}

function infoRow(doc: jsPDF, y: number, label: string, value: string): number {
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(...GRAY)
  doc.text(label, 18, y)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...DARK)
  doc.text(value, 70, y)
  return y + 7
}

export function generateReciboPdf(d: DocumentData): Buffer {
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  const cycleLabel = d.billingCycle === "monthly" ? "Mensal" : "Anual"

  header(doc, "Fatura / Recibo de Pagamento", `Documento nº ${d.docNumber}`)

  let y = 48
  doc.setFont("helvetica", "bold")
  doc.setFontSize(11)
  doc.setTextColor(...PURPLE)
  doc.text("DADOS DO CLIENTE", 14, y)
  doc.setDrawColor(226, 232, 240)
  doc.line(14, y + 2, 196, y + 2)
  y += 10
  y = infoRow(doc, y, "Nome:", d.clientName)
  y = infoRow(doc, y, "Email:", d.clientEmail)
  if (d.clientCpf) y = infoRow(doc, y, "CPF:", d.clientCpf)
  if (d.clientPhone) y = infoRow(doc, y, "Telefone:", d.clientPhone)

  y += 6
  doc.setFont("helvetica", "bold")
  doc.setFontSize(11)
  doc.setTextColor(...PURPLE)
  doc.text("DETALHES DO SERVIÇO", 14, y)
  doc.line(14, y + 2, 196, y + 2)
  y += 10

  // Tabela simples
  doc.setFillColor(248, 250, 252)
  doc.rect(14, y - 5, 182, 10, "F")
  doc.setFontSize(9)
  doc.setTextColor(...GRAY)
  doc.setFont("helvetica", "bold")
  doc.text("DESCRIÇÃO", 18, y + 1)
  doc.text("PERÍODO", 120, y + 1)
  doc.text("VALOR", 192, y + 1, { align: "right" })
  y += 12
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(...DARK)
  doc.text(`Assinatura QR Flow — Plano ${d.planName} (${cycleLabel})`, 18, y)
  doc.text(`${d.startDate} a ${d.endDate}`, 120, y)
  doc.setFont("helvetica", "bold")
  doc.text(formatBRL(d.price), 192, y, { align: "right" })
  y += 6
  doc.setDrawColor(226, 232, 240)
  doc.line(14, y, 196, y)
  y += 10

  doc.setFillColor(124, 58, 237)
  doc.roundedRect(120, y - 6, 76, 14, 2, 2, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(11)
  doc.text("TOTAL", 126, y + 2.5)
  doc.text(formatBRL(d.price), 192, y + 2.5, { align: "right" })

  y += 24
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(...DARK)
  doc.text(
    `Recebemos de ${d.clientName} a importância de ${formatBRL(d.price)}, referente à assinatura do`,
    14,
    y
  )
  y += 6
  doc.text(`plano ${d.planName} (${cycleLabel.toLowerCase()}) da plataforma QR Flow, com vigência de ${d.startDate} a ${d.endDate}.`, 14, y)
  y += 14
  doc.setTextColor(...GRAY)
  doc.setFontSize(9)
  doc.text(`Emitido em ${d.issueDate} por ${COMPANY.name} — CNPJ ${COMPANY.cnpj}.`, 14, y)
  y += 5
  doc.text("Este documento é um recibo/fatura de prestação de serviços e não substitui a nota fiscal eletrônica.", 14, y)

  // Assinatura
  y += 28
  doc.setDrawColor(148, 163, 184)
  doc.line(60, y, 150, y)
  doc.setFontSize(9)
  doc.setTextColor(...DARK)
  doc.text(COMPANY.name, 105, y + 5, { align: "center" })
  doc.setTextColor(...GRAY)
  doc.text(`CNPJ ${COMPANY.cnpj}`, 105, y + 10, { align: "center" })

  footer(doc)
  return Buffer.from(doc.output("arraybuffer"))
}

function footer(doc: jsPDF) {
  doc.setFontSize(8)
  doc.setTextColor(...GRAY)
  doc.text(`${COMPANY.site} • ${COMPANY.email}`, 105, 290, { align: "center" })
}

const CONTRACT_CLAUSES: Array<[string, string]> = [
  [
    "1. OBJETO",
    "O presente contrato tem por objeto a licença de uso, na modalidade de assinatura (SaaS), da plataforma QR Flow, que disponibiliza QR Codes dinâmicos, disparos de WhatsApp, e-mail marketing, CRM de leads e automações, conforme os limites e funcionalidades do plano contratado.",
  ],
  [
    "2. VIGÊNCIA E RENOVAÇÃO",
    "A assinatura tem início na data indicada neste contrato e é renovada automaticamente ao final de cada ciclo (mensal ou anual), salvo cancelamento pelo CONTRATANTE antes da data de renovação.",
  ],
  [
    "3. PREÇO E PAGAMENTO",
    "O CONTRATANTE pagará o valor do plano contratado, conforme indicado neste contrato, por meio das formas de pagamento disponibilizadas na plataforma (cartão de crédito, Pix ou boleto). A falta de pagamento poderá acarretar a suspensão do acesso.",
  ],
  [
    "4. CANCELAMENTO",
    "O CONTRATANTE pode cancelar a assinatura a qualquer momento pelo painel da plataforma ou pelos canais de atendimento. O cancelamento interrompe as cobranças futuras, permanecendo o acesso ativo até o fim do período já pago.",
  ],
  [
    "5. USO ADEQUADO",
    "É vedado o uso da plataforma para envio de mensagens não solicitadas (spam), conteúdo ilícito ou em desacordo com as políticas das plataformas integradas (WhatsApp, provedores de e-mail). O descumprimento poderá resultar em suspensão ou encerramento da conta.",
  ],
  [
    "6. DADOS E PRIVACIDADE",
    "A CONTRATADA tratará os dados pessoais conforme sua Política de Privacidade e a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018). Os dados de leads e contatos importados pelo CONTRATANTE permanecem sob sua responsabilidade.",
  ],
  [
    "7. DISPONIBILIDADE E SUPORTE",
    "A CONTRATADA empregará seus melhores esforços para manter a plataforma disponível, oferecendo suporte pelos canais oficiais. Manutenções programadas ou eventos de força maior poderão gerar indisponibilidades temporárias.",
  ],
  [
    "8. FORO",
    "Fica eleito o foro da comarca de Barueri/SP para dirimir quaisquer controvérsias oriundas deste contrato.",
  ],
]

export function generateContratoPdf(d: DocumentData): Buffer {
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  const cycleLabel = d.billingCycle === "monthly" ? "Mensal (recorrente)" : "Anual"

  header(doc, "Contrato de Prestação de Serviços", `Contrato nº ${d.docNumber}`)

  let y = 46
  doc.setFontSize(10)
  doc.setTextColor(...DARK)
  doc.setFont("helvetica", "normal")
  const intro = doc.splitTextToSize(
    `Pelo presente instrumento, ${COMPANY.name}, inscrita no CNPJ sob nº ${COMPANY.cnpj}, com sede em ${COMPANY.address} ("CONTRATADA"), e ${d.clientName}${d.clientCpf ? `, CPF nº ${d.clientCpf}` : ""}, e-mail ${d.clientEmail} ("CONTRATANTE"), celebram este contrato de assinatura da plataforma QR Flow, mediante as cláusulas a seguir.`,
    182
  )
  doc.text(intro, 14, y)
  y += intro.length * 5 + 6

  // Quadro de dados da assinatura
  doc.setFillColor(248, 250, 252)
  doc.roundedRect(14, y - 4, 182, 36, 2, 2, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(10)
  doc.setTextColor(...PURPLE)
  doc.text("DADOS DA ASSINATURA", 18, y + 2)
  let yy = y + 9
  yy = infoRow(doc, yy, "Plano:", d.planName)
  yy = infoRow(doc, yy, "Modalidade:", cycleLabel)
  infoRow(doc, yy, "Valor:", `${formatBRL(d.price)} ${d.billingCycle === "monthly" ? "/mês" : "/ano"}`)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(...GRAY)
  doc.text(`Vigência: ${d.startDate} a ${d.endDate}`, 120, y + 16)
  y += 40

  for (const [title, body] of CONTRACT_CLAUSES) {
    const lines = doc.splitTextToSize(body, 182)
    const needed = 6 + lines.length * 4.5 + 4
    if (y + needed > 275) {
      footer(doc)
      doc.addPage()
      y = 20
    }
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    doc.setTextColor(...DARK)
    doc.text(title, 14, y)
    y += 5.5
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9.5)
    doc.setTextColor(60, 72, 88)
    doc.text(lines, 14, y)
    y += lines.length * 4.5 + 5
  }

  if (y + 40 > 280) {
    footer(doc)
    doc.addPage()
    y = 30
  }
  y += 8
  doc.setFontSize(9.5)
  doc.setTextColor(...GRAY)
  doc.text(`Barueri/SP, ${d.issueDate}.`, 14, y)
  y += 18
  doc.setDrawColor(148, 163, 184)
  doc.line(20, y, 95, y)
  doc.line(115, y, 190, y)
  doc.setTextColor(...DARK)
  doc.text(COMPANY.name, 57.5, y + 5, { align: "center" })
  doc.text(d.clientName, 152.5, y + 5, { align: "center" })
  doc.setTextColor(...GRAY)
  doc.text("CONTRATADA", 57.5, y + 10, { align: "center" })
  doc.text("CONTRATANTE", 152.5, y + 10, { align: "center" })

  footer(doc)
  return Buffer.from(doc.output("arraybuffer"))
}
