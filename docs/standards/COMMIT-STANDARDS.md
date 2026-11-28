# Padrões de Git e Commits

## Regra geral
Um commit por entrega lógica concluída, com escopo pequeno e mensagem descritiva.

## Exemplos
- `docs(roadmap): registra visão e plano mestre`
- `feat(ui): implementa agency shell`
- `feat(clients): implementa gestão de clientes`
- `feat(omnichannel): adiciona caixa de entrada unificada`
- `fix(telegram): trata falha de webhook`

## Processo
1. Verificar `git status`.
2. Revisar diff.
3. Confirmar que somente arquivos da entrega serão incluídos.
4. Adicionar caminhos explícitos ao stage.
5. Revisar `git diff --cached`.
6. Executar validações pertinentes.
7. Criar commit.
8. Confirmar hash e estado final.

Não usar `git add .` ou `git add -A` automaticamente. Não incluir diretórios/arquivos não relacionados, dados locais, segredos ou a pasta `compartilhados` sem decisão explícita.
