# Impianto dell’appartamento (Piani 13 e 14) — Mappa dinamica e funzionamento interno

- **Applicazione interattiva pubblicata (GitHub Pages):** <https://faustinopalma.github.io/impianti-appartamento/>
- **Anteprima locale offline:** apri `docs/index.html` in Microsoft Edge (rigenerabile con `npm run build`).

Applicazione web single-screen in italiano ispirata al progetto della centrale termica condominiale, dedicata all’impianto interno dell’abitazione su due livelli (**Piano 13 inferiore** e **Piano 14 superiore**):

1. **Vista 1 — Principio fisico (Acqua radiante + Aria deumidificata + Punto di rugiada):** mostra perché in estate il pavimento radiante gestisce il calore sensibile rimanendo sopra il punto di rugiada, mentre il deumidificatore canalizzato tratta il carico latente scaricando la condensa in `PP32`.
2. **Vista 2 — Mappa dinamica completa (`Cavedio + Piano 14 + Piano 13`):** collega l’ingresso unico nel cavedio tecnico (`SAUTER` 3 vie, circolatore `Taco ES2`, testina `TECH 230 V NC`, contatore `Apator ELF 2`), i due collettori `RBM` (7 circuiti al P13 e 5 al P14), le 6 zone termiche (con blocco estivo automatico dei due bagni), i 3 deumidificatori `RDZ RNW 411`, il quadro `QE-A` e le reti `CANbus` / `Modbus RS-485`.
3. **Vista 3 — Quadro elettrico, bus digitali e morsettiere PLC:** illustra le partenze `Q3` (`F3.3` 230 V + trasformatore `TR3` 24 V SELV) e `Q4` (potenza deumidificatori), la commutazione del pannello unico `EVCO EPJgraph` su `CANbus`, la porta `Modbus Slave 62` verso il centralizzato (solo su P13), le due catene `Modbus Master` a `19200 8N1` verso le 5 sonde `NewtOhm SND-mTH` e tutte le uscite relè cablate sui due `EVCO c-pro 3 giga` (43 I/O al P13, 28 I/O al P14).

### Spaccati interni animati e simulatore logico

- **Ingresso diretto nei 12 componenti:** selezionando qualsiasi apparecchiatura sulla mappa si apre il laboratorio interno a pieno schermo con spaccato vettoriale animato a 60 fps, stati operativi selezionabili, organi interni numerati (`①..⑤`), spiegazione fisica/elettronica/informatica e parametri configurati in appartamento.
- **Simulatore interattivo (`🎛 Simulatore`):** calcola in tempo reale curva climatica invernale (`42 − 0,6 × T_est`), punto di rugiada (Magnus-Tetens), soglia anticondensa, stato di ciascuna uscita `OUT` sui due PLC e interblocchi a bordo scheda `RDZ 0701448` (incluso il blocco compressore per acqua `> 24 °C` e il caso di richiesta esclusiva dal Piano 14).

### Struttura e verifiche

- `src/` — grafo topologico (`src/data/apartment-graph.json`), contenuti tecnici e parametri (`src/data/site-content.mjs`), motore delle 3 mappe dinamiche (`src/apartment-maps.mjs`), motore dei 12 spaccati interni (`src/component-cutaways.mjs`), template (`src/templates/app.template.html`) e builder (`src/build.mjs`).
- `docs/` — artefatto autonomo pubblicato su GitHub Pages (`docs/index.html`) e tavole SVG esportate (`docs/diagrams/`).
- `tests/` — test sul grafo e sui vincoli fisici/logici (`npm test`) e collaudo end-to-end in Microsoft Edge con controllo geometrico anti-sovrapposizione (`npm run verify`).

Fotografie, certificazioni e manuali di lavoro restano esclusivamente nell’archivio locale escluso da `.gitignore`.
