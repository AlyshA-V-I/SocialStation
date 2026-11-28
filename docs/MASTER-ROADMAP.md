# Roadmap Mestre — SocialStation

> Este roadmap define a direção e a ordem sugerida. Não autoriza implementar todos os módulos em lote. Cada módulo exige inspeção, escopo aprovado, contratos, testes, critérios de aceite e commit próprio.

## Marco 1 — Operação da empresa e Omnichannel

### Fase 00 — Fundação e documentação
- 00.01 Documentação e decisões arquiteturais.
- 00.02 Design System: tokens, tipografia, cores, ícones e componentes.
- 00.03 Fundação frontend: rotas, providers, layouts e padrões.
- 00.04 Fundação backend: módulos, validação, erros e configuração.
- 00.05 Contratos compartilhados.
- 00.06 Logging e observabilidade básica.
- 00.07 Padrões de testes e commits.

### Fase 01 — Ambiente da empresa
- 01.01 Agency Shell: barra superior, navegação lateral, área central e barra inferior.
- 01.02 Agency Dashboard: indicadores, atividade e estado vazio inicial.
- 01.03 Agency Navigation: navegação do ambiente da empresa e entrada no ambiente do cliente.

### Fase 02 — Acesso e organização
- 02.01 Authentication: login, logout, sessão e proteção de rotas.
- 02.02 User Management: contas internas.
- 02.03 Roles & Permissions: funções e permissões.
- 02.04 Team Management: equipe e situação dos usuários.
- 02.05 Client Management: cadastro, edição, consulta e estado dos clientes.
- 02.06 Client Assignment: carteiras e responsáveis.
- 02.07 Service Catalog: catálogo de serviços oferecidos.
- 02.08 Plans & Client Services: planos, serviços contratados, vigência e histórico.

### Fase 03 — Omnichannel
- 03.01 Channel Architecture: contratos comuns, adaptadores, eventos e normalização.
- 03.02 WhatsApp Gateway: preservar e integrar a implementação OpenWA existente.
- 03.03 Telegram Gateway: Bot API e gestão de bots por cliente.
- 03.04 Meta Gateway: Instagram e Facebook por APIs oficiais e permissões aprovadas.
- 03.05 Unified Inbox: caixa de entrada filtrável por cliente e canal.
- 03.06 Conversations & Messages: histórico, envio, recebimento e mídias.
- 03.07 Contacts: identidade de contatos e deduplicação.
- 03.08 Inbox Operations: atribuição, etiquetas, notas, respostas rápidas e estados.
- 03.09 Notifications: novas mensagens, falhas e alertas operacionais.

**Marco 1 concluído quando:** a empresa consegue gerenciar equipe e clientes, atribuir responsabilidades, configurar serviços e operar conversas de canais integrados sem mistura de dados.

## Marco 2 — CRM e entrega de serviços

### Fase 04 — CRM e agendamento
- 04.01 Lead Management.
- 04.02 Pipeline de atendimento.
- 04.03 Integração com Google Calendar.
- 04.04 Appointment Management.
- 04.05 Confirmações e lembretes administrativos.

### Fase 05 — Social Media
- 05.01 Contas e permissões sociais.
- 05.02 Gestão de presença e interações.
- 05.03 Planejamento e biblioteca de conteúdo.
- 05.04 Calendário editorial e publicação.
- 05.05 Campanhas.
- 05.06 Google Business Profile, sujeito a acesso e aprovação.

### Fase 06 — Automação e IA
- 06.01 Motor de automações e execução assíncrona.
- 06.02 Assistente de IA para operadores.
- 06.03 Transcrição e resumo de áudio.
- 06.04 Agentes especializados com permissões limitadas e trilha de auditoria.

**Marco 2 concluído quando:** os contatos podem ser acompanhados como leads, agendamentos administrativos são organizados e os serviços de conteúdo e automação podem ser operados com rastreabilidade.

## Marco 3 — Inteligência e escala

### Fase 07 — Analytics e relatórios
- 07.01 Indicadores da empresa.
- 07.02 Indicadores por cliente.
- 07.03 Atribuição de origem e campanhas.
- 07.04 Relatórios por período, cliente, canal e consultor.
- 07.05 Produtividade e acompanhamento operacional.

### Fase 08 — Administração e produção
- 08.01 Segurança e auditoria consolidadas.
- 08.02 Privacidade, retenção e atendimento à LGPD.
- 08.03 Monitoramento de integrações, filas e tarefas.
- 08.04 Deploy, backup, restauração e recuperação.
- 08.05 Gestão financeira interna: contratos, valores, vencimentos e recebimentos dos serviços vendidos.

## Dependências principais

- Shell precede dashboards e navegação final.
- Usuários, permissões e clientes precedem atribuição de carteiras.
- Clientes e catálogo de serviços precedem conexões por cliente.
- Arquitetura de canais precede novos gateways e inbox.
- Normalização de contatos, conversas e mensagens precede operação omnichannel completa.
- CRM depende de contatos e histórico de atendimento.
- Agendamento depende de clientes, contatos e integração de calendário.
- Analytics depende de eventos e dados operacionais confiáveis.
- IA e automações dependem de contratos, permissões, auditoria e controles de execução.

## Prioridade de implementação

1. Documentação e Design System.
2. Agency Shell e Agency Dashboard.
3. Autenticação e usuários internos.
4. Clientes, equipe e atribuições.
5. Catálogo, planos e serviços contratados.
6. Arquitetura de canais e integração do WhatsApp existente.
7. Unified Inbox, conversas, contatos e operações.
8. Telegram.
9. Instagram e Facebook.
10. CRM e agendamento.
11. Social Media e campanhas.
12. Automações e IA.
13. Analytics, relatórios e financeiro interno.
14. Consolidação de produção e segurança.

## Critérios gerais para concluir qualquer módulo

- Escopo e responsabilidades documentados.
- Dependências e arquivos existentes inspecionados.
- Contratos e impactos em outros módulos identificados.
- Implementação concluída sem escopo oculto.
- Testes novos/alterados cobrindo comportamento e chamadas relevantes.
- Testes afetados executados.
- Regressões relevantes avaliadas.
- Documentação e status atualizados.
- Diff revisado e commit específico criado.

## Fora do roadmap inicial

SaaS para outras agências, white-label, cobrança por licença, portal externo de clientes e prontuário eletrônico não fazem parte do escopo atual.
