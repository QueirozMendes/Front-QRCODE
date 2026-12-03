
# QRFlow

Plataforma full-stack para conectar campanhas físicas ao digital por meio de **QR Codes dinâmicos, captura de leads e métricas de acesso**.

Projeto de portfólio com uma aplicação real em evolução. O código reúne interface, APIs, persistência e integrações externas; a presença de uma integração no repositório não significa que ela esteja habilitada ou homologada.

## Funcionalidades implementadas

- Criação e personalização de QR Codes, destinos editáveis e redirecionamento por código curto.
- Organização de QR Codes e campanhas, links e pastas.
- Dashboard com métricas de acessos e scans.
- Formulários de captura de leads e CRM com pipelines e etapas.
- Cadastro, login por senha, sessões JWT e perfis de acesso.
- Interfaces de equipe, suporte e administração.
- Módulos de e-mail marketing, WhatsApp e assinaturas, dependentes de configuração própria e validação operacional.

A consolidação em revisão acrescenta diagnóstico de destinos, resumo de scans, atribuição de leads a QR Codes e proteções de integrações. Scans e leads atribuídos não equivalem a vendas comprovadas.

## Stack

| Camada | Tecnologias |
| --- | --- |
| Aplicação | Next.js App Router, React 18, TypeScript |
| Interface | Tailwind CSS 4, Radix UI, Lucide, Recharts |
| Formulários | React Hook Form e Zod |
| Dados | PostgreSQL via `pg`; SDKs Supabase em fluxos legados |
| Autenticação | bcrypt, JWT e cookie HTTP-only; Clerk como intermediário do login Google |
| QR Codes | `qrcode` e `qr-code-styling` |
| Integrações | Asaas, Mercado Pago, Nodemailer/SendGrid e Baileys |
| Validação | Node Test Runner, TypeScript, build Next.js e GitHub Actions |

**Versões por base:** a `main` inspecionada usa Next.js 14.2.35. A [consolidação para revisão](https://github.com/QueirozMendes/Front-QRCODE/tree/portfolio/consolidacao-validada-20261203) usa Next.js 15.5.28 e React 18.3.1, com pnpm 10.26.1. Consulte o `package.json` e o lockfile da branch utilizada.

## Arquitetura

```text
Navegador
  └─ React + componentes de interface + contextos de autenticação
      └─ Next.js App Router
          ├─ app/           páginas, dashboard e Route Handlers em app/api/
          ├─ components/    componentes de produto e interface
          ├─ lib/           autenticação, banco, QR Codes e integrações
          └─ PostgreSQL     perfis, campanhas, leads, scans e estado operacional
              └─ Serviços externos configurados no servidor
```

O login da aplicação mantém JWT próprio: Clerk participa somente da identidade Google. Rotas privadas verificam a sessão; consultas devem restringir os dados ao proprietário e validar permissões administrativas. Webhooks e processamento financeiro possuem requisitos separados de autenticação e idempotência.

`scripts/` contém receitas históricas de banco, enquanto `migrations/` na consolidação contém propostas de evolução. **Não há um instalador único de banco validado para todos os módulos. Não execute todos os arquivos SQL em sequência.**

## Executar localmente

Pré-requisitos: Git, Node.js 22.18.0 e pnpm 10.26.1. Os testes fiscais usam APIs experimentais do Node; o CI também verifica Node 24.

A `main` inspecionada tem divergência entre `package.json` e `pnpm-lock.yaml`, sem suíte de testes versionada. Para avaliar a base consolidada, use a branch de revisão:

```powershell
git clone https://github.com/QueirozMendes/Front-QRCODE.git
cd Front-QRCODE
git switch portfolio/consolidacao-validada-20261203
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Abra [http://localhost:5000](http://localhost:5000). Sem banco e provedores configurados, a avaliação fica limitada às páginas públicas; autenticação e dashboard precisam de um ambiente isolado.

### Ambiente de demonstração

Não há conta pública de demonstração nem banco de clientes distribuído com o projeto. O domínio comercial não deve ser usado como sandbox.

Para avaliar com segurança:

1. Use somente dados fictícios e um PostgreSQL separado, sem conexão com produção.
2. Copie `docs/homologation.env.example` da consolidação para `.env.local` e configure somente os serviços necessários.
3. Gere segredos locais exclusivos para `JWT_SECRET` e `SESSION_SECRET`. Nunca use chaves de exemplo.
4. Para integrações financeiras, mantenha `ASAAS_ENVIRONMENT=sandbox` e credenciais próprias de teste; deixe as flags experimentais desligadas.
5. Revise o esquema exigido pelas rotas antes de criar dados. Algumas rotas legadas executam DDL durante o uso.

`NEXT_PUBLIC_*` é exposto ao navegador: nunca coloque senhas, tokens privados ou chaves de servidor nessas variáveis. Não versione `.env.local`, backups, sessões WhatsApp ou exportações de clientes.

## Validação da consolidação

```powershell
corepack pnpm install --frozen-lockfile
node --test tests/*.test.cjs
corepack pnpm exec tsc --noEmit
corepack pnpm build
node scripts/smoke-integration.cjs
```

O teste PostgreSQL só roda com `FISCAL_TEST_DATABASE_URL` apontando para um banco descartável de testes; ele cria e remove seu próprio schema. Sem essa variável, esse teste é ignorado. Asaas e SMTP são simulados: sucesso nesses testes não comprova homologação real nem entrega de e-mail.

O build baixa a fonte Inter e exige acesso à rede. O empacotamento `standalone` também pode exigir permissão de symlink no Windows; o CI Linux deve confirmar o artefato completo. ESLint não é uma validação coberta pelo build atual.

## Recursos em desenvolvimento e limites

- Login Google: falta homologação real com configuração de teste autorizada.
- Checkout e contratos Asaas: faltam cenários completos de sandbox com Pix, boleto, cartão, concorrência, reconciliação e estorno.
- NFS-e automática: implementada na consolidação, **desligada por padrão** (`ASAAS_FISCAL_ENABLED=false`); depende de esquema revisado, configuração fiscal municipal, emissor único e homologação real.
- Histórico de disponibilidade: depende de tabela proposta e ativação explícita (`QRFLOW_MONITOR_HISTORY_ENABLED=false`).
- Automação fiscal, WhatsApp e e-mail exigem operação e monitoramento próprios. Aceite SMTP não garante entrega na caixa do destinatário.
- Isolamento autenticado de QR Codes, leads e dashboard na nova revisão ainda precisa de avaliação ponta a ponta com dados sintéticos.

Não foram incluídas screenshots: os anexos históricos ainda precisam de revisão de privacidade. Uma futura galeria deve usar dados fictícios e capturas verificadas.

## Estado do repositório

Os PRs [#30](https://github.com/QueirozMendes/Front-QRCODE/pull/30), [#31](https://github.com/QueirozMendes/Front-QRCODE/pull/31), [#32](https://github.com/QueirozMendes/Front-QRCODE/pull/32) e [#33](https://github.com/QueirozMendes/Front-QRCODE/pull/33) representam etapas sobrepostas. A branch de portfólio preserva os históricos de `main` e da integração fiscal para revisão conjunta; sua existência não significa aprovação para produção.

A atualização de portfólio não implanta VPS, não executa migrações de produção e não habilita cobranças ou emissão fiscal. Integrações de código devem seguir os checks da revisão e as pendências registradas no PR.
