# Integração — Telegram

## Opção inicial
Telegram Bot API para atendimento iniciado pelo usuário ou em contextos onde o bot esteja autorizado.

## Capacidades a validar
- Receber e enviar mensagens.
- Identificar bot e chat.
- Tratar mídia.
- Webhooks ou long polling.
- Associação inequívoca do bot ao cliente.
- Limites de envio e tratamento de erros.

## Limitações
Um bot não pode ler arbitrariamente conversas pessoais de uma conta. A interação depende de o usuário iniciar o bot ou de o bot participar de grupo/canal com permissões adequadas.

## Segurança
Tokens de bots devem ser criptografados, nunca exibidos após cadastro e nunca incluídos em logs.
