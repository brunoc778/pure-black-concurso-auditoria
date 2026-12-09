/* Pure Black · CORUN × Amorin: entrada do resultado preliminar (Claude, 09/12/2026).
   Carregado no <head> do index.html do concurso, antes do programa da página. Faz três coisas, todas só no navegador:
   1. quem chega pelo endereço puro do concurso (sem link de obra, convite, login nem âncora) vê primeiro a página do resultado;
   2. dentro do concurso, põe uma faixa e um link para o resultado onde o placar aparece (ou avisa que está oculto);
   3. se o placar voltar a aparecer, a obra desclassificada vai para o fim da lista, riscada, com o motivo e o link do relatório.
   Não grava nada, não lê conta de ninguém. Volta: tirar do index.html a linha <script> que carrega este arquivo. */
(function () {
  "use strict";
  var BASE = "/pure-black/competicao/", RES = BASE + "resultado/", REL = RES + "relatorio-tecnico.html", ALVO = "OB-0032";
  var RASTREIO = /^(utm_[a-z_]+|fbclid|gclid|gad_source|gad_campaignid|gbraid|wbraid|igshid|srsltid)$/i;

  /* 1. entrada */
  try {
    var L = window.location, puro = /^\/pure-black\/competicao\/(index\.html)?$/.test(L.pathname) && !L.hash;
    if (puro) new URLSearchParams(L.search).forEach(function (v, k) { if (!RASTREIO.test(k)) puro = false; });
    if (puro) { L.replace(RES); return; }
  } catch (e) { /* navegador antigo: segue para o concurso */ }

  /* 3a. placar: a desclassificada sai da frente (o programa da página monta líderes e os 5 primeiros pela ordem da lista) */
  var alvoNoFim = false, nativo = window.fetch;
  if (typeof nativo === "function") {
    window.fetch = function (rec, opc) {
      var p = nativo.call(window, rec, opc), url = "";
      try { url = typeof rec === "string" ? rec : (rec && rec.url) || ""; } catch (e) { url = ""; }
      if (url.indexOf("/functions/v1/corun-concurso") < 0 || url.indexOf("action=scoreboard") < 0) return p;
      return p.then(function (r) {
        if (!r || !r.ok) return r;
        return r.clone().json().then(function (j) {
          var lista = j && j.data && j.data.popular, i = -1;
          if (!Array.isArray(lista) || !lista.length) { alvoNoFim = false; return r; }
          lista.forEach(function (o, k) { if (o && o.code === ALVO) i = k; });
          if (i < 0) { alvoNoFim = false; return r; }
          lista.push(lista.splice(i, 1)[0]);
          lista.forEach(function (o, k) { if (o && typeof o.position === "number") o.position = k + 1; });
          alvoNoFim = true;
          var h = new Headers(r.headers); h.delete("content-length"); h.delete("content-encoding");
          return new Response(JSON.stringify(j), { status: r.status, statusText: r.statusText, headers: h });
        }).catch(function () { return r; });
      });
    };
  }

  /* 2 e 3b. faixa, link e marca da desclassificada */
  var CSS = ".pb-res-faixa{display:block;background:#fc5a0a;color:#120e0c;text-align:left;font:700 16px/1.25 system-ui,-apple-system,'Segoe UI',sans-serif;padding:9px 200px 10px 18px;text-decoration:none}.pb-res-faixa small{display:block;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.82}.pb-res-faixa strong{display:block;font-weight:800}" +
    ".pb-res-faixa:hover{filter:brightness(1.08)}.pb-res-faixa:focus-visible{outline:3px solid #fff;outline-offset:-3px}" +
    ".pb-res-link{display:block;margin:12px 0;padding:14px 16px;border:1px solid #fc5a0a;border-radius:10px;background:rgba(252,90,10,.12);color:#f2e4ca;font-weight:700;font-size:15px;line-height:1.4;text-decoration:none}" +
    ".pb-res-link b{color:#fc5a0a;font-weight:700}" +
    "li.pb-desc .pb-ranking-artist strong,li.pb-desc .pb-ranking-value{text-decoration:line-through;text-decoration-thickness:2px;opacity:.62}" +
    "li.pb-desc .pb-ranking-position{font-size:0}li.pb-desc .pb-ranking-position::after{content:'\\2013';font-size:16px}" +
    "li.pb-desc .pb-score-bar{opacity:.3}" +
    ".pb-desc-nota{grid-column:1/-1;display:block;margin-top:6px;color:#ff8a66;font-size:14px;font-weight:700;line-height:1.4;text-decoration:underline;text-underline-offset:3px}";
  var novo = function (tag, cls, href, html) { var e = document.createElement(tag); e.className = cls; if (href) e.setAttribute("href", href); e.innerHTML = html; return e; };
  /* quem chega por .../#gallery (botão "Ver a galeria" do resultado) entra na galeria: o programa da página só a abre pelo clique em "Votar" */
  var abrirGaleria = false; try { abrirGaleria = window.location.hash === "#gallery"; } catch (e) { abrirGaleria = false; }
  var marcar = function () {
    var i, p, t, viz;
    if (abrirGaleria) { t = document.querySelector('a.vote-link[href="#gallery"]'); if (t) { abrirGaleria = false; t.click(); } }
    if (document.body && !document.querySelector(".pb-res-faixa")) document.body.insertBefore(novo("a", "pb-res-faixa", RES, "<small>Resultado preliminar no ar</small><strong>Ver os vencedores \u2192</strong>"), document.body.firstChild);
    var ehAviso = function (e) { var x = e && e.className === "pb-notice" ? (e.textContent || "") : ""; return x.indexOf("placar est") >= 0 || x.indexOf("Lideran") === 0; };
    var links = document.querySelectorAll("a.pb-res-link");
    for (i = 0; i < links.length; i++) { t = links[i]; if (t.getAttribute("data-pb") === "oculto" ? !ehAviso(t.previousElementSibling) : !(alvoNoFim && t.nextElementSibling && t.nextElementSibling.tagName === "OL")) t.parentNode.removeChild(t); }
    var avisos = document.querySelectorAll("p.pb-notice");
    for (i = 0; i < avisos.length; i++) {
      p = avisos[i]; viz = p.nextElementSibling;
      if (ehAviso(p) && !(viz && viz.className === "pb-res-link")) { t = novo("a", "pb-res-link", RES + "#popular", "<b>O placar final est\u00e1 na p\u00e1gina do resultado.</b> Ver os vencedores, os votos e as notas do j\u00fari \u2192"); t.setAttribute("data-pb", "oculto"); p.parentNode.insertBefore(t, p.nextSibling); }
    }
    var ol = document.querySelector('ol.pb-ranking-list[aria-label="Placar popular"]'), ult = ol && alvoNoFim ? ol.lastElementChild : null;
    var marcados = document.querySelectorAll("li.pb-desc");
    for (i = 0; i < marcados.length; i++) if (marcados[i] !== ult) { marcados[i].classList.remove("pb-desc"); t = marcados[i].querySelector(".pb-desc-nota"); if (t) t.parentNode.removeChild(t); }
    if (ult && !ult.classList.contains("pb-desc")) {
      ult.classList.add("pb-desc");
      ult.appendChild(novo("a", "pb-desc-nota", REL, "Desclassificada por votos irregulares. Ver as informa\u00e7\u00f5es \u2192"));
    }
    if (ol && alvoNoFim && !(ol.previousElementSibling && ol.previousElementSibling.className === "pb-res-link"))
      ol.parentNode.insertBefore(novo("a", "pb-res-link", RES + "#aviso", "<b>Obra " + ALVO + " desclassificada por votos irregulares.</b> Ver o aviso e todos os detalhes \u2192"), ol);
  };
  var pendente = false, agendar = function () { if (pendente) return; pendente = true; (window.requestAnimationFrame || setTimeout)(function () { pendente = false; try { marcar(); } catch (e) { /* a página segue sem a marca */ } }); };
  var ligar = function () {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    agendar();
    if (window.MutationObserver) new MutationObserver(agendar).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ligar); else ligar();
})();
