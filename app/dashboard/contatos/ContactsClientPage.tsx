"use client"

import { useState, useEffect, useRef } from "react"
import { useAuth } from "@/contexts/AuthContext"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { swalSuccess, swalError, swalConfirm } from "@/lib/swal"
import {
  Users, Plus, Trash2, Search, Upload, Phone, Mail,
  FolderOpen, X, Download, ChevronRight, Loader2, UserPlus, List
} from "lucide-react"

interface ContactList {
  id: string
  name: string
  description: string | null
  color: string
  contact_count: string
  created_at: string
}

interface Contact {
  id: string
  name: string | null
  phone: string
  email: string | null
  list_id: string | null
  created_at: string
}

export default function ContactsClientPage() {
  const { accessToken } = useAuth()
  const [lists, setLists] = useState<ContactList[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [selectedList, setSelectedList] = useState<ContactList | null>(null)
  const [loading, setLoading] = useState(true)
  const [contactsLoading, setContactsLoading] = useState(false)
  const [search, setSearch] = useState("")

  const [showNewList, setShowNewList] = useState(false)
  const [newListName, setNewListName] = useState("")
  const [newListDesc, setNewListDesc] = useState("")
  const [newListColor, setNewListColor] = useState("#25D366")
  const [listSaving, setListSaving] = useState(false)

  const [showAddContact, setShowAddContact] = useState(false)
  const [newPhone, setNewPhone] = useState("")
  const [newName, setNewName] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [contactSaving, setContactSaving] = useState(false)

  const [showImport, setShowImport] = useState(false)
  const [importText, setImportText] = useState("")
  const [importing, setImporting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const headers = { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }

  const fetchLists = async () => {
    const res = await fetch("/api/contacts/lists", { headers })
    if (res.ok) { const d = await res.json(); setLists(d.lists || []) }
    setLoading(false)
  }

  const fetchContacts = async (listId: string) => {
    setContactsLoading(true)
    const res = await fetch(`/api/contacts?list_id=${listId}`, { headers })
    if (res.ok) { const d = await res.json(); setContacts(d.contacts || []) }
    setContactsLoading(false)
  }

  useEffect(() => { if (accessToken) fetchLists() }, [accessToken])

  useEffect(() => {
    if (selectedList) fetchContacts(selectedList.id)
    else setContacts([])
  }, [selectedList])

  const handleCreateList = async () => {
    if (!newListName.trim()) return
    setListSaving(true)
    const res = await fetch("/api/contacts/lists", {
      method: "POST",
      headers,
      body: JSON.stringify({ name: newListName, description: newListDesc, color: newListColor }),
    })
    if (res.ok) {
      await swalSuccess("Lista criada!", "Sua lista de contatos foi criada com sucesso.")
      setShowNewList(false); setNewListName(""); setNewListDesc(""); fetchLists()
    } else {
      const d = await res.json(); swalError("Erro", d.error)
    }
    setListSaving(false)
  }

  const handleDeleteList = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const result = await swalConfirm("Deletar lista?", "Todos os contatos desta lista serão removidos. Esta ação não pode ser desfeita.")
    if (!result.isConfirmed) return
    const res = await fetch(`/api/contacts/lists?id=${id}`, { method: "DELETE", headers })
    if (res.ok) {
      if (selectedList?.id === id) setSelectedList(null)
      fetchLists()
    }
  }

  const handleAddContact = async () => {
    if (!newPhone.trim() || !selectedList) return
    setContactSaving(true)
    const res = await fetch("/api/contacts", {
      method: "POST",
      headers,
      body: JSON.stringify({ list_id: selectedList.id, name: newName, phone: newPhone, email: newEmail }),
    })
    if (res.ok) {
      setShowAddContact(false); setNewPhone(""); setNewName(""); setNewEmail("")
      fetchContacts(selectedList.id); fetchLists()
    } else {
      const d = await res.json(); swalError("Erro", d.error)
    }
    setContactSaving(false)
  }

  const handleDeleteContact = async (id: string) => {
    const res = await fetch(`/api/contacts?id=${id}`, { method: "DELETE", headers })
    if (res.ok && selectedList) { fetchContacts(selectedList.id); fetchLists() }
  }

  const handleImport = async () => {
    if (!selectedList || !importText.trim()) return
    setImporting(true)

    const lines = importText.trim().split("\n").filter(l => l.trim())
    const contacts = lines.map(line => {
      const parts = line.split(/[,;\t]/).map(p => p.trim())
      if (parts.length >= 2) return { phone: parts[0], name: parts[1], email: parts[2] || "" }
      return { phone: parts[0], name: "", email: "" }
    }).filter(c => c.phone)

    const res = await fetch("/api/contacts/import", {
      method: "POST",
      headers,
      body: JSON.stringify({ list_id: selectedList.id, contacts }),
    })
    if (res.ok) {
      const d = await res.json()
      await swalSuccess("Importado!", `${d.inserted} contatos importados. ${d.skipped} ignorados.`)
      setShowImport(false); setImportText("")
      fetchContacts(selectedList.id); fetchLists()
    } else {
      const d = await res.json(); swalError("Erro", d.error)
    }
    setImporting(false)
  }

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setImportText(ev.target?.result as string || "")
    reader.readAsText(file)
  }

  const filteredContacts = contacts.filter(c =>
    !search || c.phone.includes(search) || (c.name || "").toLowerCase().includes(search.toLowerCase())
  )

  const formatPhone = (phone: string) => {
    const d = phone.replace(/\D/g, "")
    if (d.length === 13) return `+${d.slice(0,2)} (${d.slice(2,4)}) ${d.slice(4,9)}-${d.slice(9)}`
    if (d.length === 11) return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`
    if (d.length === 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`
    return phone
  }

  const colors = ["#25D366","#7c3aed","#3b82f6","#ef4444","#f59e0b","#10b981","#ec4899","#6366f1"]

  return (
    <div>
      <DashboardHeader />
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Contatos</h1>
            <p className="text-slate-600 mt-1">Gerencie suas listas de contatos para disparos de WhatsApp</p>
          </div>
          <Button onClick={() => setShowNewList(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" /> Nova Lista
          </Button>
        </div>

        <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center shrink-0 mt-0.5">
              <Users className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-xs text-green-800 leading-relaxed space-y-1">
              <p className="font-semibold text-green-900 text-sm">Como usar</p>
              <p>1. Crie uma lista de contatos (ex: "Clientes SP", "Leads Janeiro")</p>
              <p>2. Adicione contatos manualmente ou importe por arquivo CSV/TXT</p>
              <p>3. Vá em <strong>Disparos</strong> para enviar mensagens para a lista</p>
            </div>
          </div>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-green-600" /> Listas ({lists.length})
            </h2>

            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
            ) : lists.length === 0 ? (
              <Card className="p-6 text-center">
                <Users className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm text-slate-500">Nenhuma lista ainda</p>
                <Button onClick={() => setShowNewList(true)} size="sm" className="mt-3 bg-green-600 hover:bg-green-700">
                  Criar primeira lista
                </Button>
              </Card>
            ) : (
              <div className="space-y-2">
                {lists.map(list => (
                  <button
                    key={list.id}
                    onClick={() => setSelectedList(selectedList?.id === list.id ? null : list)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      selectedList?.id === list.id
                        ? "border-green-400 bg-green-50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: list.color + "20" }}>
                          <List className="h-4 w-4" style={{ color: list.color }} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900 leading-tight">{list.name}</p>
                          <p className="text-xs text-slate-500">{list.contact_count} contatos</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {selectedList?.id === list.id && <ChevronRight className="h-4 w-4 text-green-600" />}
                        <button
                          onClick={(e) => handleDeleteList(list.id, e)}
                          className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                        </button>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            {!selectedList ? (
              <Card className="p-12 text-center border-dashed">
                <FolderOpen className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500 font-medium">Selecione uma lista</p>
                <p className="text-sm text-slate-400 mt-1">Clique em uma lista para ver e gerenciar seus contatos</p>
              </Card>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-slate-900">{selectedList.name}</h2>
                    <p className="text-sm text-slate-500">{selectedList.contact_count} contatos</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => setShowImport(true)} variant="outline" size="sm">
                      <Upload className="h-4 w-4 mr-1.5" /> Importar
                    </Button>
                    <Button onClick={() => setShowAddContact(true)} size="sm" className="bg-green-600 hover:bg-green-700">
                      <UserPlus className="h-4 w-4 mr-1.5" /> Adicionar
                    </Button>
                  </div>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar por nome ou telefone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {contactsLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
                ) : filteredContacts.length === 0 ? (
                  <Card className="p-8 text-center">
                    <Phone className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm text-slate-500">{search ? "Nenhum resultado" : "Nenhum contato ainda"}</p>
                    {!search && (
                      <div className="flex justify-center gap-2 mt-3">
                        <Button onClick={() => setShowAddContact(true)} size="sm" className="bg-green-600 hover:bg-green-700">
                          <UserPlus className="h-4 w-4 mr-1" /> Adicionar
                        </Button>
                        <Button onClick={() => setShowImport(true)} variant="outline" size="sm">
                          <Upload className="h-4 w-4 mr-1" /> Importar CSV
                        </Button>
                      </div>
                    )}
                  </Card>
                ) : (
                  <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-100">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-500">Nome</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-500">Telefone</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 hidden sm:table-cell">Email</th>
                            <th className="px-4 py-3 w-10"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {filteredContacts.map(contact => (
                            <tr key={contact.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-semibold text-xs shrink-0">
                                    {(contact.name || contact.phone)[0]?.toUpperCase()}
                                  </div>
                                  <span className="font-medium text-slate-800">{contact.name || <span className="text-slate-400 italic">Sem nome</span>}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-slate-600 font-mono text-xs">{formatPhone(contact.phone)}</td>
                              <td className="px-4 py-3 text-slate-500 text-xs hidden sm:table-cell">{contact.email || "—"}</td>
                              <td className="px-4 py-3">
                                <button onClick={() => handleDeleteContact(contact.id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors">
                                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="px-4 py-2.5 border-t border-slate-100 text-xs text-slate-400">
                      {filteredContacts.length} de {contacts.length} contatos
                    </div>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showNewList && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-900">Nova Lista</h3>
              <button onClick={() => setShowNewList(false)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome da lista *</label>
                <input type="text" value={newListName} onChange={e => setNewListName(e.target.value)} placeholder="Ex: Clientes SP, Leads Janeiro..." className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Descrição (opcional)</label>
                <input type="text" value={newListDesc} onChange={e => setNewListDesc(e.target.value)} placeholder="Descrição da lista..." className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Cor</label>
                <div className="flex gap-2 flex-wrap">
                  {colors.map(c => (
                    <button key={c} onClick={() => setNewListColor(c)} className={`w-8 h-8 rounded-full border-2 transition-transform ${newListColor === c ? "border-slate-900 scale-110" : "border-transparent"}`} style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowNewList(false)} className="flex-1">Cancelar</Button>
                <Button onClick={handleCreateList} disabled={listSaving || !newListName.trim()} className="flex-1 bg-green-600 hover:bg-green-700">
                  {listSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Criar Lista
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddContact && selectedList && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-900">Adicionar Contato</h3>
              <button onClick={() => setShowAddContact(false)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Telefone (WhatsApp) *</label>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-sm text-slate-600 shrink-0">🇧🇷 +55</span>
                  <input type="tel" value={newPhone} onChange={e => setNewPhone(e.target.value.replace(/\D/g,""))} placeholder="11999999999" className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome (opcional)</label>
                <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nome do contato" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email (opcional)</label>
                <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="email@exemplo.com" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowAddContact(false)} className="flex-1">Cancelar</Button>
                <Button onClick={handleAddContact} disabled={contactSaving || !newPhone.trim()} className="flex-1 bg-green-600 hover:bg-green-700">
                  {contactSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Adicionar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showImport && selectedList && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-900">Importar Contatos</h3>
              <button onClick={() => setShowImport(false)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 space-y-1">
                <p className="font-semibold">Formato aceito (CSV ou TXT):</p>
                <p className="font-mono">telefone, nome, email (opcional)</p>
                <p className="font-mono">11999998888, João Silva, joao@email.com</p>
                <p className="font-mono">11988887777, Maria</p>
                <p className="mt-1">Separadores aceitos: vírgula, ponto e vírgula ou tab.</p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-slate-700">Cole os dados aqui ou</label>
                  <button onClick={() => fileInputRef.current?.click()} className="text-xs text-green-600 hover:text-green-700 font-medium flex items-center gap-1">
                    <Upload className="h-3 w-3" /> carregar arquivo
                  </button>
                </div>
                <input ref={fileInputRef} type="file" accept=".csv,.txt" onChange={handleFileImport} className="hidden" />
                <textarea
                  value={importText}
                  onChange={e => setImportText(e.target.value)}
                  rows={8}
                  placeholder={"11999998888, João Silva\n11988887777, Maria Santos\n11977776666"}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-slate-400 mt-1">{importText.split("\n").filter(l => l.trim()).length} linhas detectadas</p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowImport(false)} className="flex-1">Cancelar</Button>
                <Button onClick={handleImport} disabled={importing || !importText.trim()} className="flex-1 bg-green-600 hover:bg-green-700">
                  {importing ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Importando...</> : <><Download className="h-4 w-4 mr-2" /> Importar</>}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
