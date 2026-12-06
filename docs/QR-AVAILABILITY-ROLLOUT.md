# Implantação gradual

Esta branch inclui biblioteca isolada de verificações HEAD e teste estático. Nenhum agendamento, endpoint público, acesso ao banco ou alertas foram ativados.

- Apenas HTTP(S) público em portas 80/443; IPs literais e redes privadas são bloqueados.
- Fixar DNS por conexão, revalidar cada redirecionamento e limitar tempo e redirects.
- Bloquear IPv6 nesta primeira versão até revisão de faixa/egress.
- Um status HTTP não garante saúde funcional do destino; alguns servidores rejeitam HEAD.
- Antes de ativar: autorização, limites por usuário, rate limiting, concorrência, fila, auditoria, testes SSRF e revisão de rede.

Validar com node --test tests/qr-availability-policy.test.cjs, pnpm exec tsc --noEmit e pnpm build. Testes de rede devem ocorrer apenas em ambiente isolado e autorizado.
