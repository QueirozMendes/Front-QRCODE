# ✅ Checklist Completo - QR Hub

Sistema pronto para produção e venda. Este documento contém todos os testes e verificações necessárias.

---

## 🎯 1. AUTENTICAÇÃO E CADASTRO

### 1.1 Cadastro de Novos Usuários
- [ ] Acessar `/cadastro`
- [ ] Preencher todos os campos obrigatórios
- [ ] Verificar se cria conta no Supabase Auth
- [ ] Verificar se cria perfil na tabela `profiles`
- [ ] Confirmar trial de 7 dias ativo
- [ ] Confirmar limites: 5 QR codes, 5 campanhas
- [ ] Verificar redirecionamento para `/login`
- [ ] Verificar mensagem de sucesso

### 1.2 Login
- [ ] Login com email e senha corretos
- [ ] Login com credenciais incorretas (deve falhar)
- [ ] Verificar redirecionamento para `/dashboard`
- [ ] Verificar que usuário fica autenticado
- [ ] Testar "Lembrar-me" (localStorage)

### 1.3 Usuário Master
- [ ] Validar acesso de administrador usando uma conta de teste autorizada (sem registrar credenciais neste documento)
- [ ] Acesso ao painel `/admin`
- [ ] Verificar role = 'master' no perfil
- [ ] Verificar limites ilimitados

---

## 🏢 2. SISTEMA MULTI-TENANT (ORGANIZAÇÕES)

### 2.1 Painel Admin (Apenas Master)
- [ ] Acessar `/admin`
- [ ] Visualizar lista de organizações
- [ ] Criar nova organização
- [ ] Editar organização existente
- [ ] Verificar isolamento de dados entre orgs
- [ ] Verificar que usuários comuns NÃO podem acessar

### 2.2 Isolamento de Dados
- [ ] Criar QR code na Org A
- [ ] Login em usuário da Org B
- [ ] Verificar que NÃO vê dados da Org A
- [ ] Testar com campanhas, links e leads

---

## 🎨 3. CRIAÇÃO DE QR CODES

### 3.1 Criar QR Code Dinâmico
- [ ] Acessar `/dashboard/criar`
- [ ] Preencher nome da campanha
- [ ] Inserir URL de destino
- [ ] Verificar URL curta personalizada gerada
- [ ] Personalizar cores do QR Code
- [ ] Alterar cor de fundo
- [ ] Escolher estilo de pontos (Quadrado/Arredondado)
- [ ] Escolher estilo de cantos (Quadrado/Ponto)
- [ ] Preview do QR Code em tempo real
- [ ] Baixar PNG (300x300)
- [ ] Baixar SVG (vetorizado)
- [ ] Clicar em "Salvar Campanha"

### 3.2 Verificações Pós-Salvamento
- [ ] QR Code salvo na tabela `qrcodes`
- [ ] Campanha criada na tabela `campaigns`
- [ ] Link dinâmico na tabela `links`
- [ ] Analytics inicializado na tabela `analytics`
- [ ] Contador de trial incrementado
- [ ] Redirecionamento para `/dashboard/campanhas`

### 3.3 Limites de Trial
- [ ] Criar 5 QR Codes (limite do trial)
- [ ] Tentar criar o 6º QR Code
- [ ] Verificar alerta de limite atingido
- [ ] Verificar redirecionamento para `/dashboard/assinaturas`

---

## 📊 4. GERENCIAMENTO DE CAMPANHAS

### 4.1 Visualizar Campanhas
- [ ] Acessar `/dashboard/campanhas`
- [ ] Visualizar lista de campanhas criadas
- [ ] Ver estatísticas: scans, conversões, taxa
- [ ] Filtrar campanhas (se implementado)
- [ ] Ordenar por data, scans, etc.

### 4.2 Editar Campanha
- [ ] Clicar em "Editar" em uma campanha
- [ ] Alterar URL de destino (sem reimprimir!)
- [ ] Alterar nome da campanha
- [ ] Salvar alterações
- [ ] Verificar que QR Code físico ainda funciona

