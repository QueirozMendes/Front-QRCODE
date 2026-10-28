# Evolução QRFlow: produto, confiabilidade e site público

Status: planejamento de implementação. Funcionalidades abaixo **não são promessas de disponibilidade atual**.

## Critérios de segurança antes de publicar
- Bloquear migrações destrutivas não revisadas: confirmar especialmente chatbot_messages.image_url, audio_url e source.
- Garantir backup e teste de restauração do PostgreSQL, rollback do release e segregação de produção/homologação.
- Confirmar gerenciador de instalação do deploy e versões pinadas; não contornar firewall de dependências.
- Remover segredos de arquivos versionados e planejar rotação com impacto em sessões.
- Validar smoke tests de QR Codes existentes, redirecionamento, autenticação, analytics, CRM, cobrança e webhooks.
- Instrumentar logs estruturados sem dados sensíveis; alertar quando redirecionamento ou cobrança falhar.

## Fase 1 — Confiabilidade (P0)
- Rotas de healthcheck diferenciadas para serviço e dependências, evitando vazamento de detalhes internos.
- Testes de integração isolados por banco de homologação, sem alteração de dados de clientes.
- Idempotência e auditoria para webhooks de pagamento e eventos de scans.
- Revisar limites por usuário/plano em uma única fonte de verdade.

## Fase 2 — Experiência e onboarding (P1)
- Checklist inicial: QR Code -> campanha -> formulário -> visualização de lead.
- Estados vazios, acessibilidade, responsividade e feedback de operação.
- Central de status dos QR Codes: URL indisponível, destino inválido, domínio próximo de expirar.

## Fase 3 — Conversão e CRM (P1)
- Relacionar scans, formulários, leads, campanhas e oportunidades com atribuição verificável.
- Funil com métricas de leitura, taxa de captura de lead e conversão para oportunidade.
- Histórico por lead e trilha de auditoria para movimentações.

## Fase 4 — Automações (P2)
- Editor de fluxos condicionado por permissões e planos.
- Fila, retries, limites, logs e idempotência de execução.
- Controle de consentimento e opt-out antes de acionar e-mail ou WhatsApp.

## Fase 5 — Insights e diferenciação (P2)
- Sugestões baseadas em dados reais e identificadas como estimativas.
- Relatórios comparativos por campanha e período.
- Somente publicar recursos white-label e integrações após testes reais.

## Site e SEO
- Inventariar features efetivamente disponíveis, em beta e planejadas.
- Atualizar páginas /produtos, /recursos, /precos e textos da home com capacidades verificadas.
- Remover alegações não comprovadas de avaliações, taxa de abertura, integrações, preços e conformidade absoluta.
- Gerar URLs canônicas, sitemap, metadados por página e dados estruturados coerentes com conteúdo visível.
- Conferir Search Console, indexação, Core Web Vitals e analytics antes/depois.
- Somente anunciar no site um recurso depois de passar testes de aceitação e estar publicado.

## Aceite de cada entrega
1. Testes unitários e de integração aprovados.
2. Verificação de tipos e build aprovados com validações habilitadas.
3. Teste de regressão de QR Codes já impressos e de cobranças em homologação.
4. Verificação de rollback e migração sem perda de dados.
5. SEO/comunicação atualizados para os recursos efetivamente liberados.
