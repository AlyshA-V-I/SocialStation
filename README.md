# SocialStation

**Central de operações da empresa para gestão de clientes, atendimento omnichannel e prestação de serviços digitais.**

O SocialStation é inicialmente uma ferramenta interna da empresa. A empresa utiliza o sistema para administrar sua equipe, atender clínicas e profissionais, organizar serviços contratados e acompanhar resultados.

O foco inicial de mercado é saúde e estética. A arquitetura deve permitir atender outros segmentos futuramente, sem ampliar o escopo antes da necessidade.

## Modelo de negócio

- A empresa vende serviços a clínicas, médicos e profissionais.
- O SocialStation é a ferramenta interna usada para entregar e administrar esses serviços.
- Os primeiros operadores são os administradores da empresa.
- Futuramente, funcionários e consultores terão contas individuais, permissões e carteiras de clientes.
- A comercialização do próprio software para outras agências não faz parte do escopo inicial nem do curto prazo.

## Pilares do produto

1. **Gestão da empresa e equipe:** usuários, funções, permissões e carteiras.
2. **Gestão de clientes e serviços:** cadastro, planos e serviços contratados.
3. **Omnichannel:** atendimento centralizado por WhatsApp, Telegram, Instagram, Facebook e canais futuros.
4. **CRM e agendamento:** leads, acompanhamento e consultas.
5. **Social Media:** contas, conteúdo, publicações e campanhas.
6. **Automação e IA:** apoio operacional e automações administrativas.
7. **Inteligência e relatórios:** resultados, produtividade e atribuição.

## Estado técnico conhecido

- Monorepo com aplicações em `apps/` e contratos compartilhados em `packages/contracts`.
- Frontend: React, TypeScript e Vite.
- Backend: NestJS e TypeScript.
- Banco de dados: PostgreSQL hospedado no Neon.
- Integração inicial do WhatsApp: OpenWA, com recebimento por webhook e persistência no banco.
- A integração WhatsApp/OpenWA foi validada anteriormente em fluxo real.

A documentação não substitui a inspeção do código. Antes de alterar qualquer componente, confirme o estado atual do repositório e os arquivos existentes.

## Comece por aqui

| Documento | Conteúdo |
|---|---|
| [Visão do produto](docs/PRODUCT-VISION.md) | Propósito, público e experiência pretendida |
| [Modelo de negócio](docs/BUSINESS-MODEL.md) | Como a empresa vende e entrega os serviços |
| [Roadmap mestre](docs/MASTER-ROADMAP.md) | Fases, módulos e ordem de implementação |
| [Arquitetura do sistema](docs/architecture/SYSTEM-ARCHITECTURE.md) | Limites e relações entre componentes |
| [Arquitetura multiusuário](docs/architecture/MULTIUSER-ARCHITECTURE.md) | Equipe, funções e permissões |
| [Arquitetura multicliente](docs/architecture/MULTICLIENT-ARCHITECTURE.md) | Isolamento dos clientes |
| [Status dos módulos](docs/modules/MODULE-STATUS.md) | Checklist de progresso |
| [Decisões](docs/progress/DECISIONS.md) | Decisões de produto e arquitetura |

## Princípios de desenvolvimento

- Evoluir o sistema existente; não reconstruir componentes funcionais sem justificativa.
- Implementar um módulo por vez, com limites e critérios de aceite explícitos.
- Inspecionar arquivos, dependências e testes antes de alterar código.
- Criar ou atualizar testes junto com cada implementação.
- Não introduzir escopo de outros módulos incidentalmente.
- Preservar contratos estáveis entre frontend, backend e integrações.
- Validar apenas os testes relevantes à alteração, sem repetir verificações já concluídas sem motivo.
- Fazer commits pequenos, rastreáveis e limitados à entrega concluída.
- Nunca usar `git add .` como atalho para commits de módulo; revisar e adicionar caminhos explícitos.
- Proteger dados de clientes e minimizar dados pessoais, especialmente dados sensíveis de saúde.

## Escopo explicitamente fora do início

Não implementar agora venda do SocialStation como SaaS para outras agências, white-label, cobrança pelo acesso ao software, portal externo para clínicas, prontuário eletrônico ou funcionalidades clínicas. Essas possibilidades só poderão ser reavaliadas mediante decisão explícita.

## Documentação

A documentação detalhada está em [`docs/`](docs/). O roadmap é um plano evolutivo, não autorização para criar todos os módulos de uma vez. O escopo de cada entrega deve ser confirmado antes da implementação.
