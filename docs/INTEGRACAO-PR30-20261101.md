# Integração PR #30 — 01/11/2026

## Fontes preservadas
- Main remota: 8410b1c07063279f6822498908b59519e3d4bf19.
- Branch consolidada: feature/asaas-outbox-webhook-sandbox-20261101, 2d0648335f684b3d454b179f6e9cbdd4b0db0d6d.
- Branch de integração: integration/qrflow-pr30-20261101.
- Backup local completo em outputs/integration-backup-20261101, fora do repositório: bundle Git e HEAD anterior. Nenhum dado de produção foi acessado ou alterado.

## Reconciliação
- Preservados os históricos de ambas as branches, sem sobrescrever main.
- Next 15: serverExternalPackages, standalone, CPU de build limitada a1 e erros TypeScript não ocultados.
- Removida leitura de isLoaded, ausente no retorno useSignIn da versão Clerk instalada; mantidos tratamento de erro, timeout e callback na mesma origem.
- Rota Clerk renomeada para app/api/%5F%5Fclerk: pastas iniciadas por underscore são privadas no App Router. URL pública continua /api/__clerk.
- CI recebe smoke HTTP local após build, sem credenciais ou conexão ao banco.

## Verificações locais
- Instalação: pnpm10.26.1 install --frozen-lockfile concluído. Scripts de dependências não aprovados pelo pnpm permaneceram bloqueados.
- Testes existentes:30 passaram,0 falhas. São predominantemente verificações estáticas, não validação financeira ou de login real.
- TypeScript: tsc --noEmit passou.
- Smoke de runtime:12 verificações HTTP passaram. Home/login/cadastro/health respondem200; APIs privadas de QR Codes, leads e dashboard retornam401; pagamentos sem configuração retornam503; proxy Clerk existe e falha fechado sem segredo (500).
- Next15 compilou e gerou168 páginas, mas o empacotamento standalone no Windows falhou com EPERM ao criar symlink. Build completo ainda precisa ser aprovado em Linux; não desabilitar standalone para esconder esse problema.

## Homologação pendente — bloqueia merge/deploy
- Preparar banco PostgreSQL separado com dados sintéticos; validar esquema e migrações propostas apenas nesse banco, com backup. Não aplicar SQL em produção.
- Validar login Google real com conta de teste e configuração Clerk autorizada para homologação. Não substituir autenticação própria JWT e senhas por Clerk.
- Validar criação, leitura e redirecionamento de QR Codes, captura/listagem de leads e métricas do dashboard autenticado nesse banco.
- Configurar conta e chave Asaas Sandbox, token de webhook exclusivo e ASAAS_ENVIRONMENT=sandbox; testar Pix/boleto/cartão, duplicidade, eventos repetidos, contrato, reconciliação e estorno com dados de teste.
- ASAAS_CHECKOUT_INTENTS_ENABLED e ASAAS_CONTRACT_OUTBOX_ENABLED ficam false por padrão; só habilitar explicitamente em homologação após revisão de esquema.
- Revisar DDL executado em runtime (por exemplo ensureDeletedAtColumn) antes de qualquer homologação com banco e, principalmente, antes do deploy.
- Confirmar backup recente de produção e imagem anterior saudável para rollback. Não restaurar snapshot antigo por cima de novas gravações.

Nenhum merge na main, deploy na VPS, cobrança, envio de campanha ou migração de produção foi realizado nesta integração.

## CI Linux
O pipeline https://github.com/QueirozMendes/Front-QRCODE/actions/runs/41305039765 aprovou instalacao frozen, TypeScript, build standalone,30 testes e12 smoke HTTP para9acffb4. O EPERM local era especifico do Windows; nao foi necessario remover standalone. Revisoes posteriores devem ter seus proprios checks aprovados antes do merge.

O modelo docs/homologation.env.example nao e um ambiente ja provisionado: faltam banco isolado e credenciais de teste. O script post-merge passa a respeitar pnpm frozen; nao usar a receita npm da imagem antiga da VPS para esta integracao Next15.
