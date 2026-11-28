# Arquitetura Multiusuário

## Objetivo

Permitir que o administrador opere inicialmente sozinho e que, futuramente, funcionários e consultores acessem o sistema com contas individuais e permissões adequadas.

## Perfis conceituais

- Administrador: acesso geral à operação.
- Gerente: gestão operacional e acompanhamento de equipe conforme permissões.
- Consultor: acesso aos clientes atribuídos e às operações permitidas.
- Operador: execução de atividades autorizadas, sem administração global.

Esses perfis são pontos de partida. A autorização final deve usar permissões explícitas, não confiar apenas no nome do perfil.

## Requisitos

- Identidade individual por usuário; não compartilhar contas.
- Login, logout, expiração e revogação de sessão.
- Ativação/desativação de usuários.
- Atribuição de funções e permissões.
- Restrições por cliente/carteira.
- Auditoria de ações relevantes.
- Princípio do menor privilégio.
- Administrador pode visualizar a operação conforme regras administrativas.

## Autorização

Toda operação no backend deve verificar:
1. usuário autenticado;
2. permissão para a ação;
3. acesso ao cliente solicitado;
4. estado do cliente e do serviço, quando relevante.

Ocultar um botão no frontend não substitui autorização no servidor.

## Fora do escopo imediato

SSO corporativo, hierarquias complexas, provisionamento SCIM e acesso de usuários externos/clientes.
