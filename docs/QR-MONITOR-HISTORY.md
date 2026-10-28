# Histórico de disponibilidade: proposta de implementação

Esta fase **não ativa monitoramento automático** nem executa a migração SQL.

## Modelo
- Uma verificação pertence a um usuário e a um QR Code, com resultado e horário.
- Não armazenar tokens, payloads de páginas ou conteúdos confidenciais.
- O banco deverá validar que o QR Code pertence ao usuário no momento da escrita; nunca confiar em user_id fornecido pelo navegador.
- Não incluir URL completa no log para evitar exposição de tokens em parâmetros.

## Antes de executar qualquer migração
1. Confirmar os tipos reais de qrcodes.id e de profiles.id no banco de homologação.
2. Criar backup e testar restauração.
3. Validar chaves estrangeiras, políticas de isolamento, índices e retenção.
4. Escrever API autenticada de histórico com paginação, filtro de proprietário e limite.
5. Criar worker privado para checagem com proteção SSRF completa e rate limiting.
6. Adicionar testes de isolamento entre usuários e rollback.
7. Publicar a funcionalidade no site comercial somente depois de disponível em produção.

O arquivo SQL é apenas um rascunho para revisão. Não o execute em produção.
