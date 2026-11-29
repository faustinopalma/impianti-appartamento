# Impianto dell’appartamento (Piani 13 e 14) — Schema Semplificato e Mappa Completa Pan & Zoom

- **Applicazione interattiva pubblicata (GitHub Pages):** <https://faustinopalma.github.io/impianti-appartamento/>
- **Anteprima locale offline:** apri `docs/index.html` in Microsoft Edge (rigenerabile con `npm run build`).

Applicazione web single-screen in italiano ispirata al progetto della centrale termica condominiale, dedicata all’impianto termico, aeraulico, elettrico e di controllo dell’abitazione su due livelli (**Piano 13 inferiore** e **Piano 14 superiore**), con **topologia planare a zero incroci certificata matematicamente**:

1. **Versione 1 (Home Page) — Schema Semplificato (1 Piano + 1 Deumidificatore · Zero incroci):** riunisce in un unico schema leggibile a colpo d’occhio tutti gli elementi dell’impianto (cavedio con `SAUTER` 3 vie, circolatore `Taco ES2`, valvola `TECH 230 V NC`, contatore `Apator ELF 2`; collettore `RBM` con flussometri di mandata collegati alle serpentine a pavimento di `Sala`, `Bagno`, `Camera` e ritorni ad archi annidati verso ciascuna testina `△rbm`; controllore `PLC EVCO c-pro 3`, pannello `EPJgraph`, sonde `NewtOhm SND-mTH`, quadro `QE-A`, scheda `RDZ 0701448`, deumidificatore `RNW 411` e sifone `PP32`).
2. **Versione 2 — Impianto Completo (`2940 × 1960` · Piani 13 e 14 + 3 Deumidificatori · Pan & Zoom):** grande tavola interattiva navigabile tramite trascinamento (**Pan**), rotellina (**Zoom** centrato sul puntatore), salti rapidi di inquadratura (`Panoramica`, `Cavedio`, `Piano 14`, `Piano 13`, `3 × Deumidif.`) e filtro livelli (`Tutti i flussi`, `Acqua + Aria`, `Elettrico + Bus`). Collega senza incroci tutti i 5 anelli del collettore P14 e i 7 anelli del collettore P13 (`4×Sala + 1×Bagno1 + 2×Camera1`) alle serpentine dei rispettivi locali, i 3 deumidificatori `RDZ RNW 411` (soglie `48%`, `61%` e `59% UR`) e le reti `CANbus` / `Modbus RS-485`.

### Spaccati interni animati e simulatore logico

- **Ingresso diretto nei 12 componenti:** selezionando qualsiasi apparecchiatura sulla mappa si apre il laboratorio interno a pieno schermo con spaccato vettoriale animato a 60 fps, stati operativi selezionabili, organi interni numerati (`①..⑤`), spiegazione fisica/elettronica/informatica e parametri configurati in appartamento.
- **Simulatore interattivo (`🎛 Simulatore`):** calcola in tempo reale curva climatica invernale (`42 − 0,6 × T_est`), punto di rugiada (Magnus-Tetens), soglia anticondensa, stato di ciascuna uscita `OUT` sui due PLC e interblocchi a bordo scheda `RDZ 0701448` (incluso il blocco compressore per acqua `> 24 °C` e il caso di richiesta esclusiva dal Piano 14).

### Struttura e verifiche

- `src/` — grafo topologico (`src/data/apartment-graph.json`), contenuti tecnici e parametri (`src/data/site-content.mjs`, incluso `p14ValveLabels` predisposto per l’aggiornamento fotografico delle 5 etichette RBM P14), generatore planare a zero incroci delle 2 mappe (`src/apartment-maps.mjs`), motore dei 12 spaccati interni (`src/component-cutaways.mjs`), template con Pan & Zoom (`src/templates/app.template.html`) e builder (`src/build.mjs`).
- `docs/` — artefatto autonomo pubblicato su GitHub Pages (`docs/index.html`) e tavole SVG esportate (`docs/diagrams/schema-semplificato-1-piano.svg` e `docs/diagrams/impianto-completo-p13-p14.svg`).
- `tests/` — test sul grafo, sui 12 anelli RBM e sui vincoli fisici/logici (`npm test`) e collaudo end-to-end in Microsoft Edge esterno con controllo anti-incrocio, anti-sovrapposizione e Pan & Zoom (`npm run verify`).

Fotografie, certificazioni e manuali di lavoro restano esclusivamente nell’archivio locale escluso da `.gitignore`.
