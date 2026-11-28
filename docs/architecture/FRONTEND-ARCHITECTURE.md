# Arquitetura do Frontend

## Stack conhecida

React, TypeScript, Vite e React Router. Preservar as rotas e os serviços HTTP existentes sempre que possível.

## Estrutura lógica pretendida

- `app`: router, providers e inicialização.
- `design-system`: tokens, componentes visuais e ícones.
- `layouts`: AgencyLayout e ClientLayout, compartilhando componentes quando apropriado.
- `modules`: funcionalidades por domínio.
- `shared`: componentes e utilitários realmente transversais.
- `services`: cliente HTTP e integração com API.

## Ambientes

### Agência
Tela inicial da aplicação. Navegação para visão geral, clientes, equipe, planos/serviços, relatórios, operações e configurações.

### Cliente
Contexto individual selecionado. Navegação dinâmica conforme os serviços contratados e conexões configuradas.

## Experiência

- Sidebar escura e minimalista como referência visual inicial.
- Barra superior com marca e contexto atual.
- Área central para dashboard e operações.
- Cards expansíveis para detalhes e controles.
- Barra inferior para processos efetivamente ativos e estado operacional.
- Estado vazio útil para agência sem clientes.
- Não mostrar ferramentas como disponíveis quando o cliente não contratou o serviço.

## Regras

- Componentes visuais não devem conter regras de autorização.
- A API determina permissões e dados acessíveis.
- Não duplicar estado global sem necessidade.
- Tratar loading, vazio, erro e sucesso.
- Não inventar métricas.
- O novo shell só será implementado após aprovação das referências visuais.
