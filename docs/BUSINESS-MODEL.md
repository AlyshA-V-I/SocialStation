# Modelo de Negócio — SocialStation

## Modelo atual

A empresa vende serviços a clínicas, médicos e profissionais, inicialmente nos segmentos de saúde e estética. O SocialStation é uma ferramenta interna usada para organizar a prestação desses serviços.

A monetização ocorre pela venda dos serviços e planos da empresa aos clientes finais, não pela venda de licenças do SocialStation.

## Público inicial

- Clínicas e consultórios.
- Médicos e profissionais de saúde.
- Profissionais e clínicas de estética.
- Outros negócios poderão ser considerados após validar a operação inicial.

## Serviços que poderão compor os planos

- Atendimento e gestão de canais.
- Gestão de WhatsApp e outros canais.
- Gestão de redes sociais.
- Planejamento e produção de conteúdo.
- Gestão de leads.
- Apoio administrativo a agendamentos.
- Campanhas e acompanhamento de resultados.
- Automações administrativas.
- Relatórios.

A composição, preço, limites e regras comerciais dos planos ainda deverão ser definidos. O catálogo no sistema deve permitir combinar serviços sem codificar cada plano como uma regra fixa.

## Organização operacional

- A empresa é a organização proprietária da operação.
- O administrador principal gerencia o sistema.
- Funcionários e consultores poderão receber contas individuais.
- Consultores poderão ter carteiras de clientes atribuídas.
- Um cliente pode ter um ou mais responsáveis, conforme regra futura.
- A administração poderá visualizar toda a operação, respeitando auditoria e permissões.

## Evolução futura

O crescimento esperado é ampliar a carteira de clientes e contratar pessoas para operar os serviços. A arquitetura deve suportar mais usuários internos, permissões e atribuições.

A comercialização do SocialStation para outras agências não faz parte dos planos iniciais nem de curto prazo. Só deverá ser reavaliada se a operação crescer substancialmente e houver decisão estratégica explícita.

## Implicações para o produto

- Priorizar gestão interna de usuários e clientes.
- Separar organização, usuários, clientes, contratos/planos e serviços.
- Controlar acesso por função e atribuição.
- Não implementar agora billing SaaS, white-label ou cadastro de agências externas.
- O módulo financeiro futuro controla a receita e os pagamentos dos serviços vendidos pela empresa; não cobra pelo acesso ao software.
