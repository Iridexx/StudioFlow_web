// Tema chiaro/scuro (dal sistema, da ?tema= o dal tasto, ricordato nel browser) e menu del telefono.
// Script nostro, nessuna risorsa di terzi.
// Indirizzo pubblico del server di StudioFlow (Cloudflare Tunnel), dove vanno il modulo della prova e
// gli avvisi delle novità. Vuoto = i moduli si vedono spenti.
// SPENTO finché il server non risponde davvero: per riaccendere scrivere "https://beta.studioflow365.it".
window.SF_SERVER = "";

(function () {
  var dalLink = new URLSearchParams(location.search).get("tema");
  var salvato = null;
  try { salvato = localStorage.getItem("sf-tema"); } catch (e) {}
  var tema = dalLink || salvato || (matchMedia("(prefers-color-scheme: dark)").matches ? "scuro" : "chiaro");
  document.documentElement.dataset.theme = tema;

  function immagini() {
    document.querySelectorAll("img[data-chiaro]").forEach(function (img) {
      img.src = document.documentElement.dataset.theme === "scuro" ? img.dataset.scuro : img.dataset.chiaro;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    immagini();
    var bottone = document.querySelector(".tema");
    if (bottone) bottone.addEventListener("click", function () {
      var nuovo = document.documentElement.dataset.theme === "scuro" ? "chiaro" : "scuro";
      document.documentElement.dataset.theme = nuovo;
      try { localStorage.setItem("sf-tema", nuovo); } catch (e) {}
      immagini();
    });
    iscrizioni();
    filtri();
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
