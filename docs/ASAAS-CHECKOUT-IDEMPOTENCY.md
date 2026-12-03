# Asaas checkout: implementação faseada

Esta branch **não ativa** a nova reserva de checkout em produção.
A tabela SQL é uma proposta. Nenhuma migração foi executada.

## Risco já encontrado
A API atual pode criar assinaturas repetidas por tentativas simultâneas ou por clique repetido enquanto o pagamento anterior ainda está pendente. A checagem de plano ativo não cobre esse caso.

## Sequência obrigatória
1. Validar tipos reais de profiles.id e o estado atual das assinaturas em homologação.
2. Criar backup e executar a migração proposta apenas em homologação.
3. Integrar reserva atômica ANTES de criar qualquer cobrança; uma reserva existente devolve conflito seguro.
4. Consultar/reconciliar o provedor antes de reabrir uma reserva travada. Não apagar reservas automaticamente após timeout: a cobrança pode ter sido criada no Asaas.
5. Adicionar vínculo de ID de assinatura e pagamento na base, com testes de eventos repetidos e concorrência.
6. Testar sandbox (Pix, boleto e cartão), renovação, webhook, reembolso e retorno do checkout.
7. Revisar migração de produção e ativar com rollback planejado.

**Não rodar teste de criação de pagamento com credenciais de produção.**
