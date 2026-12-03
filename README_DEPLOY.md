# QRFlow na Hostinger VPS

## Estado atual

A aplicação e o banco ativo estão na Hostinger. A publicação antiga no Replit
foi encerrada e confirmada como **Não publicado** em 01/11/2026. O Replit não
é necessário para instalar, compilar ou executar a aplicação.

| Ambiente | URL | Diretório na VPS |
| --- | --- | --- |
| Produção | https://qrflow.com.br | `/srv/qrflow-production` |
| Testes | https://staging.qrflow.com.br | `/srv/qrflow-staging` |

A implantação partiu do commit `fb8d2660d452992a3f2dc827e625b8c7f6949200`,
com os ajustes de compilação e staging agora versionados neste repositório.
Não foi configurado deploy automático: enviar um commit ao GitHub não modifica
sozinho a aplicação em execução.

## Compilação fora do Replit

Esta branch de integração usa Node.js 20/22, Next.js15 e pnpm10.26.1, fixado em `packageManager`. O lockfile canônico é `pnpm-lock.yaml`. O `package-lock.json` descreve a implantação anterior; não use npm ci para implantar esta branch. A produção ainda não foi atualizada para esta integração.

```bash
pnpm install --frozen-lockfile
pnpm exec tsc --noEmit
pnpm build
```

As dependências do WhatsApp incluem código hospedado no GitHub. No ambiente de
build da VPS, com Git e certificados CA instalados, as URLs SSH são resolvidas
por HTTPS para não exigir uma chave SSH:

```bash
git config --global url."https://github.com/".insteadOf ssh://git@github.com/
```

O Next.js gera `standalone` e usa um worker de compilação para reduzir o consumo
de memória na KVM1. Erros TypeScript bloqueiam o build desta integração. Lint continua fora do build; não considerar essa etapa validada.

Para empacotar o runtime, copie `.next/standalone`, `public` e `.next/static`
(este último para `.next/static` dentro do runtime). Execute:

```bash
HOSTNAME=0.0.0.0 PORT=5000 node server.js
```

`CLERK_PUBLISHABLE_KEY` deve existir durante o build: páginas de autenticação
são pré-renderizadas. `NEXT_PUBLIC_APP_URL` deve apontar para o ambiente correto.
As chaves privadas ficam somente no runtime.

## Isolamento e operação

- Produção: containers `qrflow-production-app-1`, `qrflow-production-db-1` e
  `qrflow-production-proxy-1`. PostgreSQL 18 em rede interna, sem porta pública.
- Banco ativo `qrflow_live`, usuário limitado `qrflow_prod_app`. O banco candidato
  `qrflow_production` foi preservado.
- Nginx do host recebe HTTPS e encaminha produção para `127.0.0.1:18081`;
  staging usa `127.0.0.1:18080`.
- A aplicação roda sem privilégios, com filesystem somente leitura e diretórios
  graváveis dedicados. As sessões WhatsApp usam armazenamento persistente.
- `compose.yaml`, `compose.app.yaml`, `nginx.conf` e os segredos de cada ambiente
  estão nos respectivos diretórios da VPS.
- Staging tem banco próprio, `QRFLOW_STAGING=1`, integrações externas bloqueadas
  e nenhuma cópia das credenciais de produção. A flag impede a restauração
  automática do WhatsApp; rede e proxy também precisam bloquear efeitos externos.
- Produção usa `QRFLOW_STAGING=0`.
- Fábula Viva permanece independente, com serviço `fabula-viva`, porta 3000 e
  PostgreSQL do host. Não reinicie esse serviço para operar a QRFlow.

Consulta de estado na VPS, sem imprimir credenciais:

```bash
cd /srv/qrflow-production
docker compose -f compose.yaml -f compose.app.yaml ps
```

Antes de uma nova implantação, faça backup, compile uma nova imagem e valide-a
em staging. Não execute novamente os scripts da migração inicial nem substitua
o banco ativo por uma cópia antiga. Use os dois arquivos Compose para operar
a aplicação; `compose.yaml` sozinho não descreve todos os serviços.

## Configurações privadas

As variáveis ficam em `secrets/app.env` na VPS. Nunca versionar valores reais:

- Banco/sessões: `DATABASE_URL`, `JWT_SECRET`, `SESSION_SECRET`.
- Google/Clerk: `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`.
- Pagamentos: `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`,
  `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN`.
- E-mail: `ZOHO_MAIL_USER`, `ZOHO_MAIL_PASSWORD`, `GMAIL_APP_PASSWORD`.
- Runtime: `NODE_ENV`, `HOSTNAME`, `PORT`, `NEXT_PUBLIC_APP_URL`, `QRFLOW_STAGING`.

O Compose de produção lê o arquivo com `format: raw` para preservar caracteres
como `$` nos tokens. Mantenha os arquivos privados com acesso restrito.
Não altere os segredos de sessão sem planejar a invalidação de logins e o impacto
na leitura das sessões WhatsApp criptografadas.

## Domínio, HTTPS e Google

O registro A de `qrflow.com.br` aponta para a VPS. MX, SPF, DKIM e CNAME de
autenticação foram preservados. Atualizações de código não exigem mudar o DNS.

O certificado usa Certbot, validação HTTP em `/var/www/qrflow-acme`,
`certbot.timer` e hook de validação/reload do Nginx. A simulação de renovação
passou após a troca de DNS.

O host encaminha `/api/__clerk/` para o Frontend API do Clerk, com validação TLS.
A configuração sensível fica em `/etc/nginx/snippets/qrflow-clerk-proxy.conf`,
com acesso restrito. Não publique esse arquivo nem a saída de `nginx -T`, que
imprime seu segredo. O proxy do host evita depender da rota `app/api/__clerk`,
cujo nome começa com underscore e não deve ser considerado uma rota pública
disponível do Next.js.

## Backup e reversão

- Backup final da origem: `backups/replit-final-20261031.dump` na produção.
- Contagens de todas as tabelas públicas comparadas sem diferenças antes de
  abrir o destino para novas gravações.
- Backup local diário às 06:17 UTC: `/etc/cron.d/qrflow-production-backup`,
  executando `/srv/qrflow-production/backup-production.sh`.
- Ainda é necessário manter uma cópia fora da VPS e testar sua restauração.
- O banco antigo foi deixado em somente leitura. Após novas gravações na VPS,
  voltar apenas o DNS ou liberar escrita na origem causa divergência. Qualquer
  reversão exige conciliar os dados antes de reabrir a origem.

O guia operacional privado está em `/srv/qrflow-production/README-MIGRACAO.md`.
Backups, dumps, credenciais e dados dos clientes não fazem parte do GitHub.

## Validação e pendências

Na migração foram verificados HTTPS público na VPS, saúde dos containers,
conexão com o banco, contagens das tabelas, autenticação SMTP Zoho e aceitação
das credenciais pelas APIs de Clerk, Mercado Pago e Asaas. Fábula Viva e staging
continuaram respondendo normalmente.

Ainda não foram concluídos:

- Login Google com credenciais de produção: a configuração disponível era de
  teste. Configurar para o domínio atual, sem dependência do Replit.
- Assinatura real de `MERCADOPAGO_WEBHOOK_SECRET`, ausente na configuração
  disponível. O webhook continua rejeitando avisos sem validação em produção.
- Teste completo com conta real, pagamento real e campanhas. Os testes da
  migração não efetuaram cobranças nem enviaram mensagens a clientes.

Essas integrações ainda não foram validadas de ponta a ponta.
