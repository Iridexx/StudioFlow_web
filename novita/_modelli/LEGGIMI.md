# Modelli delle Novità

Questi file non sono pagine del sito: li usa StudioFlow (Impostazioni → Server → Sito pubblico)
quando pubblica le Novità convalidate. StudioFlow li legge da qui, riempie i `{{segnaposto}}` e
scrive nel repository:

- `novita/index.html` da `elenco.html`;
- `novita/<nome>/index.html` da `novita.html`, una per ogni novità;
- `novita/img/` con le copertine chiare e scure;
- `novita/video/` con i video delle novità che ne hanno uno;
- `novita.xml` (RSS);
- in `index.html` il riquadro «Ultime novità» da `home.html`, tra `<!-- novita:inizio -->` e
  `<!-- novita:fine -->` (vuoto finché non c'è nessuna novità pubblicata).

Ogni scheda dell'elenco è `scheda.html`. Per cambiare l'aspetto delle Novità basta cambiare questi
modelli: alla pubblicazione dopo StudioFlow li usa.
