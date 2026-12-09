// Confere se dados.js é cópia fiel do que o banco devolveu: recalcula o md5 de cada seção (UTF-8) e compara com o md5 do banco (PB.M).
// Também confere as somas internas (votos por dia, por rede e no registro voto a voto). Uso: node CLAUDE_conferir_dados_da_pagina.mjs
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const pasta = fileURLToPath(new URL('.', import.meta.url));
const caixa = { window: {} };
// dados.js fica ao lado deste arquivo (pasta da casa) ou em ../pagina/ (pasta aberta no GitHub)
const arquivo = existsSync(pasta + 'dados.js') ? pasta + 'dados.js' : pasta + '../pagina/dados.js';
vm.runInNewContext(readFileSync(arquivo, 'utf8'), caixa);
const { S, M } = caixa.window.PB;
let ruim = 0;
for (const k of Object.keys(M)) {
  const md5 = createHash('md5').update(S[k] ?? '', 'utf8').digest('hex');
  const ok = md5 === M[k];
  if (!ok) ruim++;
  console.log((ok ? 'OK    ' : 'ERRADO') + ' ' + k.padEnd(10) + ' ' + md5 + (ok ? '' : '  (banco: ' + M[k] + ')'));
}
for (const k of Object.keys(S)) if (!(k in M)) { ruim++; console.log('ERRADO ' + k + ' sem md5 do banco'); }

// somas internas: a obra-alvo tem de fechar igual por quatro caminhos
const alvo = S.obras.split(';')[0].split(',');
const votosAlvo = +alvo[3];
const porDia = S.dias.split(';').reduce((s, r) => { const c = r.split(','); return s + +c[2] + +c[3]; }, 0);
const porRede = S.redes.split(';').reduce((s, r) => s + +r.split(',')[1], 0) + +S.resto.split(',')[0];
const porHora = S.horas.split(';').reduce((s, r) => { const c = r.split(','); return s + +c[1] + +c[2]; }, 0);
const noLog = Object.keys(S).filter(k => /^L\d\d$/.test(k)).reduce((s, k) => s + S[k].split(';').length, 0);
const totalConcurso = S.dias.split(';').reduce((s, r) => s + +r.split(',')[1], 0);
const somaObras = S.obras.split(';').reduce((s, r) => s + +r.split(',')[3], 0);
const checar = (nome, a, b) => { const ok = a === b; if (!ok) ruim++; console.log((ok ? 'OK    ' : 'ERRADO') + ' ' + nome + ': ' + a + ' = ' + b); };
checar('votos da obra-alvo por dia', porDia, votosAlvo);
checar('votos da obra-alvo por rede', porRede, votosAlvo);
checar('votos da obra-alvo por hora', porHora, votosAlvo);
checar('votos da obra-alvo no registro voto a voto', noLog, votosAlvo);
checar('total do concurso por dia', totalConcurso, +S.meta.split(',')[2]);
checar('total do concurso somando as obras', somaObras, +S.meta.split(',')[2]);
console.log(ruim ? 'RESULTADO: ' + ruim + ' ERRO(S)' : 'RESULTADO: TUDO OK');
process.exit(ruim ? 1 : 0);
