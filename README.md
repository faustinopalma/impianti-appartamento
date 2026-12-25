# Guida agli impianti degli appartamenti

- **Applicazione interattiva pubblicata (GitHub Pages):** <https://faustinopalma.github.io/impianti-appartamento/>
- **Video su come funziona l’impianto:** [italiano](https://youtu.be/xxt-tX1yKvs) · [cinese](https://youtu.be/PQAzHjAoquI). I link sono anche nella vista Insieme, nella guida 📘 e nella schermata per telefono in verticale.
- **Anteprima locale offline:** apri `docs/index.html` in Microsoft Edge (rigenerabile con `npm run build`).
- **Atlante principale (`docs/index.html`):** esempio completo di appartamento su un solo piano con un collettore, un PLC EVCO e due deumidificatori RNW 411. È la configurazione più diffusa nel condominio.
- **Atlante dell’attico (`docs/interna/index.html`):** il caso reale su due piani, con due collettori, due PLC e tre deumidificatori, pubblicato su <https://faustinopalma.github.io/impianti-appartamento/interna/>. Il branch `archivio/attico-completo` conserva la precedente versione di `main` al commit `1c65e02`.
- **Selettore in intestazione:** **Singolo piano · Multipiano (attico)** passa da un atlante all’altro mantenendo la lingua scelta.

## Atlante a singolo piano

L’atlante principale segue la stessa struttura dell’attico in 4 schede (`Insieme`, `Cavedio`, `Piano`, `Controllo`) più il capitolo **📷 5 · Foto**. Dalla pianta si aprono quattro viste dei locali: `Sala` (zona giorno), `Camera` e `Bagno` (zona notte) e il `Disimpegno` con gli apparati.

- **Idraulica:** il cavedio Ulteria 13.2 alimenta un collettore RBM a 7 vie (Sala 4 anelli, Bagno 1, Camera 2) e, in estate, i due deumidificatori.
- **Controllo:** un PLC EVCO c-pro 3 giga PLUS AO (43 I/O) con display EPJgraph in Sala su CANbus, due sonde 503 su RS-485 (Camera e Bagno) e BMS condominiale come Slave 62. Le uscite usate sono OUT1 Taco, OUT2 valvola Cool, OUT3/OUT10 per RNW 1, OUT4/OUT5 per RNW 2 e OUT8/OUT9/OUT11 per le testine.
- **Deumidificatori:** RNW 1 serve la zona giorno e RNW 2 la zona notte. Entrambi si attivano oltre il 59% di UR in deumidifica e oltre 27 °C in integrazione; ogni RNW scarica la condensa tramite sifone PP32 nella rete di scarico, senza passare dal bagno.
- **Ipotesi dell’esempio:** la configurazione deriva dal piano 13 dell’attico. Uscite di RNW 2, suddivisione delle zone e soglie vanno verificate sul quadro di ogni appartamento. Spaccati interni e foto di riferimento sono gli stessi dell’attico.

I laboratori **Simula la temperatura in Sala** e **Simula l’umidità della zona giorno** e il Simulatore usano gli stessi dispositivi dell’esempio.

## Atlante dettagliato dei piani 13 e 14 (attico)

Il selettore **Italiano · 简体中文 · English** cambia la lingua anche offline. Alla prima apertura il sito usa l’italiano. Le due tavole del cavedio si aprono nella lingua scelta; i ritagli fotografici dei manuali restano nella lingua del costruttore e hanno didascalie tradotte.

L’applicazione permette di esplorare l’impianto termico, aeraulico, elettrico e di controllo dell’abitazione su due livelli (**Piano 13 inferiore** e **Piano 14 superiore**), organizzati in **4 livelli di dettaglio** su 13 viste e 3 regimi stagionali (`Inverno`, `Estate · Deumidifica`, `Estate · Integrazione`):

1. **Livello 0 — Vista d’Insieme a Blocchi (`Insieme`):** i 5 blocchi funzionali (`Rete Condominiale`, `① Cavedio Tecnico`, `② Piano 14`, `③ Piano 13`, `④ Sistema di Controllo`) mostrano a colpo d’occhio le linee d’acqua miscelata, d’acqua refrigerata diretta e i bus di comunicazione, conducendo con un clic a ciascun sottosistema.
2. **Livello 1 — Cavedio Tecnico, Schemi Concettuali dei Piani e Sistema di Controllo:**
   - **Cavedio tecnico (modulo Ulteria 13.2):** la SAUTER regola l’apporto dal primario. Il ritorno pannelli ③ si biforca in R. Il ramo posteriore si unisce al ritorno deumidificatori ④ in H4 e prosegue verso ELF 2 e il condominio. Il ramo anteriore raggiunge M sul tubo **a valle della valvola e prima della Taco ES2**. Dal raccordo la pompa invia acqua miscelata alla mandata pannelli ②. La SAUTER è a due vie; la sigla del corpo resta coperta. I rami ① e ④ servono i deumidificatori; l’acqua sanitaria è rappresentata a parte. Due tavole fotografiche mostrano i percorsi e i punti di misura.
   - **Schemi Concettuali di `Piano 13` e `Piano 14`:** separano ai lati gli apparati tecnici (`Collettore RBM`, `PLC`, `Quadro QE-A` e sonde a sinistra; `Deumidificatori RNW 411` e `Schede RDZ` a destra) e mostrano al centro le 3 stanze attraversate dai tracciati fisici continui e chiusi (mandata e ritorno) di acqua radiante, aria deumidificata e scarico condensa `PP32`, con clic diretto su ciascuna stanza.
   - **Sistema di Controllo:** schema elettrico e digitale a 4 colonne (`Quadro QE-A` con `Q3`, trasformatore `TR3 24 V SELV` e `Q4` → sensori `EPJgraph`, `5×NewtOhm SND-mTH` e `BMS Slave 62` → i 2 `PLC EVCO c-pro 3` da 43 e 28 I/O → le 14 uscite relè e le 3 schede `RDZ`).
3. **Livello 2 — 8 Viste Dedicate ad Alta Aderenza Reale dei Singoli Locali:** selezionando una stanza sulla pianta o nella barra contestuale dei locali si apre lo spaccato ambientale dedicato con controsoffitti, bocchette reali (`300×150` `M220`/`M170`/`M160`, VMC `R80` `200×150`, riprese `R 300 m³/h`), cassette collettori `RBM` vista parete (ingressi da sinistra con 7 vie `S·S·S·S·B1·C1·C1` al P13; ingressi da destra con 5 vie nella cassetta `14.2` al P14), botole dei 3 deumidificatori `RDZ RNW 411` (inclusa la cascata `48%` / `61% UR` al P14), scarichi condensa sifonati `PP32`, sonde `503`, scaldasalviette `IRSAP Ares` e stratigrafia trasparente delle serpentine a pavimento (con esclusione automatica estiva nei due bagni).
4. **Livello 3 — 12 Spaccati Interni Animati, Ritagli dai Manuali Costruttori e Simulatore Psicrometrico:** ogni apparecchiatura apre il laboratorio interno a 60 fps affiancato dalle **36 foto di prodotto e tavole tecniche ritagliate dai manuali/datasheet ufficiali dei costruttori** (ingrandibili in Lightbox) per riconoscere con chiarezza ogni componente, con organi numerati, fisica, elettronica e parametri reali; il **Simulatore (`🎛 Simulatore`)** calcola curva climatica (`42 − 0,6 × T_est`), punto di rugiada (Magnus-Tetens), relè `OUT` attivi e protezioni a bordo scheda `RDZ 0701448`.

### Struttura del repository e verifiche

In **5 · Controllo** lo schema iniziale segue sensori, PLC e attuatori. **Mostra alimentazione** ripristina lo schema completo con QE-A e le linee di potenza. I pulsanti **Simula la temperatura in Sala** e **Simula l’umidità al piano 13** avviano subito l’esperimento, anche dal Simulatore. Quando il punto raggiunge il bordo destro, la traccia successiva inizia da sinistra su un grafico pulito; il tempo e la regolazione continuano. Si può introdurre una perturbazione, mettere in pausa o ricominciare. Tempi di risposta dell’ambiente e pendenze dei grafici sono illustrativi.

- `src/` — grafo topologico (`src/data/apartment-graph.json`), contenuti e guide contestuali dell’attico (`src/data/site-content.mjs`) e del singolo piano (`src/data/single-content.mjs`), generatore planare delle 5 viste principali (`src/apartment-maps.mjs`), generatore delle 8 viste reali dei locali (`src/room-views.mjs`), viste dell’atlante a singolo piano (`src/single-views.mjs`), motore dei 12 spaccati interni (`src/component-cutaways.mjs`), interfaccia web condivisa dai due atlanti (`src/templates/app.template.html`) e builder (`src/build.mjs`), che genera `docs/index.html` (profilo `single`) e `docs/interna/index.html` (profilo `attico`).
- `docs/` — i due atlanti autonomi pubblicati su GitHub Pages, le 36 foto/schemi ottimizzati per l'identificazione dei dispositivi (`docs/media/*.jpg`, generati con `npm run extract-photos`) e le 13 tavole SVG dell’attico esportate per Inkscape (`docs/diagrams/01-*.svg` … `13-*.svg`).
- `tests/` — suite di validazione topologica, traduzioni dei due atlanti e vincoli privacy/tema (`npm test`) e collaudo end-to-end in Microsoft Edge esterno su entrambi gli atlanti: viste, locali, 3 regimi stagionali, spaccati, laboratori e lingue (`npm run verify`).

Fotografie, certificazioni e manuali originali restano nell’archivio locale escluso da `.gitignore`.

Il capitolo **📷 Foto** (`#foto`) raccoglie sei tavole: flussi e punti di misura del cavedio, collettori RBM dei piani 13 e 14 e regolatori EVCO degli stessi piani. Apri una foto per vederla a tutta finestra. Con il mouse, clicca di nuovo per chiuderla. Sul touchscreen, tocca il dettaglio da ingrandire, trascina per esplorare la tavola e usa **Chiudi** per uscire. Da ogni tavola si può aprire lo schema del cavedio o del piano corrispondente. Le quattro tavole di piano conservano le annotazioni originali italiane; le didascalie sono disponibili in tutte e tre le lingue.

Le due tavole del cavedio sono raggiungibili anche dalla guida della vista **Cavedio**. Per rigenerare le loro sei immagini WebP usare `src/localize-boards.py --inkscape "<percorso a inkscape>"` con Pillow e i due master SVG locali in `schemi/`. La build include le traduzioni nella pagina e genera anche gli SVG in `docs/diagrams/en` e `docs/diagrams/zh-CN`.
