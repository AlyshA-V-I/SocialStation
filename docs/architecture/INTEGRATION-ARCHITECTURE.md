# Arquitetura de Integrações

## Objetivo

Desacoplar os módulos de negócio dos provedores externos. O Omnichannel trabalha com contratos internos normalizados; cada provedor implementa um adaptador.

## Componentes conceituais

- Integration Registry: cadastro e estado de integrações por cliente.
- Provider Adapter: implementação específica do provedor.
- Webhook Ingress: recepção e validação de eventos.
- Event Normalizer: converte payload externo para evento interno.
- Message Router: encaminha para o módulo de conversas/mensagens.
- Outbound Dispatcher: envia mensagens pelo adaptador correto.
- Health Monitor: acompanha conexão, erros e expiração de credenciais.

## Requisitos

- Credenciais criptografadas e nunca expostas ao frontend.
- Isolamento por cliente e conta conectada.
- Idempotência de eventos.
- Retry controlado e observável.
- Tratamento de limites e indisponibilidade do provedor.
- Logs com identificadores técnicos, evitando conteúdo sensível.
- Contratos comuns para capacidades suportadas; não presumir que todos os canais oferecem as mesmas funções.

## Canais previstos

- WhatsApp: OpenWA inicial já integrado; avaliar API oficial Meta no futuro.
- Telegram: Telegram Bot API inicialmente.
- Instagram e Facebook Messenger: APIs oficiais Meta, sujeitas a elegibilidade, permissões e revisão.
- Outros canais somente após análise de necessidade, custo e política.

## Observação

"Gratuito" não significa sem limites, sem custos de infraestrutura ou sem obrigações de política. Cada integração terá uma ficha com requisitos, limitações, custos e riscos.
