// Tema chiaro/scuro (dal sistema, da ?tema= o dal tasto, ricordato nel browser) e menu del telefono.
// Script nostro, nessuna risorsa di terzi.
// Indirizzo pubblico del server di StudioFlow (Cloudflare Tunnel), dove vanno il modulo della prova e
// gli avvisi delle novità. Vuoto = i moduli si vedono spenti.
window.SF_SERVER = "https://beta.studioflow365.it";
// Pagina Ko-fi di StudioFlow per il bottone fisso «Sostieni» (se il server ne dà un'altra, vale quella).
window.SF_KOFI = "https://ko-fi.com/N6G72CYNXD";

// Servizi sul sito (pagina servizi/): "on" sul sito, "prova" solo con il link di prova
// (?prova=<codice>), "off" spento. Il blocco tra i due segni lo riscrive StudioFlow
// (Impostazioni → Server → Sito pubblico → Servizi sul sito): non cambiarne la forma.
/* servizi:inizio */
window.SF_SERVIZI = {"pagina":"on","dxf":"on","scansioni":"on","stampa":"on","automatica":"off","prova":""};
/* servizi:fine */

(function () {
  var dalLink = new URLSearchParams(location.search).get("tema");
  var salvato = null;
  try { salvato = localStorage.getItem("sf-tema"); } catch (e) {}
  var tema = dalLink || salvato || (matchMedia("(prefers-color-scheme: dark)").matches ? "scuro" : "chiaro");
  document.documentElement.dataset.theme = tema;

  // Servizi: classi sulla pagina subito, prima che si veda (niente sfarfallio). Un servizio spento
  // sparisce dalla pagina; pagina spenta o nessun servizio = niente voce Servizi e pagina «non
  // disponibili». «In prova» = come spento, tranne per chi ha aperto il link di prova (ricordato nel
  // browser): per lui si vede, con la fascia «In prova». Il link non è una password: tiene solo la
  // pagina fuori dal menu e dai motori di ricerca.
  var servizi = window.SF_SERVIZI || {};
  var codice = String(servizi.prova || "");
  var html = document.documentElement;
  var conLink = false;
  if (codice) {
    var dalLinkProva = new URLSearchParams(location.search).get("prova");
    try {
      if (dalLinkProva === codice) localStorage.setItem("sf-prova", codice);
      conLink = localStorage.getItem("sf-prova") === codice;
    } catch (e) { conLink = dalLinkProva === codice; }
  }
  // anche la forma vecchia (true/false e «tutti»)
  function stato(v) { return v === false || v === "off" ? "off" : v === "prova" ? "prova" : "on"; }
  var inProva = false;
  function visibile(v) {
    var st = stato(v);
    if (st === "prova" && conLink) inProva = true;
    return st === "on" || (st === "prova" && conLink);
  }
  var accesi = 0;
  // «automatica» (senza tecnico) è arrivata dopo: se StudioFlow non l'ha ancora scritta resta spenta.
  ["dxf", "scansioni", "stampa", "automatica"].forEach(function (k) {
    if (visibile(k === "automatica" && servizi[k] === undefined ? "off" : servizi[k])) accesi++;
    else html.classList.add("sf-off-" + k);
  });
  var pagina = servizi.pagina !== undefined ? servizi.pagina : servizi.tutti;
  var paginaSu = visibile(pagina);
  if (!paginaSu || accesi === 0) html.classList.add("sf-off-servizi");
  if (inProva && paginaSu && accesi > 0) html.classList.add("sf-prova");
  // pagina non pubblica (spenta o in prova): fuori dai motori di ricerca
  if (stato(pagina) !== "on" && /\/servizi\/(index\.html)?$/.test(location.pathname)) {
    var robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
  }

  function contaCelle() {
    document.querySelectorAll(".cells[data-conta]").forEach(function (g) {
      var n = 0;
      Array.prototype.forEach.call(g.children, function (c) { if (getComputedStyle(c).display !== "none") n++; });
      g.classList.remove("c1", "c2", "c3", "c4");
      g.classList.add("c" + Math.max(1, Math.min(4, n)));
    });
  }

  function immagini() {
    document.querySelectorAll("img[data-chiaro]").forEach(function (img) {
      img.src = document.documentElement.dataset.theme === "scuro" ? img.dataset.scuro : img.dataset.chiaro;
    });
  }

  // Versione del motore di conversione, letta da StudioFlow (se non risponde resta quella scritta).
  function versioneMotore() {
    var dove = document.querySelectorAll("[data-motore]");
    if (!dove.length || !window.fetch) return;
    fetch((window.SF_SERVER || "https://beta.studioflow365.it") + "/api/lavori/motore")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (m) {
        if (!m || !m.label) return;
        Array.prototype.forEach.call(dove, function (el) { el.textContent = "motore " + m.label; });
      })
      .catch(function () {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    immagini();
    contaCelle();
    versioneMotore();
    var bottone = document.querySelector(".tema");
    if (bottone) bottone.addEventListener("click", function () {
      var nuovo = document.documentElement.dataset.theme === "scuro" ? "chiaro" : "scuro";
      document.documentElement.dataset.theme = nuovo;
      try { localStorage.setItem("sf-tema", nuovo); } catch (e) {}
      immagini();
    });
    iscrizioni();
    filtri();
    sostieni();
    var apri = document.querySelector(".apri");
    var nav = document.querySelector(".nav");
    if (apri && nav) {
      apri.addEventListener("click", function () {
        var aperto = nav.classList.toggle("aperto");
        apri.setAttribute("aria-expanded", aperto ? "true" : "false");
      });
      nav.querySelectorAll(".menu a").forEach(function (a) {
        a.addEventListener("click", function () { nav.classList.remove("aperto"); apri.setAttribute("aria-expanded", "false"); });
      });
    }
  });

  // «Sostieni StudioFlow» (Eifel 23/12/2026): se l'amministratore del server ha acceso la pagina,
  // voce «Sostieni» nel menu e finestrella con l'obiettivo di adesso, al massimo una volta ogni 6 ore.
  function sostieni() {
    var fisso = bottoneFisso(window.SF_KOFI);
    var server = (window.SF_SERVER || "").replace(/\/+$/, "");
    if (!server || !window.fetch) return;
    fetch(server + "/api/donazioni/pubblico")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var d = j && j.donate;
        if (!d || !/^https:\/\/(www\.)?ko-fi\.com\//.test(d.kofiUrl)) return;
        if (fisso) fisso.href = d.kofiUrl;
        voce(d.kofiUrl);
        finestra(d);
      })
      .catch(function () {});
  }

  function el(tag, cls, testo) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (testo) e.textContent = testo;
    return e;
  }

  function euro(c) {
    return Math.round(c / 100).toLocaleString("it-IT", { useGrouping: "always" }) + " €";
  }

  function voce(url) {
    var menu = document.querySelector(".menu");
    if (!menu || menu.querySelector(".dona-voce")) return;
    var a = el("a", "dona-voce", "♥ Sostieni");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    var prima = menu.querySelector(".btn-m");
    menu.insertBefore(a, prima);
  }

  function finestra(d) {
    var K = "sf-dona-sito", D = 6 * 36e5;
    try { if (Date.now() - (+localStorage.getItem(K) || 0) < D) return; } catch (e) {}
    var fondo = el("div", "dona");
    fondo.setAttribute("role", "dialog");
    fondo.setAttribute("aria-modal", "true");
    fondo.setAttribute("aria-label", "Sostieni StudioFlow");
    var box = el("div", "dona-box");
    var x = el("button", "dona-x", "×");
    x.type = "button";
    x.setAttribute("aria-label", "Chiudi");
    box.appendChild(x);
    box.appendChild(el("p", "k mono", "Sostieni StudioFlow"));
    box.appendChild(el("h3", "", "Ti piace quello che costruiamo?"));
    box.appendChild(el("p", "mut", "StudioFlow lo costruiamo ogni giorno, in due. Se ti piace il nostro lavoro, aiutaci a farlo crescere con una piccola donazione."));
    if (d.goal) {
      var g = el("div", "dona-goal");
      g.appendChild(el("small", "mono", "Obiettivo di adesso · " + d.goal.n + " di " + d.goal.of));
      g.appendChild(el("b", "", (d.goal.icon ? d.goal.icon + " " : "") + d.goal.name));
      var barra = el("div", "dona-barra");
      var pieno = el("span");
      pieno.style.width = Math.min(100, Math.max(0, +d.goal.pct || 0)) + "%";
      barra.appendChild(pieno);
      g.appendChild(barra);
      var numeri = el("div", "dona-numeri mono");
      numeri.appendChild(el("span", "", euro(d.goal.raisedCents) + " di " + euro(d.goal.targetCents)));
      numeri.appendChild(el("span", "", d.goal.pct + "%"));
      g.appendChild(numeri);
      box.appendChild(g);
    }
    var tasti = el("div", "dona-tasti");
    var dopo = el("button", "btn", "Continua a leggere");
    dopo.type = "button";
    var kofi = el("a", "btn dona-kofi", "☕ Sostieni su Ko-fi");
    kofi.href = d.kofiUrl;
    kofi.target = "_blank";
    kofi.rel = "noopener";
    tasti.appendChild(dopo);
    tasti.appendChild(kofi);
    box.appendChild(tasti);
    box.appendChild(el("p", "dona-nota", "Al massimo una volta ogni 6 ore. Il pagamento passa da Ko-fi: noi non vediamo i dati della carta."));
    fondo.appendChild(box);
    function chiudi() { fondo.classList.remove("on"); setTimeout(function () { fondo.remove(); }, 200); }
    x.addEventListener("click", chiudi);
    dopo.addEventListener("click", chiudi);
    kofi.addEventListener("click", function () { setTimeout(chiudi, 300); });
    fondo.addEventListener("click", function (e) { if (e.target === fondo) chiudi(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(); });
    setTimeout(function () {
      document.body.appendChild(fondo);
      requestAnimationFrame(function () { fondo.classList.add("on"); });
      try { localStorage.setItem(K, String(Date.now())); } catch (e) {}
    }, 4000);
  }

  // Bottone fisso «Sostieni su Ko-fi» in basso a sinistra, sempre visibile (Eifel 23/12/2026).
  // Fatto da noi, senza lo script di Ko-fi.
  function bottoneFisso(url) {
    if (!/^https:\/\/(www\.)?ko-fi\.com\//.test(url || "") || document.querySelector(".dona-fisso")) return null;
    var a = el("a", "dona-fisso", "");
    a.appendChild(el("span", "dona-fisso-tazza", "☕"));
    a.appendChild(el("span", "dona-fisso-testo", "Sostieni su Ko-fi"));
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Sostieni StudioFlow su Ko-fi");
    document.body.appendChild(a);
    return a;
  }

  // «Avvisami delle novità»: manda l'email al server, che risponde con una mail di conferma.
  function iscrizioni() {
    var server = (window.SF_SERVER || "").replace(/\/+$/, "");
    document.querySelectorAll("form[data-iscriviti]").forEach(function (form) {
      var esito = form.querySelector(".iscr-esito");
      var bottone = form.querySelector("button");
      function mostra(tipo, testo) { esito.innerHTML = '<div class="msg ' + tipo + '">' + testo + "</div>"; }
      if (!server) {
        form.querySelectorAll("input, button").forEach(function (el) { el.disabled = true; });
        mostra("warn", "Gli avvisi partono a breve: torna a trovarci.");
        return;
      }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;
        bottone.disabled = true;
        fetch(server + "/api/sito/iscriviti", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email.value, privacy: form.privacy.checked, website: form.website.value }),
        })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (x) {
            if (x.ok) {
              form.querySelector(".iscr-row").hidden = true;
              mostra("ok", "<b>Quasi fatto.</b> Ti abbiamo mandato una mail: premi il link dentro per confermare.");
            } else mostra("err", (x.j.error || "Non è andata.") + " Riprova.");
          })
          .catch(function () { mostra("warn", "Il server ora non risponde: riprova tra qualche minuto."); })
          .then(function () { bottone.disabled = false; });
      });
    });
  }

  // Filtri per area nella pagina Novità.
  function filtri() {
    var barra = document.querySelector("[data-filtri]");
    if (!barra) return;
    barra.addEventListener("click", function (e) {
      var voce = e.target.closest("span[data-area]");
      if (!voce) return;
      barra.querySelectorAll("span").forEach(function (s) { s.classList.toggle("on", s === voce); });
      if (barra.scrollWidth > barra.clientWidth) voce.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      var area = voce.dataset.area;
      document.querySelectorAll(".post[data-area]").forEach(function (p) {
        p.hidden = area !== "" && p.dataset.area !== area;
      });
      // Se l'elenco è già scorso sotto i filtri, si torna all'inizio dei risultati.
      var elenco = barra.nextElementSibling, alto = barra.getBoundingClientRect().bottom;
      if (elenco && elenco.getBoundingClientRect().top < alto) {
        window.scrollTo({ top: window.scrollY + elenco.getBoundingClientRect().top - alto, behavior: "smooth" });
      }
    });
  }
})();
