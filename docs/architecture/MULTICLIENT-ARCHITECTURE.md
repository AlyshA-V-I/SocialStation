# Arquitetura Multicliente

## Objetivo

A empresa administra vários clientes independentes. Cada cliente possui seus dados comerciais, serviços contratados, integrações, canais, contatos e operações.

## Regras essenciais

- Toda operação deve estar vinculada ao cliente correto.
- Consultores só acessam clientes atribuídos, salvo permissão administrativa.
- Conversas, contatos, mensagens, mídias e integrações não podem cruzar clientes.
- A identificação do cliente deve vir de contexto validado no servidor; nunca confiar apenas em um `clientId` enviado pelo navegador.
- Webhooks devem ser associados à sessão/integração e ao cliente configurado.
- Relatórios devem respeitar o escopo do usuário e do cliente.
- Logs não devem expor conteúdo pessoal ou credenciais desnecessariamente.

## Contexto de navegação

O usuário entra primeiro no ambiente da empresa. Ao selecionar um cliente, o frontend muda para o workspace daquele cliente. Deve existir indicação clara do cliente atual e forma simples de retornar à empresa.

## Serviços contratados

A interface pode apresentar somente serviços contratados, mas o backend também deve validar o direito de uso e o estado da conexão antes de executar operações.

## Testes obrigatórios

- usuário sem atribuição não acessa cliente;
- consultor acessa cliente atribuído;
- administrador acessa conforme permissão;
- identificadores de outro cliente não retornam dados;
- webhook de uma integração não grava evento em outro cliente;
- listagens, buscas e relatórios aplicam escopo.