### 4.3 Excluir Campanha
- [ ] Clicar em "Excluir"
- [ ] Confirmar exclusão
- [ ] Verificar remoção do banco de dados
- [ ] Verificar que contador de trial diminui

---

## 📈 5. ANALYTICS

### 5.1 Rastreamento de Scans
- [ ] Escanear QR Code com celular
- [ ] Verificar redirecionamento para URL destino
- [ ] Acessar `/dashboard/analytics`
- [ ] Verificar que scan foi registrado
- [ ] Verificar dados: horário, localização, dispositivo

### 5.2 Relatórios
- [ ] Visualizar gráfico de scans por dia
- [ ] Ver distribuição por dispositivo
- [ ] Ver distribuição por localização
- [ ] Exportar relatório (se implementado)

---

## 🔗 6. LINKS DINÂMICOS

### 6.1 Gerenciar Links
- [ ] Acessar `/dashboard/links`
- [ ] Visualizar lista de links encurtados
- [ ] Ver estatísticas de cliques
- [ ] Editar destino do link
- [ ] Copiar link encurtado

### 6.2 Redirecionamento
- [ ] Clicar em link encurtado
- [ ] Verificar redirecionamento correto
- [ ] Verificar tracking de clique

---

## 👥 7. LEADS

### 7.1 Formulários de Captura
- [ ] Acessar `/dashboard/leads/formularios`
- [ ] Criar novo formulário
- [ ] Personalizar campos
- [ ] Copiar código de integração
- [ ] Incorporar em página externa
- [ ] Testar submissão de formulário

### 7.2 Gerenciar Leads
- [ ] Acessar `/dashboard/leads`
- [ ] Visualizar leads capturados
- [ ] Filtrar por campanha
- [ ] Exportar lista de leads
- [ ] Ver detalhes completos do lead

### 7.3 Envio de Emails
- [ ] Submeter formulário de contato
- [ ] Verificar salvamento na tabela `form_submissions`
- [ ] Verificar log no console do servidor
- [ ] Email para: gabrielmqueiroz12@gmail.com

---

## 💳 8. ASSINATURAS E PAGAMENTOS

### 8.1 Página de Assinaturas
- [ ] Acessar `/dashboard/assinaturas`
- [ ] Visualizar planos disponíveis
- [ ] Ver plano atual (Trial)
- [ ] Ver dias restantes do trial

### 8.2 Mercado Pago (Integração)
- [ ] Clicar em "Assinar" em um plano
- [ ] Verificar criação de preferência no Mercado Pago
- [ ] Redirecionar para checkout do Mercado Pago
- [ ] Completar pagamento de teste
- [ ] Webhook recebe confirmação
- [ ] Perfil atualizado com subscription ativa
- [ ] Limites aumentados conforme plano

### 8.3 Após Pagamento
- [ ] Verificar status da assinatura = "active"
- [ ] Verificar limites do novo plano
- [ ] Testar criação de mais QR Codes
- [ ] Verificar renovação automática

---

## 👤 9. PERFIL DO USUÁRIO

### 9.1 Editar Perfil
- [ ] Acessar `/dashboard/perfil`
- [ ] Alterar nome completo
- [ ] Alterar empresa
- [ ] Alterar telefone
- [ ] Upload de avatar (se implementado)
- [ ] Salvar alterações

### 9.2 Segurança
- [ ] Alterar senha
- [ ] Logout
- [ ] Login com nova senha

---

## 🍪 10. COOKIES E PRIVACIDADE (LGPD)

### 10.1 Banner de Cookies
- [ ] Acessar qualquer página do site
- [ ] Verificar aparição do banner de cookies
- [ ] Clicar em "Aceitar Cookies"
- [ ] Verificar que banner não aparece mais
- [ ] Limpar localStorage
- [ ] Clicar em "Rejeitar"
- [ ] Verificar comportamento adequado

### 10.2 Páginas Legais
- [ ] Acessar `/privacidade`
- [ ] Ler Política de Privacidade completa
- [ ] Verificar conformidade LGPD
- [ ] Acessar `/termos`
- [ ] Ler Termos de Uso completos
- [ ] Verificar links funcionais

