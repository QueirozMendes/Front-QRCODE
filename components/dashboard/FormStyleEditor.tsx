"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check, Copy, CheckCircle, Save, RotateCcw, Palette, Type, Square, Layout, Sparkles } from "lucide-react"

export interface FormStyle {
  bgColor: string
  textColor: string
  buttonColor: string
  buttonTextColor: string
  buttonText: string
  borderRadius: number
  fontFamily: string
  inputBorderColor: string
  inputBgColor: string
  inputTextColor: string
  labelColor: string
  formMaxWidth: number
  formPadding: number
  successMessage: string
  shadowSize: string
  titleText: string
  titleShow: boolean
}

export const defaultStyle: FormStyle = {
  bgColor: "#ffffff",
  textColor: "#1e293b",
  buttonColor: "#7c3aed",
  buttonTextColor: "#ffffff",
  buttonText: "Enviar",
  borderRadius: 8,
  fontFamily: "Inter, sans-serif",
  inputBorderColor: "#cbd5e1",
  inputBgColor: "#f8fafc",
  inputTextColor: "#1e293b",
  labelColor: "#475569",
  formMaxWidth: 480,
  formPadding: 32,
  successMessage: "Enviado com sucesso! Obrigado pelo contato.",
  shadowSize: "medium",
  titleText: "Entre em contato",
  titleShow: true,
}

const fontOptions = [
  { value: "Inter, sans-serif", label: "Inter" },
  { value: "'Poppins', sans-serif", label: "Poppins" },
  { value: "'Roboto', sans-serif", label: "Roboto" },
  { value: "'Open Sans', sans-serif", label: "Open Sans" },
  { value: "'Montserrat', sans-serif", label: "Montserrat" },
  { value: "'Lato', sans-serif", label: "Lato" },
  { value: "'Nunito', sans-serif", label: "Nunito" },
  { value: "system-ui, sans-serif", label: "Sistema" },
  { value: "'Georgia', serif", label: "Georgia" },
]

const shadowOptions = [
  { value: "none", label: "Nenhuma" },
  { value: "small", label: "Leve" },
  { value: "medium", label: "Média" },
  { value: "large", label: "Grande" },
]

const presetThemes = [
  { name: "Moderno", bgColor: "#ffffff", textColor: "#1e293b", buttonColor: "#7c3aed", buttonTextColor: "#ffffff", inputBorderColor: "#e2e8f0", inputBgColor: "#f8fafc", labelColor: "#475569" },
  { name: "Escuro", bgColor: "#1e293b", textColor: "#f1f5f9", buttonColor: "#6366f1", buttonTextColor: "#ffffff", inputBorderColor: "#475569", inputBgColor: "#334155", labelColor: "#94a3b8" },
  { name: "Natureza", bgColor: "#f0fdf4", textColor: "#14532d", buttonColor: "#16a34a", buttonTextColor: "#ffffff", inputBorderColor: "#86efac", inputBgColor: "#ffffff", labelColor: "#166534" },
  { name: "Coral", bgColor: "#fff7ed", textColor: "#7c2d12", buttonColor: "#ea580c", buttonTextColor: "#ffffff", inputBorderColor: "#fed7aa", inputBgColor: "#ffffff", labelColor: "#9a3412" },
  { name: "Oceano", bgColor: "#eff6ff", textColor: "#1e3a5f", buttonColor: "#2563eb", buttonTextColor: "#ffffff", inputBorderColor: "#93c5fd", inputBgColor: "#ffffff", labelColor: "#1e40af" },
  { name: "Rosa", bgColor: "#fdf2f8", textColor: "#831843", buttonColor: "#db2777", buttonTextColor: "#ffffff", inputBorderColor: "#f9a8d4", inputBgColor: "#ffffff", labelColor: "#9d174d" },
]

interface FormStyleEditorProps {
  form: any
  style: FormStyle
  onStyleChange: (style: FormStyle) => void
  onSave: () => void
  onCopyCode: (code: string) => void
  saving: boolean
  appUrl: string
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs text-slate-600 flex-1">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border border-slate-200"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-20 px-2 py-1 text-xs font-mono border border-slate-200 rounded"
        />
      </div>
    </div>
  )
}

