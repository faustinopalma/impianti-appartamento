# Impianto dell’appartamento (Piani 13 e 14) — Architettura a Drill-Down, Flussi Concettuali e Locali Dedicati

- **Applicazione interattiva pubblicata (GitHub Pages):** <https://faustinopalma.github.io/impianti-appartamento/>
- **Anteprima locale offline:** apri `docs/index.html` in Microsoft Edge (rigenerabile con `npm run build`).

Applicazione web single-screen in italiano per esplorare l’impianto termico, aeraulico, elettrico e di controllo dell’abitazione su due livelli (**Piano 13 inferiore** e **Piano 14 superiore**), organizzata in **4 livelli progressivi di drill-down semantico** con **0 incroci certificati matematicamente** su tutte le 13 viste nei 3 regimi stagionali (`Inverno`, `Estate · Deumidifica`, `Estate · Integrazione`):

1. **Livello 0 — Vista d’Insieme a Blocchi (`Insieme`):** i 5 blocchi funzionali (`Rete Condominiale`, `① Cavedio Tecnico`, `② Piano 14`, `③ Piano 13`, `④ Sistema di Controllo`) mostrano a colpo d’occhio le linee d’acqua miscelata, d’acqua refrigerata diretta e i bus di comunicazione, conducendo con un clic a ciascun sottosistema.
2. **Livello 1 — Cavedio Tecnico, Schemi Concettuali dei Piani e Sistema di Controllo:**
   - **Cavedio Tecnico Reale (`Modulo Ulteria 13.2`):** riproduce la piastra reale sul pianerottolo con i 4 attacchi inferiori (`① Mandata Deumidif.`, `② Mandata Pannelli`, `③ Ritorno Pannelli`, `④ Ritorno Deumidif.`), evidenzia il **ponte di rimescolamento** tra il ritorno pannelli e la valvola a 3 vie `SAUTER` e isola l’acqua sanitaria in un riquadro attenuato fuori scope.
   - **Schemi Concettuali di `Piano 13` e `Piano 14`:** separano ai lati gli apparati tecnici (`Collettore RBM`, `PLC`, `Quadro QE-A` e sonde a sinistra; `Deumidificatori RNW 411` e `Schede RDZ` a destra) e mostrano al centro le 3 stanze attraversate dai tracciati fisici continui e chiusi (mandata e ritorno) di acqua radiante, aria deumidificata e scarico condensa `PP32`, con clic diretto su ciascuna stanza.
   - **Sistema di Controllo:** schema elettrico e digitale a 4 colonne (`Quadro QE-A` con `Q3`, trasformatore `TR3 24 V SELV` e `Q4` → sensori `EPJgraph`, `5×NewtOhm SND-mTH` e `BMS Slave 62` → i 2 `PLC EVCO c-pro 3` da 43 e 28 I/O → le 14 uscite relè e le 3 schede `RDZ`).
3. **Livello 2 — 8 Viste Dedicate ad Alta Aderenza Reale dei Singoli Locali:** selezionando una stanza sulla pianta o nella barra contestuale dei locali si apre lo spaccato ambientale dedicato con controsoffitti, bocchette reali (`300×150` `M220`/`M170`/`M160`, VMC `R80` `200×150`, riprese `R 300 m³/h`), cassette collettori `RBM` vista parete (ingressi da sinistra con 7 vie `S·S·S·S·B1·C1·C1` al P13; ingressi da destra con 5 vie nella cassetta `14.2` al P14), botole dei 3 deumidificatori `RDZ RNW 411` (inclusa la cascata `48%` / `61% UR` al P14), scarichi condensa sifonati `PP32`, sonde `503`, scaldasalviette `IRSAP Ares` e stratigrafia trasparente delle serpentine a pavimento (con esclusione automatica estiva nei due bagni).
4. **Livello 3 — 12 Spaccati Interni Animati e Simulatore Psicrometrico:** ogni apparecchiatura apre il laboratorio interno a 60 fps con organi numerati, fisica, elettronica e parametri reali; il **Simulatore (`🎛 Simulatore`)** calcola curva climatica (`42 − 0,6 × T_est`), punto di rugiada (Magnus-Tetens), relè `OUT` attivi e protezioni a bordo scheda `RDZ 0701448`.

### Struttura del repository e verifiche

- `src/` — grafo topologico (`src/data/apartment-graph.json`), contenuti e guide contestuali (`src/data/site-content.mjs`), generatore planare delle 5 viste principali (`src/apartment-maps.mjs`), generatore delle 8 viste reali dei locali (`src/room-views.mjs`), motore dei 12 spaccati interni (`src/component-cutaways.mjs`), interfaccia web a 2 colonne con barra locali e Pan & Zoom (`src/templates/app.template.html`) e builder (`src/build.mjs`).
- `docs/` — artefatto autonomo pubblicato su GitHub Pages (`docs/index.html`) e le 13 tavole SVG esportate per Inkscape (`docs/diagrams/01-*.svg` … `13-*.svg`).
- `tests/` — suite di validazione topologica e vincoli privacy/tema (`npm test`) e collaudo end-to-end in Microsoft Edge esterno su tutte le 13 viste, i 3 regimi stagionali e i 12 spaccati (`npm run verify`).

Fotografie, certificazioni e manuali originali restano nell’archivio locale escluso da `.gitignore`.
