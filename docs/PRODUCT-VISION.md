# Visão do Produto — SocialStation

## Propósito

O SocialStation é a central interna de operações de uma empresa que presta serviços de presença digital, atendimento, relacionamento e aquisição de clientes para negócios. O nicho inicial é saúde e estética; a solução poderá atender outros segmentos no futuro.

O sistema deve permitir que a empresa opere de forma organizada desde o primeiro cliente, inicialmente com um único administrador e, posteriormente, com funcionários e consultores.

## Problema que resolve

Clínicas e profissionais recebem contatos por diversos canais, precisam responder rapidamente, organizar interessados, acompanhar agendamentos e manter sua presença digital. A empresa prestadora de serviços assume parte dessas atividades e precisa de uma plataforma para executar, coordenar e demonstrar o trabalho realizado.

## Proposta de valor

- Centralizar canais de atendimento por cliente.
- Reduzir perda de contatos e demora nas respostas.
- Organizar leads e etapas de atendimento.
- Apoiar agendamentos e lembretes administrativos.
- Planejar e administrar presença em redes sociais.
- Acompanhar resultados e produtividade.
- Permitir que uma equipe opere uma carteira crescente de clientes.

## Princípios do produto

1. **Agência primeiro:** a tela inicial representa a empresa, não um cliente específico.
2. **Contexto explícito:** toda operação deve indicar a empresa, o cliente e o canal envolvidos.
3. **Isolamento:** dados e conexões de clientes não podem se misturar.
4. **Operação humana assistida:** IA apoia operadores; não substitui decisões clínicas.
5. **Integrações desacopladas:** cada plataforma usa um adaptador independente.
6. **Evolução incremental:** construir por módulos pequenos e testáveis.
7. **Dados reais:** não apresentar indicadores fictícios como se fossem resultados reais.

## Ambientes de trabalho

### Ambiente da empresa
Dashboard geral, clientes, equipe, carteiras, catálogo de serviços, relatórios consolidados, monitoramento e configurações.

### Ambiente do cliente
Identidade do cliente, dashboard individual, canais contratados, conversas, contatos, leads, agendamentos, conteúdo, campanhas, automações e relatórios.

## Experiência visual pretendida

- Interface desktop profissional, com tema escuro como referência inicial.
- Barra superior com marca, contexto e controles.
- Navegação lateral adaptada ao ambiente atual.
- Área central para dashboards e operações.
- Cards expansíveis para revelar detalhes e controles sem navegação excessiva.
- Área inferior para serviços e tarefas efetivamente em execução.
- A tela inicial da empresa deve funcionar mesmo sem clientes: indicadores zerados, estado vazio útil e ação destacada para cadastrar o primeiro cliente.

As referências visuais finais serão aprovadas antes da implementação do novo shell.

## Fora do escopo inicial

- Comercializar o software para outras agências.
- White-label e provisionamento de múltiplas agências independentes.
- Cobrança de assinatura pelo uso do SocialStation.
- Portal de autoatendimento para clientes.
- Prontuário, diagnóstico, prescrição ou decisão clínica.
- Aplicativo mobile nativo, salvo decisão futura.
