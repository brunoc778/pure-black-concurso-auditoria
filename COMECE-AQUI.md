# Pure Black · CORUN × Amorin — auditoria aberta do concurso

Pasta **pública** com o código e os dados da página do resultado do concurso de tatuagem Pure Black · CORUN × Amorin (edição 2026). Serve para qualquer pessoa conferir, por conta própria, os números que a página mostra.

- **Página no ar:** https://corun.com.br/pure-black/competicao/resultado/
- **Relatório técnico da obra OB-0032:** https://corun.com.br/pure-black/competicao/resultado/relatorio-tecnico.html
- **Estado (09/12/2026):** resultado preliminar publicado. Recursos até 15/12/2026 às 18h; resultado definitivo a partir de 17/12/2026 às 18h, como diz o regulamento.
- **Atualização de 11/12/2026:** enquanto o recurso da obra OB-0032 está em análise, o perfil e a cidade dessa obra foram retirados dos blocos `obras` e `juri` de `dados.js` (e das duas páginas). Por isso o md5 desses dois blocos deixou de coincidir com o calculado pelo banco em 09/12/2026; os demais conferem. Nenhum número foi alterado. O conferidor acusa `obras` e `juri`, e só esses dois; os md5 dos blocos como estão agora são `obras` 43fea04db45925d773fe52409e33c468 e `juri` c253028752e50f8c3c15261c75b453ed.

## O que tem aqui

| Pasta | O que é |
|---|---|
| `pagina/` | A página do resultado e o relatório técnico, iguais aos que estão no ar: HTML, estilo, programa, imagens e o arquivo `dados.js`, que é a **única fonte dos números** das duas páginas. |
| `auditoria/` | As duas consultas de leitura que geraram `dados.js` (votação e júri) e o conferidor que recalcula o md5 de cada bloco. |
| `site/` | O pequeno módulo que a página do concurso carrega para mostrar o resultado na entrada e marcar a obra desclassificada no placar. |

## Como conferir

1. **Abrir a página:** baixe a pasta e abra `pagina/index.html` no navegador. Ela funciona sem servidor e sem internet.
2. **Conferir que os dados são cópia fiel do banco** (precisa do Node.js 18 ou mais novo):

   ```
   node auditoria/CLAUDE_conferir_dados_da_pagina.mjs
   ```

   O banco calculou um md5 para cada bloco de dados na hora da consulta. O conferidor recalcula o md5 de cada bloco de `dados.js` e compara, e ainda confere as somas por quatro caminhos (por dia, por rede, por hora e voto a voto). Até 11/12/2026 terminava com `RESULTADO: TUDO OK`; desde a atualização de 11/12/2026 (acima), termina com `RESULTADO: 2 ERRO(S)`, só nos blocos `obras` e `juri`.
3. **Conferir que o que está no ar é igual ao que está aqui:** compare o SHA-256 de qualquer arquivo de `pagina/` com o do mesmo arquivo em `https://corun.com.br/pure-black/competicao/resultado/`.
4. **Ler como cada número foi calculado:** as consultas em `auditoria/` são o método inteiro, do começo ao fim. Quem tem acesso de leitura ao banco do concurso roda as mesmas consultas e chega aos mesmos blocos.

## O que os dados mostram e o que não mostram

- Cada voto da obra OB-0032 aparece com o horário, o número da rede e o número do navegador de onde saiu.
- **Não há endereço de internet (IP), conta, e-mail nem telefone de quem votou.** Rede e navegador aparecem só como os 8 primeiros caracteres de um código embaralhado, que não permite voltar ao dado original; o bloco da operadora aparece só com os 2 primeiros números do endereço.
- Dos participantes e dos jurados aparece só o que já é público no concurso: o código da obra, o @ do Instagram, a cidade, os votos e as notas.

## O que não está aqui

Esta pasta traz **só** o material da auditoria. O sistema do concurso, o banco de dados, as chaves de acesso e o restante dos sistemas da CORUN não fazem parte dela e não são públicos.

## Quem escreve e regras

- Dono e decisor: Bruno Correa (@brunoc778), CORUN.
- A pasta registra o que foi publicado; correção entra como commit novo, com a data, e o histórico não é reescrito (`main` protegido).
- Nenhuma chave, senha ou dado pessoal entra aqui. Antes de cada envio o histórico inteiro passa por varredura.
- Dúvida ou recurso sobre o resultado: pelo canal oficial indicado na página do resultado e no regulamento do concurso.
