# Padrões de Segurança e Privacidade

- Autenticação individual e autorização no backend.
- Princípio do menor privilégio.
- Escopo por cliente validado em toda operação.
- Segredos e tokens criptografados em repouso e ocultos em logs/respostas.
- Webhooks validados e processados com idempotência.
- Auditoria de ações administrativas e acessos relevantes.
- Minimização de dados pessoais.
- Retenção e exclusão documentadas.
- Backups protegidos e restauração testada.
- Dependências e APIs externas avaliadas periodicamente.

## Saúde e LGPD
Dados referentes à saúde são dados pessoais sensíveis. O sistema deve evitar prontuários, diagnósticos, sintomas e dados clínicos desnecessários. Definir base legal, finalidade, acesso, retenção e controles adequados antes de tratar qualquer dado sensível. A operação deve ser revisada com orientação jurídica e de privacidade apropriada.
