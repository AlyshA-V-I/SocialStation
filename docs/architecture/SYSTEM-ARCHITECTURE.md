# Arquitetura do Sistema

## Direção arquitetural

Adotar inicialmente um **monólito modular** no backend NestJS e uma aplicação React modular no frontend. Evitar microserviços prematuros. Os limites internos devem permitir extrair componentes no futuro caso escala, isolamento ou operação justifiquem.

## Contexto

- Uma organização/empresa opera a instância.
- Usuários internos representam administrador, gerentes, consultores e operadores.
- Clientes representam clínicas e profissionais atendidos.
- Serviços contratados habilitam operações e integrações para cada cliente.
- Canais externos são conectados por adaptadores independentes.
- Contatos, conversas, mensagens, leads e agendamentos pertencem ao contexto correto do cliente.

## Camadas lógicas

1. Apresentação: React, rotas, layouts e componentes.
2. API: controllers, DTOs, autenticação e validação.
3. Aplicação: casos de uso e coordenação.
4. Domínio: regras e contratos centrais.
5. Infraestrutura: Prisma/PostgreSQL, gateways, filas e provedores externos.

Nem todo módulo precisa reproduzir mecanicamente todas as camadas. A separação deve refletir a complexidade real.

## Princípios

- Dependências apontam para contratos, não para detalhes de provedores.
- Integrações externas ficam atrás de adaptadores.
- Eventos externos são normalizados antes de chegar aos módulos de negócio.
- Processos demorados devem ser assíncronos quando necessário.
- Operações críticas precisam de idempotência e rastreabilidade.
- O contexto da organização e do cliente deve ser validado no servidor.
- A interface nunca é a única barreira de autorização.

## Estado técnico conhecido

- Monorepo.
- Frontend React/TypeScript/Vite.
- Backend NestJS/TypeScript.
- PostgreSQL/Neon com Prisma.
- WhatsApp/OpenWA com webhook já implementado e validado anteriormente.
- `packages/contracts` contém contratos compartilhados genéricos; inspecionar antes de ampliar.

## Evolução de infraestrutura

Desenvolver localmente e preparar operação hospedada online. A produção deverá manter backend, webhooks e workers disponíveis sem depender do computador do operador. Seleção de hospedagem, filas e armazenamento será feita com base em volume e custo medidos.

## Não objetivos atuais

- Microserviços distribuídos.
- Multiagência comercial.
- Billing SaaS.
- Reescrita do backend já validado.
