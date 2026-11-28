# Estado Atual do Projeto

## Direção do produto
SocialStation é a ferramenta interna da empresa que vende serviços a clínicas e profissionais, inicialmente em saúde e estética. Não é um SaaS para outras agências no início.

## Modelo operacional
- Administrador principal inicialmente.
- Funcionários/consultores futuramente, com contas individuais, permissões e carteiras atribuídas.
- Clientes isolados.
- Serviços habilitados conforme plano/contrato.

## Direção técnica conhecida
- Monorepo.
- Frontend React/TypeScript/Vite.
- Backend NestJS/TypeScript.
- PostgreSQL/Neon e Prisma.
- WhatsApp/OpenWA já implementado e validado anteriormente.
- Desenvolvimento local; operação de produção planejada online.

## Estado desta documentação
Este conjunto registra visão, modelo de negócio, arquitetura-alvo, roadmap e padrões. A documentação não significa que os módulos listados estejam implementados.

## Próxima etapa
1. Revisar esta documentação e aprovar eventuais ajustes.
2. Inspecionar novamente a estrutura real do frontend e backend.
3. Fechar as referências visuais.
4. Detalhar o Design System.
5. Implementar o Agency Shell como primeira entrega visual, sem alterar o backend funcional.

## Cuidados
- Não reabrir nem reconstruir o fluxo WhatsApp sem necessidade.
- Não repetir testes já concluídos sem mudança relevante.
- Não incluir `compartilhados` em commits sem autorização explícita.
- Não imprimir ou versionar segredos de ambiente.
