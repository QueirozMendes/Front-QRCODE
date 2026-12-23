# Avisos por e-mail para o responsável pela QRFlow

Destinatário exclusivo: `gabrielmqueiroz12@gmail.com`. Remetente e transporte reutilizam `lib/gmail.ts` (Zoho quando configurado, Gmail como alternativa existente).

Habilitação: `OWNER_EMAIL_ALERTS_ENABLED=true` na configuração privada da aplicação. Desabilitado por padrão, inclusive nos testes HTTP e ambientes de verificação.

Eventos: mensagem de cliente salva no suporte; novo cadastro pelo site; nova conta criada pelo Google; conta criada pela administração. Login de conta existente, cadastro recusado e resposta do CEO não geram aviso. Cadastros e mensagens antigos não são reenviados.

O aviso contém nome/e-mail do novo usuário ou remetente e uma prévia de até 500 caracteres da mensagem, mais o link fixo para o painel administrativo. Não inclui senhas, tokens, documentos ou anexos. Dados do usuário são escapados no HTML e não controlam destinatário, assunto ou URL do painel.

O envio é aguardado após a gravação. Aceite SMTP é verificado; falha do serviço de e-mail fica registrada como `[owner-email-alert] delivery failed`, sem impedir o cadastro ou salvar novamente a mensagem. Não existe fila persistente de retentativa nesta implementação. Aceite SMTP não comprova entrega na caixa; verificar spam/rejeições no provedor quando necessário.

Sem tabelas, migrações, endpoints públicos ou novas credenciais. Para interromper os avisos, definir a flag como `false` e recriar somente o serviço da aplicação. Configuração anterior, imagem e banco devem ser preservados antes da publicação.

Testes: `node --test tests/owner-email-alerts.test.cjs`. Cobrem destinatário exclusivo, escape, limite de prévia, falha SMTP, cadastro duplicado/falho, novo cadastro versus login Google, mensagens versus respostas do CEO e ausência de credenciais nos avisos.
