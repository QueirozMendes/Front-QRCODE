"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Plug, Copy, Check, ExternalLink, HelpCircle, X,
  ArrowRight, Code, Globe, Shield, Zap, BookOpen,
  ChevronDown, ChevronUp, Search
} from "lucide-react"
import { swalToast } from "@/lib/swal"

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || (typeof window !== "undefined" ? window.location.origin : "https://qrflow.com.br")

interface Integration {
  id: string
  name: string
  description: string
  logo: string
  category: "crm" | "marketing" | "automation" | "ecommerce" | "custom"
  status: "available" | "coming_soon" | "beta"
  color: string
  docsUrl: string
  steps: { title: string; description: string }[]
  webhookSupport: boolean
}

const integrations: Integration[] = [
  {
    id: "hubspot",
    name: "HubSpot",
    description: "Envie leads automaticamente para o HubSpot CRM. Crie contatos, empresas e negocios a partir dos seus formularios QR Flow.",
    logo: "🟠",
    category: "crm",
    status: "available",
    color: "#FF7A59",
    docsUrl: "https://developers.hubspot.com/docs/api/crm/contacts",
    webhookSupport: true,
    steps: [
      { title: "Obtenha sua chave de API", description: "No HubSpot, va em Configuracoes > Integracoes > API privada e crie um token de acesso." },
      { title: "Configure o webhook", description: "Use a URL de webhook do QR Flow no seu formulario para enviar dados automaticamente." },
      { title: "Mapeie os campos", description: "Configure a correspondencia entre os campos do formulario QR Flow e as propriedades do HubSpot." },
      { title: "Teste a integracao", description: "Envie um lead de teste e verifique se o contato foi criado no HubSpot." },
    ],
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Integre com o maior CRM do mundo. Crie leads, contatos e oportunidades diretamente no Salesforce a partir dos seus QR codes.",
    logo: "☁️",
    category: "crm",
    status: "available",
    color: "#00A1E0",
    docsUrl: "https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/",
    webhookSupport: true,
    steps: [
      { title: "Crie um Connected App", description: "No Salesforce Setup, va em App Manager e crie um novo Connected App com OAuth habilitado." },
      { title: "Configure as credenciais", description: "Anote o Consumer Key e Consumer Secret do seu Connected App." },
      { title: "Configure o webhook no QR Flow", description: "Use a API do QR Flow para enviar leads capturados para o endpoint do Salesforce." },
      { title: "Mapeie os campos", description: "Associe os campos do formulario com os campos de Lead ou Contact no Salesforce." },
    ],
  },
  {
    id: "pipedrive",
    name: "Pipedrive",
    description: "Conecte com o Pipedrive para criar pessoas, organizacoes e negocios automaticamente quando capturar novos leads.",
    logo: "🟢",
    category: "crm",
    status: "available",
    color: "#017737",
    docsUrl: "https://developers.pipedrive.com/docs/api/v1",
    webhookSupport: true,
    steps: [
      { title: "Obtenha o token API", description: "No Pipedrive, va em Configuracoes > Ferramentas pessoais > Token de API pessoal." },
      { title: "Crie um webhook de saida", description: "Use a API REST do QR Flow para enviar leads ao Pipedrive via requisicoes HTTP." },
      { title: "Configure os campos", description: "Mapeie os campos do formulario QR Flow para campos de Pessoa/Organizacao no Pipedrive." },
      { title: "Ative o fluxo", description: "Ative a integracao e teste com um lead de exemplo." },
    ],
  },
  {
    id: "rdstation",
    name: "RD Station",
    description: "Envie leads para o RD Station Marketing e CRM. Ideal para empresas brasileiras que usam a plataforma de automacao de marketing.",
    logo: "🔵",
    category: "marketing",
    status: "available",
    color: "#2962FF",
    docsUrl: "https://developers.rdstation.com/",
    webhookSupport: true,
    steps: [
      { title: "Crie um app no RD Station", description: "Acesse a area de desenvolvedores do RD Station e crie um novo aplicativo para obter as credenciais." },
      { title: "Obtenha o token de acesso", description: "Use o fluxo OAuth para obter um token de acesso valido." },
      { title: "Configure o envio de conversoes", description: "Use a API de conversoes do RD Station para enviar leads capturados pelo QR Flow." },
      { title: "Defina o identificador", description: "Configure o identificador da conversao para rastrear a origem dos leads." },
    ],
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    description: "Adicione leads capturados diretamente nas suas listas do Mailchimp para campanhas de email marketing automatizadas.",
    logo: "🐵",
    category: "marketing",
    status: "available",
    color: "#FFE01B",
    docsUrl: "https://mailchimp.com/developer/marketing/api/",
    webhookSupport: true,
    steps: [
      { title: "Gere uma API Key", description: "No Mailchimp, va em Account > Extras > API Keys e gere uma nova chave." },
      { title: "Identifique sua lista", description: "Copie o ID da audiencia/lista onde deseja adicionar os contatos." },
      { title: "Configure o webhook", description: "Use a API do QR Flow para enviar novos leads para a API do Mailchimp automaticamente." },
      { title: "Teste o fluxo", description: "Capture um lead e verifique se aparece na lista do Mailchimp." },
    ],
  },
  {
    id: "activecampaign",
    name: "ActiveCampaign",
    description: "Crie contatos e dispare automacoes no ActiveCampaign quando novos leads forem capturados via QR code.",
    logo: "💙",
    category: "marketing",
    status: "available",
    color: "#356AE6",
    docsUrl: "https://developers.activecampaign.com/reference",
    webhookSupport: true,
    steps: [
      { title: "Obtenha as credenciais", description: "No ActiveCampaign, va em Configuracoes > Desenvolvedor para encontrar a URL e chave da API." },
      { title: "Configure o envio", description: "Use a API do QR Flow para encaminhar leads ao ActiveCampaign via API REST." },
      { title: "Associe a uma lista e automacao", description: "Defina para qual lista o contato sera adicionado e qual automacao sera disparada." },
      { title: "Valide o fluxo", description: "Teste capturando um lead e verifique a automacao no ActiveCampaign." },
    ],
  },
  {
    id: "zapier",
    name: "Zapier",
    description: "Conecte o QR Flow a mais de 5.000 aplicativos atraves do Zapier. Crie fluxos automatizados sem precisar programar.",
    logo: "⚡",
    category: "automation",
    status: "available",
    color: "#FF4F00",
    docsUrl: "https://zapier.com/developer",
    webhookSupport: true,
    steps: [
      { title: "Crie um Zap", description: "No Zapier, crie um novo Zap e selecione 'Webhooks by Zapier' como trigger." },
      { title: "Copie a URL do webhook", description: "O Zapier fornecera uma URL de webhook unica. Copie esta URL." },
      { title: "Configure no QR Flow", description: "Use a URL do webhook como destino para os leads capturados via API do QR Flow." },
      { title: "Conecte o destino", description: "Adicione uma acao no Zapier para enviar os dados ao CRM, planilha ou ferramenta desejada." },
    ],
  },
  {
    id: "make",
    name: "Make (Integromat)",
    description: "Crie cenarios avancados de automacao com o Make. Conecte QR Flow a centenas de ferramentas com logica condicional.",
    logo: "🔮",
    category: "automation",
    status: "available",
    color: "#6D00CC",
    docsUrl: "https://www.make.com/en/integrations",
    webhookSupport: true,
    steps: [
      { title: "Crie um cenario", description: "No Make, crie um novo cenario e adicione o modulo 'Webhooks' como trigger." },
      { title: "Configure o webhook", description: "Selecione 'Custom webhook' e copie a URL gerada pelo Make." },
      { title: "Envie dados do QR Flow", description: "Configure sua API para enviar leads capturados para a URL do webhook do Make." },
      { title: "Adicione modulos de destino", description: "Conecte modulos como Google Sheets, CRM, email, etc. para processar os dados." },
    ],
  },
  {
    id: "n8n",
    name: "n8n",
    description: "Automacao open-source e auto-hospedada. Integre QR Flow com qualquer ferramenta usando fluxos visuais poderosos.",
    logo: "🔄",
    category: "automation",
    status: "available",
    color: "#EA4B71",
    docsUrl: "https://docs.n8n.io/",
    webhookSupport: true,
    steps: [
      { title: "Crie um workflow", description: "No n8n, crie um novo workflow com o no 'Webhook' como trigger." },
      { title: "Copie a URL do webhook", description: "O n8n gerara uma URL de webhook. Copie a URL de producao." },
      { title: "Integre com a API do QR Flow", description: "Envie os leads capturados para o webhook do n8n usando a API do QR Flow." },
      { title: "Processe os dados", description: "Adicione nos para enviar ao seu CRM, banco de dados ou notificacao." },
    ],
  },
  {
    id: "google_sheets",
    name: "Google Sheets",
    description: "Envie leads diretamente para uma planilha do Google. Ideal para equipes que preferem visualizar dados em planilhas.",
    logo: "📊",
    category: "automation",
    status: "available",
    color: "#0F9D58",
    docsUrl: "https://developers.google.com/sheets/api",
    webhookSupport: false,
    steps: [
      { title: "Crie uma planilha", description: "Crie uma planilha no Google Sheets com colunas correspondentes aos campos do formulario." },
      { title: "Configure via Zapier/Make", description: "Use o Zapier ou Make como intermediario para enviar dados da API do QR Flow ao Google Sheets." },
      { title: "Mapeie os campos", description: "Associe cada campo do lead a uma coluna na planilha." },
      { title: "Automatize", description: "Cada novo lead capturado sera adicionado automaticamente como nova linha." },
    ],
  },
  {
    id: "webhook",
    name: "Webhook Personalizado",
    description: "Envie leads para qualquer URL via webhook HTTP POST. Maximo de flexibilidade para integracoes customizadas.",
    logo: "🔗",
    category: "custom",
    status: "available",
    color: "#6B7280",
    docsUrl: "",
    webhookSupport: true,
    steps: [
      { title: "Defina a URL de destino", description: "Informe a URL do seu servidor que recebera os dados via POST." },
      { title: "Configure os headers", description: "Adicione headers de autenticacao se necessario (API key, Bearer token, etc.)." },
      { title: "Teste o envio", description: "Envie um lead de teste e verifique se o seu servidor recebeu os dados corretamente." },
      { title: "Monitore", description: "Acompanhe os envios e retentativas no painel do QR Flow." },
    ],
  },
]

