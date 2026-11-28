# Status dos Módulos

Este arquivo é o checklist mestre. Atualizar somente após inspeção e evidência de implementação.

Legenda:
- `DOCUMENTADO`: escopo registrado; não significa implementado.
- `EXISTENTE`: há implementação identificada no código.
- `EM ANDAMENTO`: implementação em curso.
- `VALIDADO`: critérios de aceite e testes relevantes concluídos.
- `BLOQUEADO`: depende de decisão, acesso ou serviço externo.

## Fundação e empresa

| ID | Módulo | Status inicial | Observação |
|---|---|---|---|
| 00 | Documentação e arquitetura | DOCUMENTADO | Este conjunto de documentos inicia a referência. |
| 01 | Design System | A DEFINIR | Referências visuais ainda serão fechadas. |
| 02 | Agency Shell | A DEFINIR | Não implementar antes da aprovação visual. |
| 03 | Agency Dashboard | A DEFINIR | Estado vazio com indicadores zerados. |
| 04 | Agency Navigation | A DEFINIR | Agência como ambiente inicial. |

## Acesso, equipe e clientes

| ID | Módulo | Status inicial |
|---|---|---|
| 05 | Authentication | A INSPECIONAR |
| 06 | User Management | A DEFINIR |
| 07 | Roles & Permissions | A DEFINIR |
| 08 | Team Management | A DEFINIR |
| 09 | Client Management | A INSPECIONAR |
| 10 | Client Assignment | A DEFINIR |
| 11 | Service Catalog | A DEFINIR |
| 12 | Plans & Client Services | A DEFINIR |

## Omnichannel

| ID | Módulo | Status inicial | Observação |
|---|---|---|---|
| 13 | Channel Architecture | A DEFINIR | Contratos comuns e adaptadores. |
| 14 | WhatsApp/OpenWA | EXISTENTE — VALIDADO ANTERIORMENTE | Preservar; inspecionar antes de evoluir. |
| 15 | Telegram | A DEFINIR | Bot API como primeira opção. |
| 16 | Meta/Instagram/Facebook | A DEFINIR | Depende de permissões e APIs oficiais. |
| 17 | Unified Inbox | A DEFINIR | Caixa unificada ainda precisa ser implementada. |
| 18 | Conversations & Messages | A INSPECIONAR | Verificar o que já existe no backend. |
| 19 | Contacts | A INSPECIONAR | Verificar o que já existe no backend. |
| 20 | Inbox Operations | A DEFINIR | Atribuição, etiquetas e respostas rápidas. |
| 21 | Notifications | A DEFINIR | Notificações operacionais. |

## CRM e serviços

| ID | Módulo | Status inicial |
|---|---|---|
| 22 | Leads & Pipeline | A DEFINIR |
| 23 | Calendar Integration | A DEFINIR |
| 24 | Appointments | A DEFINIR |
| 25 | Social Accounts | A DEFINIR |
| 26 | Social Media Management | A DEFINIR |
| 27 | Content Management | A DEFINIR |
| 28 | Publishing Scheduler | A DEFINIR |
| 29 | Campaign Management | A DEFINIR |
| 30 | Google Business Profile | A DEFINIR |
| 31 | Automation Engine | A DEFINIR |
| 32 | AI Assistant | A DEFINIR |
| 33 | Audio Intelligence | A DEFINIR |
| 34 | AI Agents | A DEFINIR |

## Inteligência e administração

| ID | Módulo | Status inicial |
|---|---|---|
| 35 | Agency Analytics | A DEFINIR |
| 36 | Client Analytics | A DEFINIR |
| 37 | Attribution Tracking | A DEFINIR |
| 38 | Reports | A DEFINIR |
| 39 | Productivity | A DEFINIR |
| 40 | Security & Audit | A INSPECIONAR |
| 41 | LGPD & Privacy | A DEFINIR |
| 42 | Monitoring | A INSPECIONAR |
| 43 | Deployment & Infrastructure | A DEFINIR |
| 44 | Internal Financial Management | A DEFINIR |

## Regra de atualização

Antes de marcar qualquer item como existente ou validado, localizar os arquivos, inspecionar implementação e testes e registrar evidência. Não inferir implementação a partir deste roadmap.