function getShadowCss(size: string) {
  switch (size) {
    case "none": return "none"
    case "small": return "0 1px 3px rgba(0,0,0,0.1)"
    case "medium": return "0 4px 12px rgba(0,0,0,0.1)"
    case "large": return "0 10px 30px rgba(0,0,0,0.15)"
    default: return "0 4px 12px rgba(0,0,0,0.1)"
  }
}

export function generateStyledHtmlCode(form: any, style: FormStyle, appUrl: string): string {
  const fields = form.fields || []
  const formId = `qrflow-${form.id?.slice(0, 8) || "form"}`

  const fieldMap: Record<string, { type: string; placeholder: string; required: boolean }> = {
    name: { type: "text", placeholder: "Seu nome", required: true },
    email: { type: "email", placeholder: "Seu e-mail", required: true },
    phone: { type: "tel", placeholder: "Telefone", required: false },
    company: { type: "text", placeholder: "Empresa", required: false },
    position: { type: "text", placeholder: "Cargo", required: false },
    city: { type: "text", placeholder: "Cidade", required: false },
    state: { type: "text", placeholder: "Estado", required: false },
    interest: { type: "text", placeholder: "Interesse", required: false },
    budget: { type: "text", placeholder: "Orçamento", required: false },
    message: { type: "textarea", placeholder: "Mensagem", required: false },
  }

  let fieldsHtml = ""
  for (const f of fields) {
    if (f.startsWith("select:")) {
      const parts = f.split(":")
      const label = parts[1] || ""
      const opts = (parts[2] || "").split("|").filter(Boolean)
      const key = label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
      const optLines = opts.map((o: string) => `          <option value="${o}">${o}</option>`).join("\n")
      fieldsHtml += `      <div class="${formId}-field">
        <label class="${formId}-label">${label}</label>
        <select name="custom_${key}" class="${formId}-input">
          <option value="">Selecione ${label}</option>
${optLines}
        </select>
      </div>\n`
    } else if (f.startsWith("custom:")) {
      const label = f.replace("custom:", "")
      const key = label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
      fieldsHtml += `      <div class="${formId}-field">
        <label class="${formId}-label">${label}</label>
        <input type="text" name="custom_${key}" placeholder="${label}" class="${formId}-input" />
      </div>\n`
    } else if (fieldMap[f]) {
      const info = fieldMap[f]
      const labelText = f === "name" ? "Nome" : f === "email" ? "E-mail" : f === "phone" ? "Telefone" : f === "company" ? "Empresa" : f === "position" ? "Cargo" : f === "city" ? "Cidade" : f === "state" ? "Estado" : f === "interest" ? "Interesse" : f === "budget" ? "Orçamento" : f === "message" ? "Mensagem" : f
      if (info.type === "textarea") {
        fieldsHtml += `      <div class="${formId}-field">
        <label class="${formId}-label">${labelText}</label>
        <textarea name="${f}" placeholder="${info.placeholder}" class="${formId}-input ${formId}-textarea"${info.required ? " required" : ""}></textarea>
      </div>\n`
      } else {
        fieldsHtml += `      <div class="${formId}-field">
        <label class="${formId}-label">${labelText}</label>
        <input type="${info.type}" name="${f}" placeholder="${info.placeholder}" class="${formId}-input"${info.required ? " required" : ""} />
      </div>\n`
      }
    }
  }

  const fontImport = style.fontFamily.includes("Inter") ? "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');"
    : style.fontFamily.includes("Poppins") ? "@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap');"
    : style.fontFamily.includes("Roboto") ? "@import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap');"
    : style.fontFamily.includes("Open Sans") ? "@import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap');"
    : style.fontFamily.includes("Montserrat") ? "@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap');"
    : style.fontFamily.includes("Lato") ? "@import url('https://fonts.googleapis.com/css2?family=Lato:wght@400;700&display=swap');"
    : style.fontFamily.includes("Nunito") ? "@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700&display=swap');"
    : ""

  return `<!-- Formulário QR Flow - ${form.name} -->
<!-- Cole este código completo na página do seu site -->
<style>
  ${fontImport}
  .${formId}-container {
    max-width: ${style.formMaxWidth}px;
    margin: 0 auto;
    padding: ${style.formPadding}px;
    background: ${style.bgColor};
    border-radius: ${style.borderRadius}px;
    font-family: ${style.fontFamily};
    box-shadow: ${getShadowCss(style.shadowSize)};
    box-sizing: border-box;
  }
  .${formId}-title {
    font-size: 1.5rem;
    font-weight: 600;
    color: ${style.textColor};
    margin: 0 0 1.5rem 0;
    text-align: center;
  }
  .${formId}-field {
    margin-bottom: 1rem;
  }
  .${formId}-label {
    display: block;
    font-size: 0.875rem;
    font-weight: 500;
    color: ${style.labelColor};
    margin-bottom: 0.375rem;
  }
  .${formId}-input {
    width: 100%;
    padding: 0.625rem 0.875rem;
    border: 1px solid ${style.inputBorderColor};
    border-radius: ${Math.max(style.borderRadius - 2, 4)}px;
    background: ${style.inputBgColor};
    color: ${style.inputTextColor};
    font-family: ${style.fontFamily};
    font-size: 0.9rem;
    outline: none;
    transition: border-color 0.2s;
    box-sizing: border-box;
  }
  .${formId}-input:focus {
    border-color: ${style.buttonColor};
    box-shadow: 0 0 0 3px ${style.buttonColor}22;
  }
  .${formId}-textarea {
    min-height: 100px;
    resize: vertical;
  }
  .${formId}-button {
    width: 100%;
    padding: 0.75rem 1.5rem;
    background: ${style.buttonColor};
    color: ${style.buttonTextColor};
    border: none;
    border-radius: ${style.borderRadius}px;
    font-family: ${style.fontFamily};
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
    margin-top: 0.5rem;
  }
  .${formId}-button:hover {
    opacity: 0.9;
  }
  .${formId}-button:active {
    transform: scale(0.98);
  }
  .${formId}-success {
    display: none;
    text-align: center;
    padding: 2rem 1rem;
    color: ${style.textColor};
  }
  .${formId}-success svg {
    width: 48px;
    height: 48px;
    margin: 0 auto 1rem;
    color: ${style.buttonColor};
  }
</style>

<div class="${formId}-container" id="${formId}">
  <form id="${formId}-form" onsubmit="${formId.replace(/-/g, '_')}_enviar(event)">
${style.titleShow ? `    <h2 class="${formId}-title">${style.titleText}</h2>\n` : ""}${fieldsHtml}      <button type="submit" class="${formId}-button">${style.buttonText}</button>
  </form>
  <div class="${formId}-success" id="${formId}-success">
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
    <p style="font-size:1.1rem;font-weight:500;">${style.successMessage}</p>
  </div>
</div>

<script>
async function ${formId.replace(/-/g, '_')}_enviar(e) {
  e.preventDefault();
  var form = e.target;
  var btn = form.querySelector('.${formId}-button');
  btn.disabled = true;
  btn.textContent = 'Enviando...';
  try {
    var data = Object.fromEntries(new FormData(form));
    var res = await fetch('${appUrl}/api/leads/external', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': '${form.api_key || "SUA_CHAVE_API"}' },
      body: JSON.stringify(data)
    });
    var result = await res.json();
    if (result.success) {
      form.style.display = 'none';
      document.getElementById('${formId}-success').style.display = 'block';
    } else {
      alert('Erro: ' + result.error);
      btn.disabled = false;
      btn.textContent = '${style.buttonText}';
    }
  } catch (err) {
    alert('Erro ao enviar. Tente novamente.');
    btn.disabled = false;
    btn.textContent = '${style.buttonText}';
  }
}
</script>`
}

