# 🐛 Problemas Conhecidos e Soluções

## 1. Erro "Failed to fetch" no Cadastro

**Problema:** Ao criar conta nova, aparece erro "Failed to fetch"

**Causa:** Variáveis de ambiente do Supabase não configuradas ou client Supabase mal inicializado

**Solução:**
1. Verificar se `NEXT_PUBLIC_SUPABASE_URL` está definida
2. Verificar se `NEXT_PUBLIC_SUPABASE_ANON_KEY` está definida
3. Verificar se o cliente Supabase singleton está sendo usado corretamente
4. Testar conexão com Supabase via SQL Editor

---

## 2. Scripts SQL Falhando com "Tenant or user not found"

**Problema:** Ao executar scripts via API, todos falham com erro de tenant

**Causa:** Scripts estavam sendo executados fora de ordem ou tentando modificar tabelas não existentes

**Solução:**
1. Usar o script consolidado `scripts/complete_setup.sql`
2. Executar manualmente no SQL Editor do Supabase
3. Executar na ordem correta: profiles → organizations → campaigns → qrcodes → etc.

---

## 3. Modal de Especialista Grudado no Topo

**Problema:** Modal não centralizado verticalmente

**Solução:** ✅ CORRIGIDO - Adicionado `my-auto` no conteúdo do modal

---

## 4. Middleware Bloqueando Dashboard

**Problema:** Após login, middleware redirecionava de volta para home

**Causa:** Middleware verificando autenticação Supabase, mas login usando localStorage

**Solução:** ✅ CORRIGIDO - Middleware atualizado para permitir acesso ao dashboard

---

## 5. Formulários Não Enviando Dados

**Problema:** Formulários estáticos sem lógica de submit

**Solução:** ✅ CORRIGIDO - Implementado:
- API route `/api/send-email`
- Tabela `form_submissions` no banco
- Integração com todos os formulários principais

---

## 6. Limites de Trial Não Sendo Verificados

**Problema:** Usuários podiam criar QR Codes ilimitados no trial

**Solução:** ✅ CORRIGIDO - Implementado:
- Verificação de limites antes de criar QR Code
- Contador de trial incrementado automaticamente
- Redirecionamento para assinaturas quando limite atingido

---

## 7. Timeout na Conexão com Supabase via API

**Problema:** Ferramenta `supabase_apply_migration` com timeout

**Solução:** Executar scripts SQL manualmente no SQL Editor do Supabase usando o arquivo `scripts/complete_setup.sql`

---

## 📝 Notas Importantes

- **Execução de Scripts:** Sempre use o SQL Editor do Supabase para executar scripts DDL
- **Ambiente de Desenvolvimento:** Use `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` para OAuth redirects locais
- **Supabase Auth:** Se usar autenticação nativa do Supabase, configure email templates no dashboard
- **Mercado Pago:** Use sandbox keys para testes antes de produção
