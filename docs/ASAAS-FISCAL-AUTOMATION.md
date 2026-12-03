# QRFlow — NFS-e após pagamento confirmado (proposta de homologação)

## Investigação

Base: PR #30, `feature/asaas-outbox-webhook-sandbox-20261101`, commit
`2d0648335f684b3d454b179f6e9cbdd4b0db0d6d`. PR separado com essa base para preservar
as migrações/branches anteriores; o conflito do PR #30 com `main` continua independente.

O botão Documentos do CEO usa `app/api/admin/documents/route.ts` e
`lib/documents.ts`: gera recibo/fatura e contrato com jsPDF e envia por
`lib/gmail.ts`. O recibo informa expressamente que **não substitui NFS-e**.
Não havia emissor fiscal nesse caminho. A rotina manual permanece disponível;
a nova seção do CEO acompanha notas fiscais reais do Asaas e agenda reenvios.

## Fluxo e garantias

- Webhook exige `ASAAS_WEBHOOK_TOKEN` em todos os ambientes e consulta o pagamento na
  API sem cache antes de qualquer ação. A fila fiscal é persistida antes da deduplicação
  de ativação; uma falha na fila retorna 500 e o replay não reaplica a assinatura já ativada.
- Chave primária `(environment,payment_id)` absorve eventos repetidos ou fora de ordem,
  incluindo `PAYMENT_CONFIRMED` seguido de `PAYMENT_RECEIVED`. Não depende da ordem nem
  do ID de evento. Meses diferentes têm payment IDs diferentes, portanto notas diferentes.
- Boleto/cartão: `CONFIRMED` ou `RECEIVED` na API. `AUTHORIZED` e análise de risco não
  bastam. Pix: somente `RECEIVED`, porque `CONFIRMED` pode indicar bloqueio cautelar.
  Dinheiro, método desconhecido, exclusão e reembolso são recusados para emissão automática.
- Worker consulta novamente pagamento, referência, CPF/CNPJ do perfil e cliente Asaas.
  Usa valor efetivo do pagamento, sem criar/alterar cobrança ou recalcular pelo plano atual.
- Lock PostgreSQL por ambiente/pagamento serializa workers e reenvio manual. Não há
  transação aberta durante HTTP/SMTP; o lock de sessão é mantido até o fim e liberado.
- Consulta notas já vinculadas à cobrança, inclusive manuais/automáticas. Havendo mais
  de uma, divergência, erro ou cancelamento: revisão, sem emitir substituta.
- Persiste `creating` ANTES do único POST `/invoices`. Timeout, crash ou resposta perdida:
  próxima tentativa apenas reconcilia. Sem nota localizada, `needs_review`; nunca outro
  POST automático. Isso pode exigir intervenção mesmo se o POST não chegou ao Asaas.
- `AUTHORIZED` é necessário antes do email; agendamento não equivale à emissão. Eventos
  `INVOICE_*` autenticados consultam a nota na API e antecipam a próxima conferência.
- Email usa o remetente SMTP existente e anexa PDF autorizado, com limite de 10 MiB,
  timeout, HTTPS, hosts Asaas explícitos, sem redirects e assinatura `%PDF-` verificada.
  CDN/host diferente deve ser homologado e incluído explicitamente antes do uso.
- Falha SMTP/download mantém a mesma invoice_id em `email_pending`. Retentativa em cinco
  minutos; CEO pode agendar reenvio da mesma nota. O worker reconfirma estado no Asaas.
- SMTP oferece entrega pelo menos uma vez: se o servidor aceitar o email e a conexão ou
  gravação final falhar, poderá ocorrer email repetido, sempre com a mesma NFS-e. Aceitação
  SMTP não comprova chegada à caixa de entrada; monitorar bounces no provedor.

## Habilitação somente após homologação

Nenhum deploy, migração de produção ou chamada real de emissão é parte deste PR.
Por padrão `ASAAS_FISCAL_ENABLED` está desligado; o webhook não exige a tabela nova
nessa condição. Não habilitar antes de aplicar/revisar a migração em ambiente de teste.