export default function FormStyleEditor({ form, style, onStyleChange, onSave, onCopyCode, saving, appUrl }: FormStyleEditorProps) {
  const [activeSection, setActiveSection] = useState<"cores" | "tipografia" | "layout" | "conteudo">("cores")

  const update = (key: keyof FormStyle, value: any) => {
    onStyleChange({ ...style, [key]: value })
  }

  const applyPreset = (preset: typeof presetThemes[0]) => {
    onStyleChange({
      ...style,
      bgColor: preset.bgColor,
      textColor: preset.textColor,
      buttonColor: preset.buttonColor,
      buttonTextColor: preset.buttonTextColor,
      inputBorderColor: preset.inputBorderColor,
      inputBgColor: preset.inputBgColor,
      labelColor: preset.labelColor,
    })
  }

  const fields = form.fields || []
  const fieldLabels: Record<string, string> = {
    name: "Nome", email: "E-mail", phone: "Telefone", company: "Empresa",
    position: "Cargo", city: "Cidade", state: "Estado", interest: "Interesse",
    budget: "Orçamento", message: "Mensagem",
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      <div className="lg:w-[340px] flex-shrink-0 space-y-4 overflow-y-auto max-h-[60vh] lg:max-h-none pr-1">
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {([
            { id: "cores" as const, label: "Cores", icon: Palette },
            { id: "tipografia" as const, label: "Fonte", icon: Type },
            { id: "layout" as const, label: "Layout", icon: Layout },
            { id: "conteudo" as const, label: "Conteúdo", icon: Square },
          ]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`flex-1 px-2 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
                activeSection === tab.id
                  ? "bg-white text-purple-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <tab.icon className="h-3 w-3" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {presetThemes.map((preset) => (
              <button
                key={preset.name}
                onClick={() => applyPreset(preset)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-colors text-xs"
              >
                <div className="flex gap-0.5">
                  <span className="w-3 h-3 rounded-full border" style={{ background: preset.bgColor }} />
                  <span className="w-3 h-3 rounded-full" style={{ background: preset.buttonColor }} />
                </div>
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {activeSection === "cores" && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cores do Formulário</h4>
            <ColorInput label="Fundo" value={style.bgColor} onChange={(v) => update("bgColor", v)} />
            <ColorInput label="Texto título" value={style.textColor} onChange={(v) => update("textColor", v)} />
            <ColorInput label="Labels" value={style.labelColor} onChange={(v) => update("labelColor", v)} />
            <hr className="border-slate-100" />
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Campos de entrada</h4>
            <ColorInput label="Fundo do campo" value={style.inputBgColor} onChange={(v) => update("inputBgColor", v)} />
            <ColorInput label="Borda do campo" value={style.inputBorderColor} onChange={(v) => update("inputBorderColor", v)} />
            <ColorInput label="Texto do campo" value={style.inputTextColor} onChange={(v) => update("inputTextColor", v)} />
            <hr className="border-slate-100" />
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Botão</h4>
            <ColorInput label="Cor do botão" value={style.buttonColor} onChange={(v) => update("buttonColor", v)} />
            <ColorInput label="Texto do botão" value={style.buttonTextColor} onChange={(v) => update("buttonTextColor", v)} />
          </div>
        )}

        {activeSection === "tipografia" && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Fonte</h4>
            <div>
              <label className="text-xs text-slate-600 mb-1 block">Família da fonte</label>
              <select
                value={style.fontFamily}
                onChange={(e) => update("fontFamily", e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                {fontOptions.map((font) => (
                  <option key={font.value} value={font.value}>{font.label}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {activeSection === "layout" && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Dimensões</h4>
            <div>
              <label className="text-xs text-slate-600 mb-1 flex justify-between">
                <span>Largura máxima</span>
                <span className="font-mono text-purple-600">{style.formMaxWidth}px</span>
              </label>
              <input type="range" min={300} max={700} value={style.formMaxWidth}
                onChange={(e) => update("formMaxWidth", Number(e.target.value))}
                className="w-full accent-purple-600" />
            </div>
            <div>
              <label className="text-xs text-slate-600 mb-1 flex justify-between">
                <span>Espaçamento interno</span>
                <span className="font-mono text-purple-600">{style.formPadding}px</span>
              </label>
              <input type="range" min={12} max={60} value={style.formPadding}
                onChange={(e) => update("formPadding", Number(e.target.value))}
                className="w-full accent-purple-600" />
            </div>
            <div>
              <label className="text-xs text-slate-600 mb-1 flex justify-between">
                <span>Arredondamento</span>
                <span className="font-mono text-purple-600">{style.borderRadius}px</span>
              </label>
              <input type="range" min={0} max={24} value={style.borderRadius}
                onChange={(e) => update("borderRadius", Number(e.target.value))}
                className="w-full accent-purple-600" />
            </div>
            <div>
              <label className="text-xs text-slate-600 mb-1 block">Sombra</label>
              <div className="flex gap-1.5">
                {shadowOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => update("shadowSize", opt.value)}
                    className={`flex-1 px-2 py-1.5 rounded text-xs border transition-colors ${
                      style.shadowSize === opt.value
                        ? "bg-purple-100 border-purple-300 text-purple-700"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSection === "conteudo" && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Título</h4>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600">Mostrar título</label>
              <button
                onClick={() => update("titleShow", !style.titleShow)}
                className={`w-10 h-5 rounded-full transition-colors ${style.titleShow ? "bg-purple-600" : "bg-slate-300"}`}
              >
                <span className={`block w-4 h-4 bg-white rounded-full shadow transition-transform ${style.titleShow ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
            </div>
            {style.titleShow && (
              <input
                type="text"
                value={style.titleText}
                onChange={(e) => update("titleText", e.target.value)}
                placeholder="Título do formulário"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            )}
            <hr className="border-slate-100" />
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Botão</h4>
            <input
              type="text"
              value={style.buttonText}
              onChange={(e) => update("buttonText", e.target.value)}
              placeholder="Texto do botão"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
            <hr className="border-slate-100" />
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mensagem de sucesso</h4>
            <input
              type="text"
              value={style.successMessage}
              onChange={(e) => update("successMessage", e.target.value)}
              placeholder="Mensagem após envio"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button onClick={onSave} className="flex-1 bg-purple-600 hover:bg-purple-700" disabled={saving}>
            <Save className="h-4 w-4 mr-1" />
            {saving ? "Salvando..." : "Salvar Estilo"}
          </Button>
          <Button variant="outline" className="bg-transparent" onClick={() => onStyleChange(defaultStyle)}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        <Button
          variant="outline"
          className="w-full bg-transparent"
          onClick={() => onCopyCode(generateStyledHtmlCode(form, style, appUrl))}
        >
          <Copy className="h-4 w-4 mr-1" />
          Copiar Código com Estilo
        </Button>
      </div>

      <div className="flex-1 bg-slate-100 rounded-xl p-4 flex items-start justify-center overflow-auto min-h-[400px]">
        <div className="w-full flex justify-center py-4">
          <div
            style={{
              maxWidth: `${style.formMaxWidth}px`,
              width: "100%",
              padding: `${style.formPadding}px`,
              backgroundColor: style.bgColor,
              borderRadius: `${style.borderRadius}px`,
              fontFamily: style.fontFamily,
              boxShadow: getShadowCss(style.shadowSize),
            }}
          >
            {style.titleShow && (
              <h2 style={{
                fontSize: "1.5rem",
                fontWeight: 600,
                color: style.textColor,
                margin: "0 0 1.5rem 0",
                textAlign: "center",
                fontFamily: style.fontFamily,
              }}>
                {style.titleText}
              </h2>
            )}

            {fields.map((f: string, idx: number) => {
              const isSelectCustom = f.startsWith("select:")
              const isCustom = f.startsWith("custom:")
              let label = isCustom ? f.replace("custom:", "") : (fieldLabels[f] || f)
              let selectOpts: string[] = []
              if (isSelectCustom) {
                const parts = f.split(":")
                label = parts[1] || ""
                selectOpts = (parts[2] || "").split("|").filter(Boolean)
              }
              const isTextarea = f === "message"
              const inputStyle = {
                width: "100%",
                padding: "0.625rem 0.875rem",
                border: `1px solid ${style.inputBorderColor}`,
                borderRadius: `${Math.max(style.borderRadius - 2, 4)}px`,
                backgroundColor: style.inputBgColor,
                color: style.inputTextColor,
                fontFamily: style.fontFamily,
                fontSize: "0.9rem",
                boxSizing: "border-box" as const,
                outline: "none",
              }

              return (
                <div key={idx} style={{ marginBottom: "1rem" }}>
                  <label style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: style.labelColor,
                    marginBottom: "0.375rem",
                    fontFamily: style.fontFamily,
                  }}>
                    {label}
                  </label>
                  {isSelectCustom ? (
                    <select disabled style={inputStyle}>
                      <option>Selecione {label}</option>
                      {selectOpts.map((o, i) => <option key={i}>{o}</option>)}
                    </select>
                  ) : isTextarea ? (
                    <textarea
                      readOnly
                      placeholder={label}
                      style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }}
                    />
                  ) : (
                    <input
                      readOnly
                      type="text"
                      placeholder={label}
                      style={inputStyle}
                    />
                  )}
                </div>
              )
            })}

            <button
              style={{
                width: "100%",
                padding: "0.75rem 1.5rem",
                backgroundColor: style.buttonColor,
                color: style.buttonTextColor,
                border: "none",
                borderRadius: `${style.borderRadius}px`,
                fontFamily: style.fontFamily,
                fontSize: "1rem",
                fontWeight: 600,
                cursor: "pointer",
                marginTop: "0.5rem",
              }}
            >
              {style.buttonText}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
