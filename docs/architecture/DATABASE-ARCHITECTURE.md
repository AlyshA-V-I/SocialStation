# Arquitetura de Dados

## Princípio

O banco deve refletir a separação entre a empresa, seus usuários, clientes e os dados operacionais de cada cliente. O isolamento deve ser aplicado em consultas e comandos no backend, não apenas na interface.

## Entidades conceituais

- Organization: empresa proprietária da operação.
- User: pessoa que acessa o sistema.
- Role/Permission: função e permissões.
- Client: clínica, consultório ou profissional atendido.
- ClientAssignment: relação entre consultor/equipe e cliente.
- Service: item do catálogo.
- Plan: composição comercial de serviços.
- ClientPlan/ClientService: serviços contratados e sua vigência.
- Integration: credenciais e configuração de uma integração vinculada ao cliente.
- Channel: canal conectado.
- Contact: pessoa que interage com o cliente.
- Conversation: conversa associada ao cliente e canal.
- Message: mensagem da conversa.
- Lead, Appointment, Campaign, Automation e AuditEvent: entidades de fases posteriores.

## Regras de integridade

- Dados operacionais devem carregar referência ao cliente proprietário, diretamente ou por relação verificável.
- Integração pertence a um cliente e não pode ser reutilizada implicitamente por outro.
- IDs externos devem ser escopados por provedor/conta/cliente.
- Eventos recebidos precisam de chave idempotente quando aplicável.
- Exclusões e retenção devem considerar obrigações legais e histórico operacional.
- Migrações precisam ser pequenas, revisadas e testadas.

## Privacidade

Coletar apenas dados necessários à prestação do serviço. Evitar prontuários, diagnósticos, sintomas e outras informações clínicas sensíveis. Definir retenção, acesso e exclusão conforme LGPD e contratos.

## Estado atual

PostgreSQL/Neon e Prisma. Inspecionar schema e migrações atuais antes de propor alterações. Não criar um segundo modelo de persistência paralelo.
