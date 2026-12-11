/* Pure Black · CORUN × Amorin: página de entrada do resultado. Nenhum número mora aqui: votos saem de PB.S (dados.js) por base.js,
   notas do júri saem de PB.S.jmeta, PB.S.jurados e PB.S.juri (mesmo arquivo, com md5 conferido). */
(function () {
  "use strict";
  var X = PBX, D = X.D, K = X.K, nf = X.nf, S = PB.S, $ = function (id) { return document.getElementById(id); };
  var dec = function (v, d) { return (+v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var CIDADE = { "Sao jose dos campos": "São José dos Campos" };   /* grafia digitada pelo participante -> nome oficial da cidade */
  var cidade = function (o) { var p = o.cid.split("/"); return (CIDADE[p[0]] || p[0]) + (p[1] ? "/" + p[1] : ""); };

  /* ---- júri ---- */
  var jm = S.jmeta.split(","), jurados = S.jurados.split(";").map(function (r) { var p = r.split(","); return p[1].charAt(0).toUpperCase() + p[1].slice(1); });
  var J = S.juri.split(";").map(function (r) {
    var p = r.split(",");
    return { c: p[0], ig: p[1] ? "@" + p[1] : "", pos: +p[2], media: p[3], crit: p.slice(4, 8), notas: p[8].split("|").map(function (n) { return n.split("/"); }) };
  });
  var J1 = J[0], OJ = D.O(J1.c);
  if (J1.c !== K.juri || J1.pos !== 1) throw new Error("vencedor do júri não bate com o pacote de votos");

  X.fill();
  var XV = {
    jNotaRot: "Nota " + dec(J1.media, 2), jIg: J1.ig, jCid: cidade(OJ), pVotosRot: K.vencVotos + " votos", pCid: cidade(D.V), qtRedes: String(D.redes.length),
    jNotas: nf(+jm[2]), jObras: jm[5], jQt: X.ext[+jm[4]] || jm[4], jMedia: dec(J1.media, 3), jCod: J1.c + " · " + J1.ig, jImp: nf(+jm[3]), jMedido: jm[0].replace(" ", " às ")
  };
  document.querySelectorAll("[data-x]").forEach(function (e) { var v = XV[e.dataset.x]; e.textContent = v === undefined ? "?" : v; });
  $("jurados").innerHTML = jurados.map(function (n, i) { return "<li><small>Jurado " + (i + 1) + "</small>" + n + "</li>"; }).join("");

  /* ---- placar popular: a desclassificada aparece riscada, com o motivo e o link ---- */
  (function () {
    var h = "<tr><th>Posição</th><th>Obra</th><th class='r'>Votos</th></tr>", pos = 0;
    D.obras.forEach(function (o, i) {
      var cls = i >= 10 ? "oculta" : "", p, obra, v = nf(o.v);
      if (o.c === D.alvo) {
        cls += " fora alvo"; p = "–"; v = "<s>" + v + "</s>";
        obra = "<strong><s>" + o.c + "</s></strong> <span class='pill crit' style='margin-left:6px'>Desclassificada</span><br><span class='muted'><s>" + o.ig + "</s></span><br><span class='small'>Votos irregulares. <a href='relatorio-tecnico.html'>Ver as informações <span aria-hidden='true'>→</span></a></span>";
      } else if (o.c === D.juri) {
        p = "–"; obra = "<strong>" + o.c + "</strong> <span class='pill' style='margin-left:6px'>Vencedor do júri</span><br><span class='muted'>" + o.ig + " · não disputa o prêmio popular</span>";
      } else {
        pos++; p = pos + "º"; if (pos === 1) cls += " venc";
        obra = "<strong>" + o.c + "</strong>" + (pos === 1 ? " <span class='pill lar' style='margin-left:6px'>Vencedora</span>" : "") + "<br><span class='muted'>" + o.ig + "</span>";
      }
      h += "<tr class='" + cls.trim() + "'><td class='num'>" + p + "</td><td>" + obra + "</td><td class='r num'>" + v + "</td></tr>";
    });
    $("tbPop").innerHTML = h;
  })();

  /* ---- recontagem (os mesmos quatro critérios do relatório técnico) ---- */
  (function () {
    var A = D.A, crit = [
      ["Como a urna fechou", "todos os votos registrados", function (o) { return o.v; }],
      ["Um voto por sessão de navegador", "contas da mesma aba contam uma vez", function (o) { return o.ses; }],
      ["Sem os votos agrupados", "fora rede com 10+ e sessão com 3+", function (o) { return o.v - o.uni; }],
      ["Um voto por rede", "o critério mais duro; pune também quem divide a internet sem má intenção", function (o) { return o.ips; }]
    ];
    var h = "<tr><th>Critério</th><th>1º</th><th>2º</th><th>3º</th><th class='nw'>" + D.alvo + "</th></tr>";
    crit.forEach(function (c) {
      var ord = D.obras.slice().sort(function (a, b) { return c[2](b) - c[2](a) || a.pj - b.pj; });
      var pos = ord.map(function (o) { return o.c; }).indexOf(D.alvo) + 1;
      var cel = function (o) { return "<td class='num nw'><strong>" + o.c + "</strong><br>" + nf(c[2](o)) + "</td>"; };
      h += "<tr><td><strong>" + c[0] + "</strong><br><span class='muted small'>" + c[1] + "</span></td>" + cel(ord[0]) + cel(ord[1]) + cel(ord[2]) + "<td class='num nw'><strong>" + pos + "º</strong><br>" + nf(c[2](A)) + "</td></tr>";
    });
    $("tbRec").innerHTML = h;
  })();

  /* ---- júri: nota final, média por critério e as quatro notas de cada jurado ---- */
  (function () {
    var h = "<tr><th>Posição</th><th>Obra</th><th class='r'>Nota final</th><th class='r cm'>Técnica</th><th class='r cm'>Composição</th><th class='r cm'>Criatividade</th><th class='r cm'>Dificuldade</th>" +
      jurados.map(function (n) { return "<th class='r'>" + n + "</th>"; }).join("") + "</tr>";
    J.forEach(function (o, i) {
      h += "<tr class='" + (i >= 10 ? "oculta" : "") + (i === 0 ? " venc" : "") + "'><td class='num'>" + o.pos + "º</td><td><strong>" + o.c + "</strong>" + (i === 0 ? " <span class='pill lar' style='margin-left:6px'>Vencedor</span>" : "") +
        "<br><span class='muted'>" + o.ig + "</span></td><td class='r num'><strong>" + dec(o.media, 3) + "</strong></td>" +
        o.crit.map(function (c) { return "<td class='r num cm'>" + dec(c, 2) + "</td>"; }).join("") +
        o.notas.map(function (n) { return "<td class='r nj'><span class='q'>" + n.map(function (v) { return "<i>" + v.replace(".", ",") + "</i>"; }).join("") + "</span></td>"; }).join("") + "</tr>";
    });
    $("tbJuri").innerHTML = h;
  })();

  [["btPop", "tbPop"], ["btJuri", "tbJuri"]].forEach(function (p) {
    var b = $(p[0]), t = $(p[1]);
    b.addEventListener("click", function () { var ab = t.classList.toggle("aberta"); b.setAttribute("aria-expanded", ab); b.textContent = ab ? "Mostrar só as 10 primeiras" : "Ver as 38 obras"; });
  });
  X.rotular();
  $("tbPop").classList.remove("rsp");   /* três colunas cabem no celular: o placar continua tabela */

  /* ---- desenhos dos 3 passos (quadro de 240 x 118; letra nunca abaixo de 13) ---- */
  (function () {
    var LEG = "fill='#d6c8b0' font-family='PB Mont,system-ui,sans-serif' font-weight='600' font-size='14'", NUM = "fill='#f2e4ca' font-family='PB Pure,Anton,Impact,sans-serif'";
    var g = "", q = D.sessoes[0].contas, col = 12, i;
    for (i = 0; i < q; i++) { var cx = 105 + (i % col) * 11.5, y = 6 + Math.floor(i / col) * 27; g += "<circle cx='" + cx + "' cy='" + (y + 4.2) + "' r='3.1'/><path d='M" + (cx - 4.7) + " " + (y + 20) + "C" + (cx - 4.7) + " " + (y + 8.8) + " " + (cx + 4.7) + " " + (y + 8.8) + " " + (cx + 4.7) + " " + (y + 20) + "z'/>"; }
    $("gente").innerHTML = g;
    var n = D.redes.length, pw = 240 / n, r = "";
    D.redes.forEach(function (d, k) {
      var cx = pw / 2 + k * pw, cy = 40;
      [15, 9.6, 4.6].forEach(function (rr) { var a = rr * Math.cos(Math.PI * 0.22), b = rr * Math.sin(Math.PI * 0.22); r += "<path d='M" + (cx - a) + " " + (cy - b) + "A" + rr + " " + rr + " 0 0 1 " + (cx + a) + " " + (cy - b) + "' fill='none' stroke='#fc5a0a' stroke-width='3' stroke-linecap='round'/>"; });
      r += "<circle cx='" + cx + "' cy='" + (cy - 0.5) + "' r='2' fill='#fc5a0a'/><text x='" + cx + "' y='76' text-anchor='middle' " + NUM + " font-size='21'>" + nf(d.v) + "</text>";
    });
    $("redes").innerHTML = r + "<text x='120' y='108' text-anchor='middle' " + LEG + ">votos saídos de cada rede</text>";
    var mx = Math.max.apply(null, D.dias.map(function (d) { return d.g + d.e; })), bw = 240 / D.dias.length, s = "";
    D.dias.forEach(function (d, k) {
      var v = d.g + d.e, hh = Math.max(2, 54 * v / mx), x = k * bw + 4, ult = k >= D.dias.length - 3, m = x + (bw - 8) / 2;
      s += "<rect x='" + x + "' y='" + (76 - hh) + "' width='" + (bw - 8) + "' height='" + hh + "' rx='2' fill='" + (ult ? "#fc5a0a" : "#f2e4ca") + "'/>" +
        "<text x='" + m + "' y='" + (76 - hh - 4) + "' text-anchor='middle' " + NUM + " font-size='15'>" + nf(v) + "</text>" +
        "<text x='" + m + "' y='93' text-anchor='middle' " + LEG + ">" + parseInt(d.rot, 10) + "</text>";
    });
    $("dias").innerHTML = s + "<text x='120' y='113' text-anchor='middle' " + LEG + ">dia de dezembro</text>";
  })();

  /* ---- identidade do anúncio: respingo nas letras e faixa rasgada (mesma receita da peça; semente fixa) ---- */
  var rnd = function (seed) { var s = seed >>> 0; return function () { return ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }; };
  var COR = { cre: "#f2e4ca", lar: "#fc5a0a" }, ESCURO = "#0c0908";
  var svgFundo = function (w, h, cor, n, rMin, rMax, seed) {
    var g = rnd(seed), c = "", i;
    for (i = 0; i < n; i++) c += "<circle cx='" + (g() * w).toFixed(1) + "' cy='" + (g() * h).toFixed(1) + "' r='" + (rMin + Math.pow(g(), 1.6) * (rMax - rMin)).toFixed(2) + "'/>";
    return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h + "' viewBox='0 0 " + w + " " + h + "' preserveAspectRatio='none'><rect width='100%' height='100%' fill='" + cor + "'/><g fill='" + ESCURO + "'>" + c + "</g></svg>") + '")';
  };
  var pintar = function () {
    document.querySelectorAll("[data-resp]").forEach(function (e, k) {
      var b = e.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height); if (w < 8 || h < 8) return;
      var u = h * 0.74, n = Math.min(1500, Math.round(w * h / (u * u) * 120));
      e.style.backgroundImage = svgFundo(w, h, COR[e.dataset.resp], n, u * 0.008, u * 0.026, 1000 + k); e.classList.add("resp");
    });
    document.querySelectorAll("[data-faixa]").forEach(function (e, k) {
      var b = e.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height); if (w < 8 || h < 8) return;
      var g = rnd(55 + 17 * k), p = [], x, y, j = Math.max(1.5, h * 0.035), passo = Math.max(8, h * 0.16);
      for (x = 0; x <= w; x += passo) p.push((x / w * 100).toFixed(2) + "% " + (g() * j).toFixed(1) + "px");
      for (y = passo; y < h; y += passo) p.push("calc(100% - " + (g() * j).toFixed(1) + "px) " + (y / h * 100).toFixed(2) + "%");
      for (x = w; x >= 0; x -= passo) p.push((x / w * 100).toFixed(2) + "% calc(100% - " + (g() * j).toFixed(1) + "px)");
      for (y = h - passo; y > 0; y -= passo) p.push((g() * j).toFixed(1) + "px " + (y / h * 100).toFixed(2) + "%");
      e.style.clipPath = "polygon(" + p.join(",") + ")";
      e.style.backgroundImage = svgFundo(w, h, COR.lar, Math.min(900, Math.round(w / h * 46)), h * 0.008, h * 0.03, 91 + k);
    });
  };
  var t; (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(pintar);
  addEventListener("resize", function () { clearTimeout(t); t = setTimeout(pintar, 180); });

  /* aberta dentro da página do concurso (moldura): o que sai desta página abre na janela inteira */
  if (window.top !== window.self) document.querySelectorAll("a[href]").forEach(function (a) { if (a.getAttribute("href").charAt(0) !== "#") a.target = "_top"; });
})();
