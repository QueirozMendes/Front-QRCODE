# Configuração do Mercado Pago

Este documento explica como configurar o Mercado Pago no sistema QR Hub.

## Passo 1: Criar uma Conta no Mercado Pago

1. Acesse [https://www.mercadopago.com.br](https://www.mercadopago.com.br)
2. Crie uma conta ou faça login
3. Complete o processo de verificação da conta

## Passo 2: Obter as Credenciais

1. Acesse o [Painel de Desenvolvedores](https://www.mercadopago.com.br/developers/panel)
2. Clique em "Suas aplicações"
3. Crie uma nova aplicação ou selecione uma existente
4. Vá até a seção "Credenciais"
5. Você verá duas opções:
   - **Credenciais de teste**: Para desenvolvimento
   - **Credenciais de produção**: Para ambiente real

### Para Desenvolvimento (Teste)

Use as credenciais de teste primeiro:

\`\`\`env
MERCADOPAGO_ACCESS_TOKEN=TEST-1234567890-XXXXXX-XXXXXXXXXXXX
MERCADOPAGO_PUBLIC_KEY=TEST-xxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx
\`\`\`

### Para Produção

Depois de testar tudo, mude para as credenciais de produção:

\`\`\`env
MERCADOPAGO_ACCESS_TOKEN=APP_USR-1234567890-XXXXXX-XXXXXXXXXXXX
MERCADOPAGO_PUBLIC_KEY=APP_USR-xxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx
\`\`\`

## Passo 3: Configurar Variáveis de Ambiente

Adicione as variáveis no arquivo `.env.local`:

\`\`\`env
MERCADOPAGO_ACCESS_TOKEN=seu_access_token_aqui
MERCADOPAGO_PUBLIC_KEY=seu_public_key_aqui
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

**Importante**: No ambiente de produção (Vercel), adicione a URL real:
\`\`\`env
NEXT_PUBLIC_APP_URL=https://seu-dominio.com.br
\`\`\`

## Passo 4: Configurar Webhooks

Os webhooks permitem que o Mercado Pago notifique seu sistema sobre mudanças nos pagamentos.

1. No painel do Mercado Pago, vá em "Webhooks"
2. Adicione uma nova URL de notificação:
   - **Desenvolvimento**: `https://seu-dominio-ngrok.ngrok.io/api/webhooks/mercadopago`
   - **Produção**: `https://seu-dominio.com.br/api/webhooks/mercadopago`
3. Selecione os eventos que deseja receber:
   - ✅ `payment`
   - ✅ `merchant_order`

## Passo 5: Testar o Sistema

### Cartões de Teste

Para testar pagamentos, use estes cartões de teste:

**Aprovado:**
- Número: `5031 4332 1540 6351`
- CVV: Qualquer número de 3 dígitos
- Validade: Qualquer data futura

**Recusado:**
- Número: `5031 7557 3453 0604`
- CVV: Qualquer número de 3 dígitos
- Validade: Qualquer data futura

**Pendente:**
- Número: `5031 4332 1540 6351`
- CVV: Qualquer número de 3 dígitos
- Validade: Qualquer data futura
- Nome: `APRO` para aprovado, `OTHE` para pendente

## Passo 6: Como Funciona o Fluxo

1. **Usuário seleciona um plano** na página `/dashboard/assinaturas`
2. **Sistema cria uma preferência** via API do Mercado Pago
3. **Usuário é redirecionado** para o checkout do Mercado Pago
4. **Pagamento é processado** pelo Mercado Pago
5. **Webhook notifica** o sistema sobre o status do pagamento
6. **Sistema atualiza** a assinatura do usuário automaticamente
7. **Usuário recebe notificação** no dashboard

## Troubleshooting

### Webhook não está funcionando

1. Verifique se a URL está acessível publicamente
2. Use ferramentas como [ngrok](https://ngrok.com) para desenvolvimento local
3. Verifique os logs do webhook no painel do Mercado Pago

### Pagamento não atualiza a assinatura

1. Verifique os logs do servidor na rota `/api/webhooks/mercadopago`
2. Confirme que o `SUPABASE_SERVICE_ROLE_KEY` está configurado
3. Verifique se o script SQL `014_add_mercadopago_fields.sql` foi executado

### Erro ao criar preferência

1. Verifique se o `MERCADOPAGO_ACCESS_TOKEN` está correto
2. Confirme que não é um token expirado
3. Verifique se o token tem as permissões necessárias

## Segurança

- ⚠️ **NUNCA** exponha suas credenciais de produção
- ⚠️ **NUNCA** commite o arquivo `.env.local` no Git
- ✅ Use variáveis de ambiente no Vercel para produção
- ✅ Mantenha os tokens seguros e rotacione periodicamente

## Suporte

Para mais informações, consulte a [documentação oficial do Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs).
