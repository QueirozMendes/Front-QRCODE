# 🚀 Como Hospedar o QR Flow

## Opção 1: Deploy na Vercel (Recomendado)

### Por que Vercel?
- ✅ Gratuito para projetos Next.js
- ✅ Deploy automático do GitHub
- ✅ SSL/HTTPS grátis
- ✅ Edge Functions globais
- ✅ Domínio customizado fácil

### Passo a Passo:

#### 1. Criar conta na Vercel
1. Acesse: https://vercel.com/signup
2. Conecte sua conta do GitHub

#### 2. Importar o Projeto
1. No Dashboard da Vercel, clique em **"New Project"**
2. Selecione o repositório do QR Flow
3. Clique em **"Import"**

#### 3. Configurar Variáveis de Ambiente
Na tela de configuração, adicione TODAS estas variáveis:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=sua_url_aqui
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_key_aqui
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key_aqui

# App
NEXT_PUBLIC_SUPPORT_EMAIL=gabrielmqueiroz12@gmail.com
NEXT_PUBLIC_APP_URL=https://seu-dominio.vercel.app

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=seu_token_aqui
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=sua_public_key_aqui
```

#### 4. Deploy
1. Clique em **"Deploy"**
2. Aguarde 2-5 minutos
3. Seu site estará no ar! 🎉

#### 5. Configurar Domínio Customizado
1. Vá em **Settings → Domains**
2. Adicione: `qrflow.com.br`
3. Siga as instruções para configurar DNS
4. Aguarde propagação (até 48h)

---

## Opção 2: Deploy no GitHub Pages

**NÃO RECOMENDADO** - GitHub Pages não suporta API Routes do Next.js.

---

## Opção 3: VPS/Servidor Próprio

### Requisitos:
- Node.js 18+
- PM2 para gerenciar processos
- Nginx como proxy reverso

### Passos:
```bash
# 1. Clonar repositório
git clone seu-repositorio.git
cd qr-flow

# 2. Instalar dependências
npm install

# 3. Build
npm run build

# 4. Iniciar com PM2
pm2 start npm --name "qrflow" -- start

# 5. Configurar Nginx
# Criar arquivo: /etc/nginx/sites-available/qrflow
```

---

## 📊 Monitoramento

Após o deploy, monitore:
- **Vercel Analytics:** Acesso, performance
- **Supabase:** Uso do banco de dados
- **Google Analytics:** Conversões, usuários

---

## 🔒 Segurança

Checklist de segurança:
- [ ] HTTPS ativado
- [ ] Variáveis de ambiente não commitadas
- [ ] RLS ativado no Supabase
- [ ] Rate limiting configurado
- [ ] CORS configurado corretamente

---

## 💰 Custos Estimados

### Plano Gratuito (até 100 usuários/mês):
- Vercel: **Grátis**
- Supabase: **Grátis** (até 500MB)
- Domínio: **R$ 40/ano**
- **Total: ~R$ 3,33/mês**

### Plano Escalável (1000+ usuários/mês):
- Vercel Pro: **$20/mês**
- Supabase Pro: **$25/mês**
- Domínio: **R$ 40/ano**
- **Total: ~R$ 250/mês**

---

## 🎯 Próximos Passos

Depois do deploy:
1. ✅ Testar todas as funcionalidades
2. ✅ Configurar Google Analytics
3. ✅ Configurar Meta Pixel
4. ✅ Criar primeiras campanhas de marketing
5. ✅ Monitorar performance e erros

Boa sorte com as vendas! 🚀💰