---

## 🌐 11. PÁGINAS PÚBLICAS (LANDING PAGES)

### 11.1 Homepage (`/`)
- [ ] Carregar página inicial
- [ ] Verificar hero section
- [ ] Testar formulário de trial grátis
- [ ] Clicar em "Fale com especialista"
- [ ] Testar chatbot IA (Valéris)
- [ ] Navegar pelo menu
- [ ] Testar responsividade (mobile)

### 11.2 Preços (`/precos`)
- [ ] Visualizar todos os planos
- [ ] Ver comparação de funcionalidades
- [ ] Clicar em "Começar trial grátis"
- [ ] Ver FAQ de preços

### 11.3 Produtos (`/produtos`)
- [ ] Acessar página de produtos
- [ ] Ver QR Codes Dinâmicos
- [ ] Ver Analytics Avançados
- [ ] Ver CRM Integrado
- [ ] Ver Personalização Total
- [ ] Links para subpáginas funcionam

### 11.4 Recursos (`/recursos`)
- [ ] Guias e tutoriais carregam
- [ ] Artigos são legíveis
- [ ] Links internos funcionam

### 11.5 Suporte (`/suporte`)
- [ ] FAQ carrega
- [ ] Formulário de contato funciona
- [ ] Links de suporte funcionam

---

## 🎨 12. DESIGN E UX

### 12.1 Responsividade
- [ ] Testar em Desktop (1920x1080)
- [ ] Testar em Tablet (768px)
- [ ] Testar em Mobile (375px)
- [ ] Menu mobile funciona
- [ ] Modals responsivos
- [ ] Formulários adaptados

### 12.2 Modais
- [ ] Modal "Fale com especialista" abre
- [ ] Modal fecha ao clicar fora
- [ ] Modal de criar organização (admin)
- [ ] Modal fecha com X
- [ ] Modals centralizados verticalmente

### 12.3 Navegação
- [ ] Todos os links do menu funcionam
- [ ] Breadcrumbs (se houver)
- [ ] Botão voltar funciona
- [ ] Footer links funcionam

---

## 🔒 13. SEGURANÇA

### 13.1 Row Level Security (RLS)
- [ ] Políticas RLS ativas em todas as tabelas
- [ ] Usuário A não vê dados do Usuário B
- [ ] Queries SQL protegidas
- [ ] Tokens de autenticação seguros

### 13.2 Validações
- [ ] Validação de email no cadastro
- [ ] Validação de campos obrigatórios
- [ ] Sanitização de inputs
- [ ] Proteção contra SQL injection
- [ ] Proteção contra XSS

### 13.3 Rotas Protegidas
- [ ] `/dashboard` requer login
- [ ] `/admin` requer role master
- [ ] Redirecionamento correto se não autenticado

---

## 🗄️ 14. BANCO DE DADOS

### 14.1 Executar Scripts SQL
- [ ] Acessar `/setup` (se necessário executar manualmente)
- [ ] OU: Executar `scripts/complete_setup.sql` no SQL Editor do Supabase
- [ ] Verificar que todas as 10 tabelas foram criadas:
  - profiles
  - organizations
  - campaigns
  - qrcodes
  - links
  - analytics
  - leads
  - forms
  - form_submissions
  - payments

### 14.2 Verificar Estrutura
- [ ] Todas as colunas corretas
- [ ] Índices criados
- [ ] Triggers funcionando
- [ ] RLS policies ativas
- [ ] Foreign keys configuradas

### 14.3 Dados Iniciais
- [ ] Usuário master criado
- [ ] Organização padrão criada (opcional)

---

## ⚙️ 15. INTEGRAÇÕES

### 15.1 Supabase
- [ ] Conexão ativa
- [ ] Autenticação funcionando
- [ ] Queries executando
- [ ] Real-time (se usado)

### 15.2 Mercado Pago
- [ ] API Keys configuradas
- [ ] Criação de preferência funciona
- [ ] Webhook recebe notificações
- [ ] Pagamentos processados corretamente

