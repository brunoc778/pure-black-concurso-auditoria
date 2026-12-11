/* Pure Black · CORUN × Amorin: leitura de dados.js e peças comuns da frente e do relatório técnico.
   Nenhum número mora aqui: tudo sai de window.PB (dados.js), que vem do banco com md5 conferido. */
(function () {
  "use strict";
  var S = PB.S;
  var rows = function (k) { return S[k] ? S[k].split(";").map(function (r) { return r.split(","); }) : []; };
  var m = S.meta.split(",");
  var D = {
    medido: m[0].replace(" ", " às "), final: m[1] === "1", total: +m[2], redesTotal: +m[3], sessoesTotal: +m[4],
    semRede: +m[5], semSessao: +m[6], snapHora: m[7], snapTotal: +m[8], snapHash: m[9], regVersao: m[10], regHash: m[11],
    juri: m[12], anulados: +m[13], contas: +m[14], alvo: "OB-0032",
    /* do diário do concurso (evento edicao_ajustada) e do último voto gravado; não fazem parte do pacote medido */
    fechou: "09/12/2026 às 17:55", ultimoVoto: "09/12/2026 às 17:45"
  };
  D.obras = rows("obras").map(function (r) {
    return { c: r[0], ig: r[1] ? "@" + r[1] : "", cid: r[2], v: +r[3], ips: +r[4], ses: +r[5], g10: +r[6], d3: +r[7], uni: +r[8], art: +r[9], u3: +r[10], nota: r[11], pj: +r[12] };
  }).sort(function (a, b) { return b.v - a.v || a.pj - b.pj; });   /* empate em votos: melhor colocação no júri (item 7.6) */
  D.O = function (c) { return D.obras.filter(function (o) { return o.c === c; })[0]; };
  D.A = D.O(D.alvo);
  D.fila = D.obras.filter(function (o) { return o.c !== D.alvo && o.c !== D.juri; });
  D.V = D.fila[0];
  D.outras = D.obras.filter(function (o) { return o.c !== D.alvo; });
  D.redes = rows("redes").map(function (r, i) {
    return { n: i + 1, id: r[0], v: +r[1], ses: +r[2], ini: r[3], fim: r[4], art: r[5] === "1", maior: +r[6], fora: +r[7], med: +r[8], ate2: +r[9], bloco: r[10] };
  });
  var rr = S.resto.split(",");
  D.resto = { v: +rr[0], ips: +rr[1], ses: +rr[2] };
  D.dias = rows("dias").map(function (r) { return { d: r[0], rot: r[0] + "/12", c: +r[1], g: +r[2], e: +r[3] }; });
  D.sessoes = rows("aparelhos").map(function (r, i) {
    return { k: i + 1, rede: +r[0], n: +r[1], id: r[2], contas: +r[3], ini: r[4], fim: r[5], min: +r[6], med: +r[7] };
  });
  D.artredes = rows("artredes").map(function (r) { return { id: r[0], acessos: +r[1], ini: r[2], fim: r[3], v: +r[4] }; });
  D.log = [];
  D.dias.forEach(function (d) {
    (S["L" + d.d] || "").split(";").forEach(function (x) {
      if (!x) return;
      var p = x.split("."), t = p[0];
      D.log.push({ d: d.d, h: +t.slice(0, 2), t: t.slice(0, 2) + ":" + t.slice(2, 4) + ":" + t.slice(4, 6),
        abs: (+d.d) * 86400 + (+t.slice(0, 2)) * 3600 + (+t.slice(2, 4)) * 60 + (+t.slice(4, 6)), rede: +p[1], ses: +p[2] });
    });
  });
  var ult = {}, porSes = {};
  D.log.forEach(function (v, i) {
    v.i = i + 1;
    v.gap = (v.rede > 0 && ult[v.rede] != null) ? v.abs - ult[v.rede] : null;
    if (v.rede > 0) ult[v.rede] = v.abs;
    porSes[v.ses] = (porSes[v.ses] || 0) + 1;
  });
  D.log.forEach(function (v) { v.nses = porSes[v.ses]; });

  var nf = function (n) { return n.toLocaleString("pt-BR"); };
  var pct = function (a, b, d) { d = d || 0; return (b ? 100 * a / b : 0).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }) + "%"; };
  var dur = function (min) { return min >= 120 ? Math.floor(min / 60) + " h " + String(min % 60).padStart(2, "0") + " min" : min + " min"; };
  var seg = function (s) { if (s == null) return "–"; if (s < 120) return s + " s"; if (s < 7200) return Math.round(s / 60) + " min"; return (s / 3600).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " h"; };
  var ext = ["zero", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
  var A = D.A, V = D.V;
  var nRedes = D.redes.reduce(function (s, r) { return s + r.v; }, 0);
  var artConc = D.redes.filter(function (r) { return r.art; });
  var d08 = D.dias.filter(function (d) { return d.d === "08"; })[0];
  var K = {
    alvo: A.c, alvoIg: A.ig, alvoQuem: A.ig + " · " + A.cid, venc: V.c, vencIg: V.ig, vencQuem: V.ig + " · " + V.cid, juri: D.juri,
    medido: D.medido, fechou: D.fechou, ultimoVoto: D.ultimoVoto, total: nf(D.total), contas: nf(D.contas), redesTotal: nf(D.redesTotal), sessoesTotal: nf(D.sessoesTotal),
    alvoVotos: nf(A.v), vencVotos: nf(V.v), vencSes: nf(V.ses), vencRedes: nf(V.ips), vantagem: nf(V.v - D.fila[1].v), segundo: D.fila[1].c,
    nRedes: nf(nRedes), qRedes: ext[D.redes.length] || String(D.redes.length), pctRedes: pct(nRedes, A.v), pctRedes1: pct(nRedes, A.v, 1),
    redesAlvo: nf(A.ips), pctIpAlvo: pct(A.ips, A.v), minRedes100: String(Math.floor(100 * Math.min.apply(null, D.outras.filter(function (o) { return o.v >= 20; }).map(function (o) { return o.ips / o.v; })))), alvoRedes100: String(Math.round(100 * A.ips / A.v)),
    maiorSes: nf(D.sessoes[0].contas), segSes: nf(D.sessoes[1].contas), segMin: nf(D.sessoes[1].min), qSes: nf(D.sessoes.length), nD3: nf(A.d3),
    uni: nf(A.uni), pctUni: pct(A.uni, A.v, 1), foraGrupos: nf(A.v - A.uni),
    nArt: nf(A.art), nArtConc: nf(artConc.reduce(function (s, r) { return s + r.v; }, 0)), qArtConc: ext[artConc.length], maxArtOutras: nf(Math.max.apply(null, D.outras.map(function (o) { return o.art; }))),
    alvo0812: nf(d08.g + d08.e), conc0812: nf(d08.c), pct0812: pct(d08.g + d08.e, d08.c),
    maxPctOutras: pct(Math.ceil(1000 * Math.max.apply(null, D.outras.filter(function (o) { return o.v >= 20; }).map(function (o) { return o.uni / o.v; }))), 1000, 1),
    u3: nf(A.u3), pctU3: pct(A.u3, A.v), anulados: nf(D.anulados), semRede: nf(D.semRede), semSessao: nf(D.semSessao),
    snapHora: D.snapHora, snapTotal: nf(D.snapTotal), snapHash: D.snapHash, regVersao: D.regVersao, regHash: D.regHash
  };
  var fill = function (root) {
    (root || document).querySelectorAll("[data-k]").forEach(function (e) { var v = K[e.dataset.k]; e.textContent = v === undefined ? "?" : v; });
  };

  /* dica ao passar o mouse, focar ou tocar */
  var tip;
  var bindTip = function (el, html) {
    if (!tip) { tip = document.getElementById("tip"); addEventListener("scroll", function () { tip.classList.remove("on"); }, { passive: true }); }
    el.tabIndex = 0;
    var show = function () {
      tip.innerHTML = html; tip.classList.add("on");
      var r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      var x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)), y = r.top - h - 10;
      if (y < 8) y = r.bottom + 10;
      tip.style.left = x + "px"; tip.style.top = y + "px";
    };
    var hide = function () { tip.classList.remove("on"); };
    el.addEventListener("mouseenter", show); el.addEventListener("focus", show);
    el.addEventListener("mouseleave", hide); el.addEventListener("blur", hide);
    el.addEventListener("touchstart", show, { passive: true });
  };
  /* colunas empilhadas: cols = [{rot, g, e, tip}]; g = redes concentradas (laranja), e = outras redes (azul) */
  var colunas = function (ch, xl, cols, rotuloDesde) {
    ch.innerHTML = ""; xl.innerHTML = "";
    ch.style.gridTemplateColumns = xl.style.gridTemplateColumns = "repeat(" + cols.length + ",minmax(0,1fr))";
    var max = Math.max.apply(null, cols.map(function (c) { return c.g + c.e; }).concat([1]));
    cols.forEach(function (c) {
      var t = c.g + c.e, col = document.createElement("div"); col.className = "col";
      col.innerHTML = (t >= rotuloDesde ? '<span class="tot num">' + t + "</span>" : "") +
        (c.g ? '<div class="seg g top" style="height:' + (c.g / max * 78) + '%"></div>' : "") +
        (c.e ? '<div class="seg e' + (c.g ? "" : " top") + '" style="height:' + (c.e / max * 78) + '%"></div>' : "");
      bindTip(col, c.tip); ch.appendChild(col);
      var l = document.createElement("div"); l.textContent = c.rot; xl.appendChild(l);
    });
  };
  /* celular: cada linha de tabela vira um cartão; o rótulo de cada valor vem do cabeçalho da coluna */
  var rotular = function () {
    document.querySelectorAll(".tscroll:not(.logbox) > table").forEach(function (t) {
      var ths = [].map.call(t.querySelectorAll("tr:first-child th"), function (x) { return x.textContent.trim(); });
      if (!ths.length) return;
      t.classList.add("rsp");
      [].forEach.call(t.rows, function (tr, i) {
        if (i === 0) return;
        var c = 0;
        [].forEach.call(tr.cells, function (td) { if (td.colSpan === 1 && ths[c]) td.setAttribute("data-l", ths[c]); c += td.colSpan; });
      });
    });
  };
  window.PBX = { rotular: rotular, D: D, K: K, nf: nf, pct: pct, dur: dur, seg: seg, ext: ext, fill: fill, bindTip: bindTip, colunas: colunas };
})();
