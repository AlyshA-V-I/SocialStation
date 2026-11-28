# Módulo — Omnichannel

## Objetivo
Centralizar o atendimento de diferentes canais mantendo o contexto e o isolamento de cada cliente.

## Canais previstos
WhatsApp, Telegram, Instagram Direct e Facebook Messenger. Outros canais dependem de avaliação.

## Componentes
- Registro de integrações.
- Adaptadores por provedor.
- Webhooks e normalização de eventos.
- Caixa de entrada unificada.
- Conversas e mensagens.
- Contatos.
- Atribuição a consultores.
- Etiquetas, notas e respostas rápidas.
- Notificações e monitoramento.

## Requisitos essenciais
- Toda conversa deve identificar cliente e canal.
- Nenhuma mensagem pode ser encaminhada ao cliente errado.
- Eventos devem ser idempotentes quando possível.
- Estado e capacidades variam por canal; não presumir paridade.
- Falhas de conexão e envio precisam ser visíveis.
- Dados sensíveis não devem ser expostos em logs.

## WhatsApp atual
OpenWA foi escolhido como gateway inicial de baixo custo e já teve fluxo real de webhook e persistência validado. É uma integração não oficial, sujeita a instabilidade e políticas do WhatsApp. Preservar o que existe; avaliar API oficial Meta futuramente.

## Telegram
A primeira opção é Telegram Bot API. Bots não têm acesso irrestrito às conversas pessoais: dependem de interação do usuário e permissões em chats, grupos ou canais.

## Meta
Instagram e Facebook devem usar APIs oficiais, contas elegíveis, OAuth, permissões e revisão exigida pela Meta. Não prometer funcionalidades antes de validar elegibilidade.
