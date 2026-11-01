# 🚀 Instruções de Setup do QR Flow

## ⚠️ IMPORTANTE: Execute estas etapas ANTES de usar o sistema

O erro "Erro ao salvar campanha" acontece porque o banco de dados ainda não foi configurado.

---

## 📋 Passo 1: Executar Script SQL no Supabase

### 1.1 Acesse o Supabase Dashboard
1. Vá para: https://supabase.com/dashboard
2. Faça login com sua conta
3. Selecione o projeto: **supabase-hub-qr** (ID: wnniyfnespjjsbgphcfj)

### 1.2 Abra o SQL Editor
1. No menu lateral, clique em **SQL Editor**
2. Clique em **New query** (+ New query)

### 1.3 Execute o Script Completo
1. Abra o arquivo: `scripts/EXECUTAR_PRIMEIRO.sql`
2. **COPIE TODO O CONTEÚDO** do arquivo (são ~400 linhas)
3. **COLE NO SQL EDITOR** do Supabase
4. Clique em **RUN** (botão verde no canto inferior direito)
5. Aguarde a execução (pode levar 10-30 segundos)

### 1.4 Verifique o Sucesso
Você deve ver uma mensagem de sucesso no canto inferior:
```
Success. No rows returned
```

Se aparecer algum erro, **NÃO PROSSIGA**. Copie o erro e me envie para corrigir.

---

## 📋 Passo 2: Configurar Variáveis de Ambiente

### 2.1 Variáveis Já Configuradas ✅
As seguintes variáveis já estão configuradas no projeto:
- ✅ `NEXT_PUBLIC_SUPABASE_URL`
- ✅ `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- ✅ `SUPABASE_SERVICE_ROLE_KEY`
- ✅ `POSTGRES_URL` e outras do banco

### 2.2 Variáveis que Você Precisa Adicionar

Adicione estas variáveis na seção **Vars** do v0 ou no arquivo `.env.local`:

```env
# Email de suporte (use seu email enquanto não tiver domínio)
NEXT_PUBLIC_SUPPORT_EMAIL=gabrielmqueiroz12@gmail.com

# URL do app (quando hospedar, troque pela URL real)
NEXT_PUBLIC_APP_URL=https://qrflow.com.br

# Mercado Pago (pegue suas credenciais em: https://www.mercadopago.com.br/developers)
MERCADOPAGO_ACCESS_TOKEN=seu_token_aqui
MERCADOPAGO_PUBLIC_KEY=sua_public_key_aqui
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=sua_public_key_aqui
```

---

## 📋 Passo 3: Testar o Sistema

### 3.1 Fazer Login
1. Acesse: `/login`
2. Use uma conta de teste autorizada. Nunca armazene senhas reais em documentação ou no repositório.

### 3.2 Criar Primeira Campanha
1. Vá para: **Criar QR Code**
2. Preencha:
   - Nome da Campanha: `Teste`
   - URL de Destino: `https://google.com`
3. Clique em **Gerar QR Code**
4. Clique em **Salvar Campanha**

**Se funcionar:** ✅ Banco de dados configurado com sucesso!
**Se der erro:** ❌ Me envie a mensagem de erro exata.

---

## 📋 Passo 4: Registrar Domínio (Futuro)

Quando estiver pronto para produção:

1. **Registre o domínio:** qrflow.com.br
   - Recomendações: Registro.br, Hostinger, GoDaddy

2. **Configure DNS:**
   - Aponte para a Vercel (onde o site será hospedado)
   - Siga: https://vercel.com/docs/custom-domains

3. **Configure Email Profissional:**
   - Recomendações: Google Workspace, Zoho Mail
   - Crie: suporte@qrflow.com.br
   - Atualize a variável: `NEXT_PUBLIC_SUPPORT_EMAIL`

4. **Configure Mercado Pago Produção:**
   - Troque as credenciais de TEST por PRODUÇÃO
   - Configure webhook URL no Mercado Pago

---

## 🆘 Problemas Comuns

### Erro: "relation does not exist"
**Solução:** Você não executou o script SQL. Volte ao Passo 1.

### Erro: "Failed to fetch"
**Solução:** Verifique se as variáveis de ambiente do Supabase estão corretas.

### Erro: "not authenticated"
**Solução:** Faça logout e login novamente.

### Erro ao criar usuário no cadastro
**Solução:** Verifique se o email já existe ou se as políticas RLS estão corretas.

---

## ✅ Checklist Final

Antes de considerar o sistema pronto para venda:

- [ ] Script SQL executado com sucesso
- [ ] Login funcionando
- [ ] Criação de campanhas funcionando
- [ ] QR Codes sendo gerados
- [ ] Analytics mostrando dados (após alguns scans)
- [ ] Formulário de contato enviando emails
- [ ] Página de preços carregando
- [ ] Sistema de cookies aparecendo
- [ ] Páginas de Privacidade e Termos acessíveis
- [ ] Mercado Pago configurado (teste primeiro)
- [ ] Domínio registrado e configurado
- [ ] Email profissional configurado

---

## 📞 Suporte

Se tiver problemas em qualquer etapa, me envie:
1. Print do erro completo
2. Console do navegador (F12 → Console)
3. Qual passo você estava fazendo

Vou ajudar a resolver! 🚀
