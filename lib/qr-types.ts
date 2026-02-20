export interface QRTypeField {
  name: string
  label: string
  type: "text" | "email" | "tel" | "url" | "textarea" | "number" | "select"
  placeholder: string
  required?: boolean
  options?: { value: string; label: string }[]
}

export interface QRType {
  id: string
  name: string
  icon: string
  description: string
  category: "link" | "contato" | "conectividade" | "pagamento" | "localizacao"
  fields: QRTypeField[]
  encode: (data: Record<string, string>) => string
}

export const QR_TYPES: QRType[] = [
  {
    id: "url",
    name: "URL / Link",
    icon: "Link2",
    description: "Redireciona para qualquer página da web",
    category: "link",
    fields: [
      { name: "url", label: "URL de Destino", type: "url", placeholder: "https://seusite.com.br", required: true },
    ],
    encode: (data) => data.url || "",
  },
  {
    id: "vcard",
    name: "Cartão de Visita (vCard)",
    icon: "ContactRound",
    description: "Compartilhe seus dados de contato profissional",
    category: "contato",
    fields: [
      { name: "firstName", label: "Nome", type: "text", placeholder: "João", required: true },
      { name: "lastName", label: "Sobrenome", type: "text", placeholder: "Silva", required: true },
      { name: "organization", label: "Empresa", type: "text", placeholder: "Empresa LTDA" },
      { name: "title", label: "Cargo", type: "text", placeholder: "Diretor Comercial" },
      { name: "phone", label: "Telefone", type: "tel", placeholder: "+55 11 99999-9999" },
      { name: "email", label: "Email", type: "email", placeholder: "joao@empresa.com" },
      { name: "website", label: "Site", type: "url", placeholder: "https://empresa.com.br" },
      { name: "address", label: "Endereço", type: "text", placeholder: "Av. Paulista, 1000 - São Paulo" },
    ],
    encode: (data) => {
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${data.lastName || ""};${data.firstName || ""};;;`,
        `FN:${data.firstName || ""} ${data.lastName || ""}`,
      ]
      if (data.organization) lines.push(`ORG:${data.organization}`)
      if (data.title) lines.push(`TITLE:${data.title}`)
      if (data.phone) lines.push(`TEL;TYPE=CELL:${data.phone}`)
      if (data.email) lines.push(`EMAIL:${data.email}`)
      if (data.website) lines.push(`URL:${data.website}`)
      if (data.address) lines.push(`ADR;TYPE=WORK:;;${data.address};;;;`)
      lines.push("END:VCARD")
      return lines.join("\n")
    },
  },
  {
    id: "wifi",
    name: "WiFi",
    icon: "Wifi",
    description: "Conecte-se automaticamente a uma rede WiFi",
    category: "conectividade",
    fields: [
      { name: "ssid", label: "Nome da Rede (SSID)", type: "text", placeholder: "MinhaRede", required: true },
      { name: "password", label: "Senha", type: "text", placeholder: "senha123" },
      {
        name: "encryption",
        label: "Tipo de Segurança",
        type: "select",
        placeholder: "",
        options: [
          { value: "WPA", label: "WPA/WPA2" },
          { value: "WEP", label: "WEP" },
          { value: "nopass", label: "Sem senha" },
        ],
      },
      { name: "hidden", label: "Rede oculta?", type: "select", placeholder: "", options: [{ value: "false", label: "Não" }, { value: "true", label: "Sim" }] },
    ],
    encode: (data) => {
      const enc = data.encryption || "WPA"
      const hidden = data.hidden === "true" ? "H:true" : ""
      return `WIFI:T:${enc};S:${data.ssid || ""};P:${data.password || ""};${hidden};`
    },
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    icon: "MessageCircle",
    description: "Abra uma conversa no WhatsApp com mensagem pré-definida",
    category: "contato",
    fields: [
      { name: "phone", label: "Número com DDD (ex: 5511999999999)", type: "tel", placeholder: "5511999999999", required: true },
      { name: "message", label: "Mensagem pré-definida", type: "textarea", placeholder: "Olá! Vim pelo QR Code e gostaria de saber mais..." },
    ],
    encode: (data) => {
      const phone = (data.phone || "").replace(/\D/g, "")
      const msg = data.message ? `?text=${encodeURIComponent(data.message)}` : ""
      return `https://wa.me/${phone}${msg}`
    },
  },
  {
    id: "email",
    name: "Email",
    icon: "Mail",
    description: "Abra o app de email com destinatário e assunto preenchidos",
    category: "contato",
    fields: [
      { name: "to", label: "Email de destino", type: "email", placeholder: "contato@empresa.com", required: true },
      { name: "subject", label: "Assunto", type: "text", placeholder: "Contato pelo QR Code" },
      { name: "body", label: "Mensagem", type: "textarea", placeholder: "Olá, gostaria de mais informações..." },
    ],
    encode: (data) => {
      const params = []
      if (data.subject) params.push(`subject=${encodeURIComponent(data.subject)}`)
      if (data.body) params.push(`body=${encodeURIComponent(data.body)}`)
      const query = params.length > 0 ? `?${params.join("&")}` : ""
      return `mailto:${data.to || ""}${query}`
    },
  },
  {
    id: "sms",
    name: "SMS",
    icon: "MessageSquare",
    description: "Envie uma mensagem SMS pré-definida",
    category: "contato",
    fields: [
      { name: "phone", label: "Número com DDD", type: "tel", placeholder: "+5511999999999", required: true },
      { name: "message", label: "Mensagem", type: "textarea", placeholder: "Olá! Vim pelo QR Code." },
    ],
    encode: (data) => {
      const phone = (data.phone || "").replace(/\D/g, "")
      const msg = data.message ? `:${data.message}` : ""
      return `smsto:${phone}${msg}`
    },
  },
  {
    id: "pix",
    name: "Pix",
    icon: "QrCode",
    description: "Gere um QR Code Pix para receber pagamentos",
    category: "pagamento",
    fields: [
      {
        name: "keyType",
        label: "Tipo de Chave",
        type: "select",
        placeholder: "",
        required: true,
        options: [
          { value: "cpf", label: "CPF" },
          { value: "cnpj", label: "CNPJ" },
          { value: "phone", label: "Telefone" },
          { value: "email", label: "Email" },
          { value: "random", label: "Chave Aleatória" },
        ],
      },
      { name: "key", label: "Chave Pix", type: "text", placeholder: "Sua chave Pix", required: true },
      { name: "name", label: "Nome do Recebedor", type: "text", placeholder: "João da Silva", required: true },
      { name: "city", label: "Cidade", type: "text", placeholder: "São Paulo", required: true },
      { name: "amount", label: "Valor (opcional)", type: "number", placeholder: "0.00" },
      { name: "description", label: "Descrição (opcional)", type: "text", placeholder: "Pagamento via QR Code" },
    ],
    encode: (data) => {
      const pixKey = data.key || ""
      const name = (data.name || "").substring(0, 25).toUpperCase()
      const city = (data.city || "").substring(0, 15).toUpperCase()

      const formatField = (id: string, value: string) => {
        const len = value.length.toString().padStart(2, "0")
        return `${id}${len}${value}`
      }

      const merchantAccountInfo = formatField("00", "br.gov.bcb.pix") + formatField("01", pixKey)

      let payload = ""
      payload += formatField("00", "01")
      payload += formatField("26", merchantAccountInfo)
      payload += formatField("52", "0000")
      payload += formatField("53", "986")

      if (data.amount && parseFloat(data.amount) > 0) {
        payload += formatField("54", parseFloat(data.amount).toFixed(2))
      }

      payload += formatField("58", "BR")
      payload += formatField("59", name)
      payload += formatField("60", city)

      if (data.description) {
        const additionalData = formatField("05", data.description.substring(0, 25))
        payload += formatField("62", additionalData)
      }

      payload += "6304"

      const crc = crc16ccitt(payload)
      payload += crc

      return payload
    },
  },
  {
    id: "location",
    name: "Localização",
    icon: "MapPin",
    description: "Abra o mapa com uma localização específica",
    category: "localizacao",
    fields: [
      { name: "latitude", label: "Latitude", type: "text", placeholder: "-23.5505", required: true },
      { name: "longitude", label: "Longitude", type: "text", placeholder: "-46.6333", required: true },
      { name: "label", label: "Nome do local", type: "text", placeholder: "Escritório Principal" },
    ],
    encode: (data) => {
      const lat = data.latitude || "0"
      const lng = data.longitude || "0"
      const label = data.label ? `(${data.label})` : ""
      return `geo:${lat},${lng}?q=${lat},${lng}${label ? `(${encodeURIComponent(data.label || "")})` : ""}`
    },
  },
]

function crc16ccitt(str: string): string {
  let crc = 0xffff
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021
      } else {
        crc = crc << 1
      }
    }
    crc &= 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, "0")
}

export const QR_CATEGORIES = [
  { id: "link", name: "Links", icon: "Link2" },
  { id: "contato", name: "Contato", icon: "ContactRound" },
  { id: "conectividade", name: "Conectividade", icon: "Wifi" },
  { id: "pagamento", name: "Pagamento", icon: "QrCode" },
  { id: "localizacao", name: "Localização", icon: "MapPin" },
]

export function getQRType(id: string): QRType | undefined {
  return QR_TYPES.find((t) => t.id === id)
}

export function isDynamicType(typeId: string): boolean {
  return typeId === "url"
}
