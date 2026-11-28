# Integração — WhatsApp

## Estado conhecido
OpenWA é o gateway inicial. O fluxo real de sessão, webhook e persistência no PostgreSQL/Neon foi validado anteriormente. O commit de implementação conhecido é `799ebd9` (`feat(whatsapp): implementa integração OpenWA e persistência`).

## Direção
Preservar a implementação existente e conectá-la à arquitetura omnichannel por adaptador, sem reescrever o gateway como parte da reformulação da UI.

## Riscos e limitações
OpenWA é não oficial e depende de mecanismos associados ao WhatsApp Web. Pode sofrer alterações, instabilidade e restrições de conta. Não prometer disponibilidade equivalente à API oficial.

## Futuro
Avaliar WhatsApp Business Platform/Cloud API oficial quando houver necessidade e condições. A arquitetura interna deve evitar dependência direta de OpenWA.

## Checklist antes de alterações
- Inspecionar sessão, controllers, webhooks, serviços e schema atuais.
- Identificar testes existentes.
- Confirmar idempotência e escopo por cliente.
- Não imprimir segredos de ambiente.
- Não alterar arquivos de configuração sem verificar como NestJS carrega o ambiente.