const categoryLabels: Record<string, string> = {
  crm: "CRM",
  marketing: "Marketing",
  automation: "Automacao",
  ecommerce: "E-commerce",
  custom: "Personalizado",
}

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  available: { label: "Disponivel", variant: "default" },
  coming_soon: { label: "Em breve", variant: "secondary" },
  beta: { label: "Beta", variant: "outline" },
}

export default function IntegracoesClientPage() {
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeCategory, setActiveCategory] = useState<string>("all")
  const [copiedField, setCopiedField] = useState("")
  const [showApiDocs, setShowApiDocs] = useState(false)

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    swalToast("Copiado!", "success")
    setTimeout(() => setCopiedField(""), 2000)
  }

  const filteredIntegrations = integrations.filter((i) => {
    const matchesSearch = i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = activeCategory === "all" || i.category === activeCategory
    return matchesSearch && matchesCategory
  })

  const categories = ["all", "crm", "marketing", "automation", "custom"]
  const categoryDisplayLabels: Record<string, string> = {
    all: "Todas",
    crm: "CRM",
    marketing: "Marketing",
    automation: "Automacao",
    custom: "Personalizado",
  }

  const webhookUrl = `${APP_URL}/api/leads/external`

  const curlExample = `curl -X POST ${APP_URL}/api/leads/external \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: SUA_API_KEY" \\
  -d '{
    "email": "lead@exemplo.com",
    "name": "Nome do Lead",
    "phone": "(11) 99999-9999",
    "company": "Empresa",
    "message": "Mensagem adicional"
  }'`

  const jsExample = `const response = await fetch("${APP_URL}/api/leads/external", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "SUA_API_KEY"
  },
  body: JSON.stringify({
    email: "lead@exemplo.com",
    name: "Nome do Lead",
    phone: "(11) 99999-9999",
    company: "Empresa",
    message: "Mensagem adicional"
  })
});

const data = await response.json();
console.log(data);`

  const pythonExample = `import requests

response = requests.post(
    "${APP_URL}/api/leads/external",
    headers={
        "Content-Type": "application/json",
        "x-api-key": "SUA_API_KEY"
    },
    json={
        "email": "lead@exemplo.com",
        "name": "Nome do Lead",
        "phone": "(11) 99999-9999",
        "company": "Empresa",
        "message": "Mensagem adicional"
    }
)

print(response.json())`

  const phpExample = `<?php
$ch = curl_init("${APP_URL}/api/leads/external");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Content-Type: application/json",
    "x-api-key: SUA_API_KEY"
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
    "email" => "lead@exemplo.com",
    "name" => "Nome do Lead",
    "phone" => "(11) 99999-9999",
    "company" => "Empresa",
    "message" => "Mensagem adicional"
]));

$response = curl_exec($ch);
curl_close($ch);

echo $response;`

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-slate-900">Integracoes</h1>
        <p className="text-slate-500 mt-1">Conecte seus leads com CRMs, ferramentas de marketing e automacao</p>
      </div>

      <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200 p-5">
        <div className="flex items-start gap-3">
          <HelpCircle className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-purple-900">Como funcionam as integracoes?</h3>
            <p className="text-sm text-purple-700 mt-1">
              O QR Flow oferece uma API completa para enviar leads capturados para qualquer plataforma.
              Voce pode usar integracoes nativas com CRMs populares ou conectar via webhook e ferramentas
              de automacao como Zapier e Make. Cada formulario possui uma chave de API unica para autenticacao segura.
            </p>
          </div>
        </div>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar integracoes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? "bg-purple-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {categoryDisplayLabels[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIntegrations.map((integration) => (
          <Card
            key={integration.id}
            className="p-5 hover:shadow-md transition-all cursor-pointer border-slate-200 hover:border-purple-300 group"
            onClick={() => setSelectedIntegration(integration)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm"
                  style={{ backgroundColor: `${integration.color}15` }}
                >
                  {integration.logo}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-purple-700 transition-colors">
                    {integration.name}
                  </h3>
                  <span className="text-xs text-slate-500">{categoryLabels[integration.category]}</span>
                </div>
              </div>
              <Badge
                variant={statusLabels[integration.status].variant}
                className={
                  integration.status === "available"
                    ? "bg-green-100 text-green-700 border-green-200"
                    : integration.status === "beta"
                    ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                    : "bg-slate-100 text-slate-600"
                }
              >
                {statusLabels[integration.status].label}
              </Badge>
            </div>
            <p className="text-sm text-slate-600 line-clamp-2">{integration.description}</p>
            <div className="mt-4 flex items-center gap-2">
              {integration.webhookSupport && (
                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-md">Webhook</span>
              )}
              <span className="text-xs bg-purple-50 text-purple-600 px-2 py-1 rounded-md">API REST</span>
            </div>
            <div className="mt-3 flex items-center text-sm text-purple-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              Ver detalhes <ArrowRight className="h-4 w-4 ml-1" />
            </div>
          </Card>
        ))}
      </div>

      {filteredIntegrations.length === 0 && (
        <div className="text-center py-12">
          <Plug className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">Nenhuma integracao encontrada para "{searchTerm}"</p>
        </div>
      )}

      <Card className="p-6 border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <Code className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">API REST Completa</h3>
              <p className="text-sm text-slate-500">Documentacao para integracoes customizadas</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowApiDocs(!showApiDocs)}
            className="gap-2"
          >
            {showApiDocs ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {showApiDocs ? "Fechar" : "Ver Documentacao"}
          </Button>
        </div>

        {showApiDocs && (
          <div className="space-y-6 mt-4 border-t border-slate-200 pt-6">
            <div>
              <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                <Globe className="h-4 w-4 text-purple-600" />
                Endpoint
              </h4>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-slate-900 text-green-400 px-4 py-3 rounded-lg text-sm font-mono">
                  POST {webhookUrl}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(webhookUrl, "endpoint")}
                  className="flex-shrink-0"
                >
                  {copiedField === "endpoint" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                <Shield className="h-4 w-4 text-purple-600" />
                Autenticacao
              </h4>
              <p className="text-sm text-slate-600 mb-3">
                Use a chave de API do seu formulario no header <code className="bg-slate-100 px-1.5 py-0.5 rounded text-purple-600">x-api-key</code> ou
                como parametro <code className="bg-slate-100 px-1.5 py-0.5 rounded text-purple-600">?api_key=SUA_CHAVE</code>.
                Cada formulario possui uma chave unica, encontrada na aba Formularios.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                <Zap className="h-4 w-4 text-purple-600" />
                Campos aceitos
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left px-4 py-2.5 font-medium text-slate-700 border-b border-slate-200">Campo</th>
                      <th className="text-left px-4 py-2.5 font-medium text-slate-700 border-b border-slate-200">Tipo</th>
                      <th className="text-left px-4 py-2.5 font-medium text-slate-700 border-b border-slate-200">Obrigatorio</th>
                      <th className="text-left px-4 py-2.5 font-medium text-slate-700 border-b border-slate-200">Descricao</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="px-4 py-2.5 font-mono text-purple-600">email</td>
                      <td className="px-4 py-2.5 text-slate-600">string</td>
                      <td className="px-4 py-2.5"><Badge className="bg-red-100 text-red-700 border-red-200">Sim</Badge></td>
                      <td className="px-4 py-2.5 text-slate-600">Email do lead</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="px-4 py-2.5 font-mono text-purple-600">name</td>
                      <td className="px-4 py-2.5 text-slate-600">string</td>
                      <td className="px-4 py-2.5"><Badge variant="outline">Nao</Badge></td>
                      <td className="px-4 py-2.5 text-slate-600">Nome completo</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="px-4 py-2.5 font-mono text-purple-600">phone</td>
                      <td className="px-4 py-2.5 text-slate-600">string</td>
                      <td className="px-4 py-2.5"><Badge variant="outline">Nao</Badge></td>
                      <td className="px-4 py-2.5 text-slate-600">Telefone</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="px-4 py-2.5 font-mono text-purple-600">company</td>
                      <td className="px-4 py-2.5 text-slate-600">string</td>
                      <td className="px-4 py-2.5"><Badge variant="outline">Nao</Badge></td>
                      <td className="px-4 py-2.5 text-slate-600">Empresa</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-mono text-purple-600">message</td>
                      <td className="px-4 py-2.5 text-slate-600">string</td>
                      <td className="px-4 py-2.5"><Badge variant="outline">Nao</Badge></td>
                      <td className="px-4 py-2.5 text-slate-600">Mensagem adicional</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-purple-600" />
                Exemplos de codigo
              </h4>
              <ApiCodeTabs
                curlExample={curlExample}
                jsExample={jsExample}
                pythonExample={pythonExample}
                phpExample={phpExample}
                copiedField={copiedField}
                onCopy={copyToClipboard}
              />
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                <Zap className="h-4 w-4 text-purple-600" />
                Resposta de sucesso (201)
              </h4>
              <pre className="bg-slate-900 text-green-400 px-4 py-3 rounded-lg text-sm font-mono overflow-x-auto">
{`{
  "success": true,
  "lead_id": "uuid-do-lead",
  "message": "Lead captured successfully"
}`}
              </pre>
            </div>
          </div>
        )}
      </Card>

      {selectedIntegration && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setSelectedIntegration(null)} />
          <div className="fixed inset-2 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl bg-white rounded-lg shadow-xl z-50 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm"
                  style={{ backgroundColor: `${selectedIntegration.color}15` }}
                >
                  {selectedIntegration.logo}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedIntegration.name}</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-500">{categoryLabels[selectedIntegration.category]}</span>
                    <Badge
                      variant={statusLabels[selectedIntegration.status].variant}
                      className={
                        selectedIntegration.status === "available"
                          ? "bg-green-100 text-green-700 border-green-200"
                          : "bg-slate-100 text-slate-600"
                      }
                    >
                      {statusLabels[selectedIntegration.status].label}
                    </Badge>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedIntegration(null)} className="p-2 hover:bg-slate-100 rounded-lg">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <p className="text-slate-600 mb-6">{selectedIntegration.description}</p>

              <h3 className="font-semibold text-slate-900 mb-4">Passo a passo para integrar</h3>
              <div className="space-y-3">
                {selectedIntegration.steps.map((step, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-slate-900">{step.title}</h4>
                      <p className="text-sm text-slate-600 mt-0.5">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Dica: Use a API do QR Flow
                </h4>
                <p className="text-sm text-purple-700">
                  Todos os leads capturados pelo QR Flow podem ser enviados para o {selectedIntegration.name} usando
                  nossa API REST. Acesse a documentacao completa na secao abaixo ou na aba Formularios para obter
                  sua chave de API.
                </p>
              </div>

              <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold text-slate-900 mb-2">URL do Webhook QR Flow</h4>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-slate-900 text-green-400 px-3 py-2 rounded text-sm font-mono truncate">
                    {webhookUrl}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(webhookUrl, "modal-webhook")}
                  >
                    {copiedField === "modal-webhook" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Use esta URL como destino de webhook. Autentique com o header x-api-key do seu formulario.
                </p>
              </div>

              {selectedIntegration.docsUrl && (
                <div className="mt-4">
                  <a
                    href={selectedIntegration.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Documentacao oficial do {selectedIntegration.name}
                  </a>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-end flex-shrink-0">
              <Button onClick={() => setSelectedIntegration(null)} variant="outline">
                Fechar
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function ApiCodeTabs({
  curlExample,
  jsExample,
  pythonExample,
  phpExample,
  copiedField,
  onCopy,
}: {
  curlExample: string
  jsExample: string
  pythonExample: string
  phpExample: string
  copiedField: string
  onCopy: (text: string, field: string) => void
}) {
  const [activeTab, setActiveTab] = useState<"curl" | "javascript" | "python" | "php">("curl")

  const tabs = [
    { id: "curl" as const, label: "cURL" },
    { id: "javascript" as const, label: "JavaScript" },
    { id: "python" as const, label: "Python" },
    { id: "php" as const, label: "PHP" },
  ]

  const examples: Record<string, string> = {
    curl: curlExample,
    javascript: jsExample,
    python: pythonExample,
    php: phpExample,
  }

  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden">
      <div className="flex border-b border-slate-200 bg-slate-50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-white text-purple-600 border-b-2 border-purple-600"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="relative">
        <pre className="bg-slate-900 text-green-400 px-4 py-4 text-sm font-mono overflow-x-auto whitespace-pre">
          {examples[activeTab]}
        </pre>
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 text-slate-400 hover:text-white hover:bg-slate-700"
          onClick={() => onCopy(examples[activeTab], `code-${activeTab}`)}
        >
          {copiedField === `code-${activeTab}` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
