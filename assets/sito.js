// Tema chiaro/scuro (dal sistema, da ?tema= o dal tasto, ricordato nel browser) e menu del telefono.
// Script nostro, nessuna risorsa di terzi.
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
})();
