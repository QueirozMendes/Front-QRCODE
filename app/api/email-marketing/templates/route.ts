import { NextResponse } from "next/server"

export const EMAIL_TEMPLATES = [
  {
    id: "promo",
    name: "Promoção",
    description: "Template para ofertas e descontos",
    thumbnail: "🛍️",
    blocks: [
      {
        id: "b1",
        type: "header",
        data: {
          logo: "",
          title: "QR Flow",
          bgColor: "#7c3aed",
          textColor: "#ffffff",
        },
      },
      {
        id: "b2",
        type: "hero",
        data: {
          title: "Oferta Especial para Você!",
          subtitle: "Aproveite até {{desconto}}% de desconto em toda a loja",
          bgColor: "#faf5ff",
          titleColor: "#4c1d95",
          subtitleColor: "#6d28d9",
        },
      },
      {
        id: "b3",
        type: "text",
        data: {
          content: "Olá, {{nome}}! Temos uma oferta exclusiva preparada para você. Não perca essa oportunidade incrível.",
          align: "center",
          color: "#334155",
        },
      },
      {
        id: "b4",
        type: "button",
        data: {
          text: "Aproveitar Oferta",
          url: "https://qrflow.com.br",
          bgColor: "#7c3aed",
          textColor: "#ffffff",
          align: "center",
        },
      },
      {
        id: "b5",
        type: "divider",
        data: { color: "#e2e8f0" },
      },
      {
        id: "b6",
        type: "footer",
        data: {
          text: "© 2026 QR Flow · qrflow.com.br",
          color: "#94a3b8",
          bgColor: "#f8fafc",
        },
      },
    ],
  },
  {
    id: "newsletter",
    name: "Newsletter",
    description: "Template para informativos e novidades",
    thumbnail: "📰",
    blocks: [
      {
        id: "b1",
        type: "header",
        data: {
          logo: "",
          title: "QR Flow",
          bgColor: "#1e293b",
          textColor: "#ffffff",
        },
      },
      {
        id: "b2",
        type: "text",
        data: {
          content: "Olá, {{nome}}! Confira as novidades desta semana:",
          align: "left",
          color: "#1e293b",
          fontSize: "18px",
          fontWeight: "600",
        },
      },
      {
        id: "b3",
        type: "text",
        data: {
          content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
          align: "left",
          color: "#475569",
        },
      },
      {
        id: "b4",
        type: "button",
        data: {
          text: "Ler Mais",
          url: "https://qrflow.com.br",
          bgColor: "#0f172a",
          textColor: "#ffffff",
          align: "left",
        },
      },
      {
        id: "b5",
        type: "divider",
        data: { color: "#e2e8f0" },
      },
      {
        id: "b6",
        type: "footer",
        data: {
          text: "© 2026 QR Flow · qrflow.com.br",
          color: "#94a3b8",
          bgColor: "#f8fafc",
        },
      },
    ],
  },
  {
    id: "boas_vindas",
    name: "Boas-vindas",
    description: "Template para receber novos clientes",
    thumbnail: "👋",
    blocks: [
      {
        id: "b1",
        type: "header",
        data: {
          logo: "",
          title: "QR Flow",
          bgColor: "#059669",
          textColor: "#ffffff",
        },
      },
      {
        id: "b2",
        type: "hero",
        data: {
          title: "Bem-vindo, {{nome}}!",
          subtitle: "Ficamos felizes em tê-lo conosco.",
          bgColor: "#f0fdf4",
          titleColor: "#065f46",
          subtitleColor: "#047857",
        },
      },
      {
        id: "b3",
        type: "text",
        data: {
          content: "Sua conta foi criada com sucesso. Agora você tem acesso a todos os recursos da plataforma.",
          align: "center",
          color: "#334155",
        },
      },
      {
        id: "b4",
        type: "button",
        data: {
          text: "Acessar Minha Conta",
          url: "https://qrflow.com.br/login",
          bgColor: "#059669",
          textColor: "#ffffff",
          align: "center",
        },
      },
      {
        id: "b5",
        type: "footer",
        data: {
          text: "© 2026 QR Flow · qrflow.com.br",
          color: "#94a3b8",
          bgColor: "#f8fafc",
        },
      },
    ],
  },
  {
    id: "lembrete",
    name: "Lembrete",
    description: "Template para lembretes e follow-up",
    thumbnail: "🔔",
    blocks: [
      {
        id: "b1",
        type: "header",
        data: {
          logo: "",
          title: "QR Flow",
          bgColor: "#d97706",
          textColor: "#ffffff",
        },
      },
      {
        id: "b2",
        type: "text",
        data: {
          content: "Olá, {{nome}}! Não se esqueça:",
          align: "left",
          color: "#92400e",
          fontSize: "20px",
          fontWeight: "700",
        },
      },
      {
        id: "b3",
        type: "text",
        data: {
          content: "Você tem uma pendência importante que precisa da sua atenção. Clique no botão abaixo para resolver agora.",
          align: "left",
          color: "#475569",
        },
      },
      {
        id: "b4",
        type: "button",
        data: {
          text: "Resolver Agora",
          url: "https://qrflow.com.br",
          bgColor: "#d97706",
          textColor: "#ffffff",
          align: "center",
        },
      },
      {
        id: "b5",
        type: "footer",
        data: {
          text: "© 2026 QR Flow · qrflow.com.br",
          color: "#94a3b8",
          bgColor: "#f8fafc",
        },
      },
    ],
  },
  {
    id: "em_branco",
    name: "Em Branco",
    description: "Comece do zero com seu próprio design",
    thumbnail: "✏️",
    blocks: [
      {
        id: "b1",
        type: "header",
        data: {
          logo: "",
          title: "Seu Logo Aqui",
          bgColor: "#7c3aed",
          textColor: "#ffffff",
        },
      },
      {
        id: "b2",
        type: "text",
        data: {
          content: "Escreva sua mensagem aqui. Use {{nome}} para personalizar com o nome do destinatário.",
          align: "left",
          color: "#334155",
        },
      },
      {
        id: "b3",
        type: "button",
        data: {
          text: "Clique Aqui",
          url: "https://qrflow.com.br",
          bgColor: "#7c3aed",
          textColor: "#ffffff",
          align: "center",
        },
      },
      {
        id: "b4",
        type: "footer",
        data: {
          text: "© 2026 QR Flow · qrflow.com.br",
          color: "#94a3b8",
          bgColor: "#f8fafc",
        },
      },
    ],
  },
]

export async function GET() {
  return NextResponse.json({ templates: EMAIL_TEMPLATES })
}