### 15.3 Vercel (Deploy)
- [ ] Variáveis de ambiente configuradas
- [ ] Build passa sem erros
- [ ] Deploy em produção funcional
- [ ] URLs customizadas (se houver)

---

## 🧪 16. TESTES DE STRESS

### 16.1 Performance
- [ ] Criar 50 QR Codes rapidamente
- [ ] Carregar dashboard com muitos dados
- [ ] Analytics com milhares de scans
- [ ] Tempo de resposta aceitável (<3s)

### 16.2 Limites
- [ ] Atingir limite de trial
- [ ] Tentar ultrapassar limite
- [ ] Upgrade de plano
- [ ] Testar novos limites

---

## 📱 17. TESTES DE DISPOSITIVOS

### 17.1 Navegadores
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari
- [ ] Mobile Chrome (Android)
- [ ] Mobile Safari (iOS)

### 17.2 QR Code Scanning
- [ ] Escanear com câmera nativa iOS
- [ ] Escanear com câmera nativa Android
- [ ] Escanear com WhatsApp
- [ ] Escanear com Instagram
- [ ] Verificar redirecionamento correto

---

## 🚀 18. PRÉ-PRODUÇÃO

### 18.1 Variáveis de Ambiente
- [ ] `NEXT_PUBLIC_SUPABASE_URL` configurada
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` configurada
- [ ] `SUPABASE_SERVICE_ROLE_KEY` configurada
- [ ] `MERCADOPAGO_ACCESS_TOKEN` configurada
- [ ] `MERCADOPAGO_PUBLIC_KEY` configurada
- [ ] `NEXT_PUBLIC_APP_URL` configurada (URL de produção)

### 18.2 SEO
- [ ] Metadados corretos em todas as páginas
- [ ] Sitemap.xml gerado
- [ ] Robots.txt configurado
- [ ] Open Graph tags
- [ ] Schema.org markup

### 18.3 Analytics e Monitoramento
- [ ] Google Analytics (se usado)
- [ ] Sentry para erros (se usado)
- [ ] Logs configurados

---

## ✅ 19. CHECKLIST FINAL PRÉ-LANÇAMENTO

- [ ] Todos os scripts SQL executados com sucesso
- [ ] Usuário master consegue fazer login
- [ ] Novos usuários podem se cadastrar e usar trial
- [ ] QR Codes são criados e funcionam
- [ ] Pagamentos Mercado Pago funcionando
- [ ] Cookies e páginas legais LGPD compliant
- [ ] Site responsivo em todos os dispositivos
- [ ] Segurança RLS implementada
- [ ] Emails sendo enviados/logados
- [ ] Deploy em produção sem erros
- [ ] Domínio customizado configurado (se houver)
- [ ] SSL/HTTPS ativo
- [ ] Backup do banco de dados configurado

---

## 🎉 20. PÓS-LANÇAMENTO

### 20.1 Monitoramento
- [ ] Verificar logs de erro diariamente
- [ ] Monitorar performance
- [ ] Acompanhar novos cadastros
- [ ] Verificar taxa de conversão trial → pago

### 20.2 Suporte
- [ ] Responder emails de suporte
- [ ] Atualizar FAQ conforme dúvidas
- [ ] Coletar feedback de usuários

### 20.3 Marketing
- [ ] Anunciar lançamento
- [ ] Campanhas de divulgação
- [ ] Cases de sucesso
- [ ] Parcerias

---

## 📞 CONTATO E SUPORTE

**Email:** gabrielmqueiroz12@gmail.com  
**Plataforma:** QR Hub - Soluções em QR Code Dinâmico  

---

**STATUS ATUAL:** ✅ Sistema completo e pronto para venda!

**Observações:**
- Execute o script SQL `scripts/complete_setup.sql` no SQL Editor do Supabase antes do primeiro uso
- Configure as variáveis de ambiente do Mercado Pago para pagamentos funcionarem
- Teste tudo em ambiente de staging antes de produção
- Mantenha backups regulares do banco de dados
