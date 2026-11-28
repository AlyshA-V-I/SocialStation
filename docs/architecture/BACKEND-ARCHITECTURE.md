# Arquitetura do Backend

## Stack conhecida

NestJS, TypeScript, Prisma e PostgreSQL/Neon. A implementação atual é a fonte de verdade; este documento orienta a evolução e não autoriza reorganização em massa.

## Organização lógica recomendada

- `core`: configuração, banco, segurança, logging e infraestrutura transversal.
- `modules`: módulos de negócio com fronteiras claras.
- `packages/contracts`: contratos compartilhados quando forem realmente consumidos por mais de uma aplicação.

## Módulos de negócio previstos

Organization, Auth, Users, Roles, Permissions, Team, Clients, ClientAssignments, ServiceCatalog, ClientPlans, Integrations, Channels, WhatsApp, Telegram, Meta, Omnichannel, Contacts, Conversations, Messages, Inbox, Leads, Pipeline, Calendar, Appointments, SocialAccounts, Content, Publishing, Campaigns, Automations, AI, Analytics, Reports, Financial, Audit e Monitoring.

A lista é uma visão-alvo. Antes de criar um módulo, verificar se a responsabilidade já existe em outro módulo.

## Regras

- Controllers cuidam da borda HTTP; regras ficam em serviços/casos de uso.
- DTOs validam entrada.
- Repositórios encapsulam persistência quando isso trouxer valor.
- Credenciais externas nunca são devolvidas em respostas públicas.
- Webhooks validam origem/assinatura quando o provedor oferecer mecanismo.
- Eventos e webhooks precisam de idempotência.
- Erros externos devem ser normalizados e registrados sem expor segredos.
- Toda consulta e mutação de dados de cliente deve aplicar autorização e escopo no servidor.

## Preservação

A integração WhatsApp/OpenWA e o fluxo webhook já implementados devem ser inspecionados e reutilizados. Não substituir gateway, schema ou serviços sem análise de impacto e testes de regressão.
