# Segurança

Repositório **público** da CORUN, só com o material de auditoria do concurso Pure Black. Dono e decisor: Bruno Correa (@brunoc778).

## Como avisar um problema

Fale direto com o dono. Não abra issue nem pull request com detalhe de falha, chave ou dado pessoal. Recurso sobre o resultado do concurso vai pelo canal oficial indicado na página do resultado.

## Regras

- **Segredo só no cofre**, citado pelo nome. Nunca em código, commit, log, print ou chat. Se apareceu fora do cofre, vazou: rotacionar.
- **Trava local `.githooks/pre-push`:** recusa apagar ou reescrever o `main`, mudar tag e enviar commit com forma de chave (o valor nunca é impresso). Instale uma vez por clone:
  `cp .githooks/pre-push "$(git rev-parse --git-common-dir)/hooks/pre-push"`
- **`main` protegido no GitHub** (ruleset `protege-main`): não se apaga e não aceita `push --force`, nem do dono.
- **E-mail pessoal bloqueado no push:** os commits usam a identidade da máquina.
- **Dependabot ligado**, com alertas e correções de segurança. Alerta crítico vira item de prioridade 1.
- **Antes do 1º envio**, o histórico inteiro é varrido atrás de segredo (`tools\CLAUDE_varredura_historico_git.mjs`, na casa).