1. Revisar `migrations/proposed_asaas_fiscal_jobs.sql` em banco descartável, executar o
   teste PostgreSQL e conferir restauração/rollback em staging. Não rodar SQL de propostas
   anteriores em produção junto com esta alteração.
2. Configurar `ASAAS_ENVIRONMENT=sandbox`, chave Sandbox, token webhook e dados fiscais
   reais da empresa no Asaas. Confirmar suporte municipal, certificado, serviço, regime,
   tributos, cadastro de tomador e regras fiscais com o responsável pela configuração.
3. Definir `ASAAS_FISCAL_TEMPLATE_JSON`: objeto com `serviceDescription`, `observations`,
   `municipalServiceName`, `municipalServiceId` ou `municipalServiceCode`, `deductions`
   numérico e `taxes` conforme município/regime. Não há alíquotas padrão no código.
   Campos extras de configuração não podem sobrescrever cliente, cobrança, valor ou data.
4. Garantir **um único emissor por cobrança**: desabilitar emissão automática concorrente
   do Asaas/assinatura/outro sistema durante o piloto. A chave externa é correlação,
   não uma garantia de idempotência fornecida pelo Asaas. Locks locais não controlam
   operadores externos emitindo simultaneamente. Conferir notas já emitidas antes do piloto.
5. Definir segredo separado `ASAAS_FISCAL_WORKER_TOKEN`, SMTP de homologação e
   `ASAAS_FISCAL_ENABLED=true`. Agendar POST autenticado a `/api/internal/asaas-fiscal`
   a cada minuto com `Authorization: Bearer <segredo>`. Lote máximo de dez; ajustar
   frequência/capacidade após medir duração. O PR não instala cron na VPS.
6. Cadastrar eventos de pagamento e `INVOICE_*` no webhook existente. Confirmar os três
   meios de pagamento em Sandbox, repetição/concorrência dos eventos, timeout de emissão,
   autorização assíncrona, falha SMTP e reenvio pelo CEO. Conferir o PDF recebido na caixa.
7. Alertar para `needs_review`, pendências antigas e falhas sucessivas. A seção do CEO
   mostra as últimas 100 entradas, estados e códigos de erro. Ela não substitui alerta
   operacional. Banco/HTTP inválido aparece em `last_error`; não armazena corpo do provedor.
8. Conciliar mudanças com `main` e obter CI/build/homologação aprovados antes de release.
   Produção exige configuração própria e execução controlada posterior; não copiar chaves
   Sandbox. Para interromper, desligar flag e cron; preservar tabela e notas existentes.

`needs_review`: consultar cobrança/notas no Asaas e reconciliar registro com evidência.
Não limpar invoice_id, apagar trabalho ou retornar `creating` para `pending` como forma
rotineira de retry: isso remove a barreira contra emissão duplicada. Nota com erro ou
cancelada requer decisão fiscal; o sistema não cancela nem reemite automaticamente.

## Verificação

- `node --test tests/*.test.cjs` (Node 24): políticas, estados, falhas, autenticação,
  autorização CEO, payload falsificado, indisponibilidade da fila e dedupe de ativação.
- `FISCAL_TEST_DATABASE_URL=<banco descartável> node --test tests/asaas-fiscal-db.test.cjs`:
  migração real, unicidade, locks/concorrência, POST aceito com resposta perdida, autorização,
  falha SMTP e reenvio. Asaas e SMTP simulados; nunca usar URL de produção nesse teste.
- `.github/workflows/asaas-fiscal.yml` provisiona PostgreSQL 16 isolado no CI. Nenhum segredo
  Asaas/SMTP real é usado. A validação geral continua incluindo TypeScript e build.
- Integração real com Asaas/prefeitura/SMTP depende das credenciais e da homologação acima.

## Referências oficiais consultadas

- https://docs.asaas.com/docs/webhook-para-cobrancas
- https://docs.asaas.com/reference/criar-nova-cobranca (Pix CONFIRMED/bloqueio cautelar)
- https://docs.asaas.com/reference/agendar-nota-fiscal
- https://docs.asaas.com/reference/listar-notas-fiscais
- https://docs.asaas.com/docs/webhook-para-notas-fiscais
