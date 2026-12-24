# StudioFlow_web

Sito pubblico di StudioFlow, pubblicato con GitHub Pages su https://studioflow365.it (file `CNAME`;
i DNS sono su Cloudflare: record A di GitHub Pages su `@` e CNAME `www`, tutti «DNS only»):

- `index.html`: home. Tra `<!-- novita:inizio -->` e `<!-- novita:fine -->` StudioFlow scrive il
  riquadro «Ultime novità»: non scrivere a mano lì dentro;
- `novita/`: pagina Novità. La scrive StudioFlow (Impostazioni → Server → Sito pubblico) quando
  l'amministratore convalida una novità: `novita/index.html`, `novita/<nome>/index.html`,
  `novita/img/`, `novita/video/` e `novita.xml` (feed RSS). I modelli sono in `novita/_modelli/` (vedi il LEGGIMI):
  per cambiare la grafica delle novità si cambiano i modelli, non le pagine generate;
- `assets/`: `sito.css` (grafica comune, tema chiaro e scuro), `sito.js` (tema, menu del telefono,
  filtri delle novità, casella «Avvisami delle novità»), `icona.svg`. In `sito.js`,
  `window.SF_SERVER` è l'indirizzo pubblico del server di StudioFlow (vuoto = moduli spenti);
- `privacy/`: informativa privacy, compreso il collegamento con gli account Google, la richiesta di
  invito alla prova (`#prova`) e gli avvisi delle novità (`#novita`);
- `servizi/`: pagina «Servizi» (voce del menu con sottomenu su ogni pagina, anche nei modelli delle
  Novità): conversione delle tavole in DXF e tavola da più scansioni. I lavori li svolge
  e li fattura lo studio indicato nella pagina; il tasto porta al modulo pubblico delle Lavorazioni
  esterne di StudioFlow (`/lavori/<studio>` sul server). I prezzi sono scritti a mano: se cambiano in
  StudioFlow → Servizi e prezzi vanno cambiati anche qui. Quali servizi si vedono lo decide StudioFlow
  (Impostazioni → Server → Sito pubblico → Servizi sul sito), che riscrive `window.SF_SERVIZI` in
  `assets/sito.js` ("on", "prova" = solo con il link `servizi/?prova=<codice>`, "off") tra `/* servizi:inizio */` e `/* servizi:fine */`: ogni parte di un servizio ha
  `data-servizio="dxf|scansioni|stampa"`, il link alla pagina nel cartiglio `data-link-servizi`;
- `betatester/`: pagina «Diventa betatester» con il modulo di richiesta. Il modulo manda i dati al
  server della prova (indirizzo nel `<meta name="studioflow-prova">` della pagina oppure in
  `window.SF_SERVER`; vuoti = richieste non ancora aperte), che li accetta solo dai siti scritti in StudioFlow → Impostazioni → Server →
  Inviti alla prova. Contro lo spam: casella trappola, niente link, 3 richieste al giorno dallo
  stesso indirizzo; ogni richiesta si accetta a mano;
- `google/ritorno/`: pagina di ritorno del collegamento con Google (OAuth). Rimanda il browser al
  server dell'ufficio indicato nel parametro `state`, solo se è un indirizzo di rete interna,
  Tailscale (100.64–127.x) o localhost. Non salva nulla e non carica risorse esterne.

Il piano è in `docs/PIANO_INTEGRAZIONE_GOOGLE.md` del repository di StudioFlow (§ 3.1 e § 3.5).

## Regole

- Repository pubblico: mai chiavi, password, client secret o dati di clienti.
- Nessuno script, font o statistica di terzi (gli unici script sono i nostri: `assets/sito.js` e il modulo di betatester/).
- Modifiche solo tramite pull request approvata.
