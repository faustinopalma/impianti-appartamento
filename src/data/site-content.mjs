export const SITE_CONTENT = {
  title: "Impianto Appartamento P13 · P14 — Architettura a Blocchi e Drill-Down",
  p14ValveLabels: ["#1 Studio*", "#2 Studio*", "#3 WC*", "#4 Cam3*", "#5 Cam3*"],
  ui: {
    brand: "Impianto P13 · P14",
    stepTabs: [
      "🏠 1 · Insieme a Blocchi",
      "🔧 2 · Cavedio Tecnico",
      "🏢 3 · Piano 13",
      "🏢 4 · Piano 14",
      "🧠 5 · Controllo"
    ],
    stepTabsCompact: [
      "🏠 Insieme",
      "🔧 Cavedio",
      "🏢 P13",
      "🏢 P14",
      "🧠 Controllo"
    ],
    seasons: {
      winter: "❄ Inverno · Caldo",
      summer: "☀ Estate · Deumidifica",
      peak: "☀+ Estate · Integrazione"
    },
    simBtn: "🎛 Simulatore",
    tagsBtn: "🏷 Sigle e Porte",
    guideBtn: "📘 Guida",
    themeLabel: "Cambia tema chiaro/scuro",
    backToOverview: "◀ Torna a Insieme a Blocchi",
    backToMap: "◀ Torna alla vista",
    expandMapBtn: "⛶ Tutta larghezza",
    showGuideBtn: "📖 Mostra spiegazione",
    machineSelectLabel: "Componente:",
    activeTagsLabel: "Sigle in questa vista:",
    clickHint: "Clicca un blocco per aprire il piano · Clicca un componente per il suo spaccato interno · Trascina o usa +/− per Pan & Zoom",
    rotateTitle: "Ruota il dispositivo in orizzontale",
    rotateBody: "Esplora l'impianto con drill-down progressivo: dalla vista d'insieme a blocchi al cavedio tecnico, ai piani 13 e 14, al sistema di controllo fino allo spaccato interno di ogni componente.",
    rotatePcHint: "Su schermo orizzontale o PC hai affiancati lo schema animato interattivo e la spiegazione passo-passo dei flussi.",
    legend: [
      { cls: "hot", label: "Acqua calda / ritorno" },
      { cls: "cool", label: "Acqua fredda" },
      { cls: "air", label: "Aria + condensa PP32" },
      { cls: "bus", label: "Elettrico / CAN / RS-485" }
    ],
    layerFilters: [
      ["all", "Tutti i flussi"],
      ["hyd", "Acqua + Aria"],
      ["elec", "Elettrico + Bus"]
    ],
    floorSubbars: {
      2: [
        { id: "piano13", label: "🗺 Flussi Piano 13" },
        { id: "loc_sala", label: "🛋 Sala e Cucina" },
        { id: "loc_camera1", label: "🛏 Camera 1" },
        { id: "loc_bagno1", label: "🚿 Bagno 1" },
        { id: "loc_disimpegno_p13", label: "⚙ Apparati P13 (RBM 7v + RNW)" }
      ],
      3: [
        { id: "piano14", label: "🗺 Flussi Piano 14" },
        { id: "loc_studio", label: "💻 Studio / Soppalco" },
        { id: "loc_camera3", label: "🛏 Camera 3" },
        { id: "loc_bagno2", label: "🚿 Bagno 2" },
        { id: "loc_vano_p14", label: "⚙ Apparati P14 (14.2 + PLC + 2×RNW)" }
      ]
    },
    cameras: {
      insieme: [{ id: "fit", label: "Adatta vista", box: [0, 0, 1520, 860] }],
      cavedio: [{ id: "fit", label: "Adatta vista", box: [0, 0, 1520, 880] }],
      piano13: [{ id: "fit", label: "Adatta pianta", box: [0, 0, 1620, 900] }],
      piano14: [{ id: "fit", label: "Adatta pianta", box: [0, 0, 1620, 900] }],
      controllo: [{ id: "fit", label: "Adatta schema", box: [0, 0, 1660, 900] }],
      loc_sala: [{ id: "fit", label: "Adatta locale", box: [0, 0, 1560, 880] }],
      loc_disimpegno_p13: [{ id: "fit", label: "Adatta locale", box: [0, 0, 1560, 880] }],
      loc_bagno1: [{ id: "fit", label: "Adatta locale", box: [0, 0, 1560, 880] }],
      loc_camera1: [{ id: "fit", label: "Adatta locale", box: [0, 0, 1560, 880] }],
      loc_studio: [{ id: "fit", label: "Adatta locale", box: [0, 0, 1560, 880] }],
      loc_vano_p14: [{ id: "fit", label: "Adatta locale", box: [0, 0, 1560, 880] }],
      loc_bagno2: [{ id: "fit", label: "Adatta locale", box: [0, 0, 1560, 880] }],
      loc_camera3: [{ id: "fit", label: "Adatta locale", box: [0, 0, 1560, 880] }]
    },
    msTabs: {
      organs: "⚙ Organi interni",
      photos: "📷 Foto e Documenti",
      logic: "⚡ Fisica e Logica",
      config: "📋 Dati e Verifiche"
    },
    tagCats: [
      ["all", "Tutte"],
      ["cavedio", "Cavedio Tecnico"],
      ["radiante", "Collettori e Zone"],
      ["aria", "Deumidificatori e Aria"],
      ["controllo", "Quadro, Bus e PLC"]
    ],
    locateOnMap: "📍 Apri vista dedicata ed evidenzia",
    openInternalBtn: "⚙ Entra nel componente (spaccato animato)"
  },
  steps: [
    {
      id: "insieme",
      navTab: 0,
      parentStep: null,
      level: 0,
      levelBadge: "LIVELLO 0 · VISTA D'INSIEME A BLOCCHI",
      shortName: "Insieme a Blocchi",
      title: "Architettura generale dell'impianto: dal condominio ai due piani e al sistema di controllo",
      summaries: {
        winter: "Un solo ingresso condominiale nel Cavedio Tecnico (Mod. 13.2) serve sia il Piano 14 sia il Piano 13: in inverno invia acqua miscelata a 38,6 °C nei 12 circuiti a pavimento, mentre la linea verso i 3 deumidificatori resta chiusa.",
        summer: "In estate il Cavedio sdoppia i compiti: invia acqua temperata a 19,0 °C nei pavimenti (sopra il punto di rugiada, così non condensano) e acqua fredda pura a ~14 °C ai deumidificatori per asciugare l'aria.",
        peak: "Nel picco estivo (>27–29 °C e alta umidità) lavorano in sinergia pavimenti radianti (19 °C) e tutti e 3 i deumidificatori (2 al P14 + 1 al P13) alla portata massima di 300 m³/h in integrazione frigorifera."
      },
      howItWorks: [
        ["1 · Un unico punto di consegna per due piani", "I piani 13 e 14 non hanno allacci condominiali separati: tutto il fluido termico entra ed esce attraverso il Modulo d'Utenza 13.2 nel cavedio esterno, contabilizzato da un solo contatore Apator ELF 2."],
        ["2 · Due temperature diverse generate nel cavedio", "Dai 2 tubi condominiali il cavedio ricava 4 tubi verso casa: una linea diretta (~14 °C estivi) per far condensare l'umidità nei deumidificatori e una linea rimescolata (38,6 °C inv / 19 °C est) per i pavimenti."],
        ["3 · Divisione tra calore sensibile e umidità nei piani", "Ogni piano ha un collettore RBM per le serpentine a pavimento (7 anelli al P13, 5 al P14; bagni spenti in estate) e unità canalizzate RDZ RNW 411 nel controsoffitto (1 al P13, 2 in cascata al P14)."],
        ["4 · Regia distribuita su due PLC e un solo display", "Due controllori EVCO c-pro 3 (uno per piano) leggono 5 sonde da incasso 503 più il display unico EPJgraph in Sala collegato via CANbus, coordinando testine, pompa, valvole e schede RDZ."]
      ],
      drillTitle: "🔍 Clicca un blocco sulla mappa o qui sotto per scendere nel dettaglio (Livello 1):",
      drillTargets: [
        { kind: "step", target: "cavedio", label: "🔧 1 · Apri Cavedio Tecnico (Mod. 13.2)", sub: "Capisci i 4 tubi e il rimescolamento SAUTER" },
        { kind: "step", target: "piano13", label: "🏢 2 · Apri Piano 13 (Zona Inferiore)", sub: "Collettore 7 vie (Sala, Bagno1, Cam1) + 1 RNW" },
        { kind: "step", target: "piano14", label: "🏢 3 · Apri Piano 14 (Zona Superiore)", sub: "Collettore 5 vie + 2 RNW in cascata (48%/61%)" },
        { kind: "step", target: "controllo", label: "🧠 4 · Apri Sistema di Controllo", sub: "Quadro QE-A, reti CAN/Modbus e 14 uscite PLC" }
      ],
      tags: ["MOD", "SAUTER", "TACO", "TECH", "ELF2", "COL14", "COL13", "RNW14-1", "RNW14-2", "RNW13", "EPJ", "PLC13", "PLC14", "QE-A"]
    },
    {
      id: "cavedio",
      navTab: 1,
      parentStep: "insieme",
      parentLabel: "◀ Torna a Insieme a Blocchi",
      level: 1,
      levelBadge: "LIVELLO 1 · CAVEDIO TECNICO REALE (MODULO 13.2)",
      shortName: "Cavedio Tecnico",
      title: "Dentro il Cavedio Tecnico: perché i tubi si dividono e come funziona il rimescolamento",
      summaries: {
        winter: "L'acqua condominiale entra a ~43 °C in alto a destra: a sinistra la valvola TECH sbarra la via ai deumidificatori; al centro la 3-vie SAUTER rimescola l'acqua a 43 °C con una quota di ritorno a ~31 °C dal 3° tubo per mandare 38,6 °C nei pavimenti.",
        summer: "Dall'entrata a ~14 °C nascono due regimi: a sinistra TECH si apre mandando 14 °C puri nel 1° tubo (deumidificatori); al centro SAUTER rimescola poca acqua a 14 °C con molto ritorno a ~22 °C per salire a 19,0 °C sopra rugiada nel 2° tubo.",
        peak: "Anche al massimo carico estivo la SAUTER protegge il parquet mantenendo il 2° tubo ≥ 19,0 °C grazie al rimescolamento, mentre il 1° tubo porta tutta la potenza frigorifera a ~14 °C ai 3 deumidificatori."
      },
      howItWorks: [
        ["① Perché in alto il tubo primario si divide in due?", "Perché i due impianti di casa richiedono temperature incompatibili: in estate ai deumidificatori serve acqua fredda pura (~14 °C, sotto rugiada) che scende a sinistra attraverso la valvola on/off TECH, mentre il pavimento non può ricevere acqua a 14 °C altrimenti si bagnerebbe di condensa."],
        ["② Il «Rimescolamento» centrale: perché il 3° tubo rientra nella SAUTER?", "Guardando il cavedio sembra un intreccio controintuitivo: il 3° tubo dal basso (Ritorno Pannelli) sale e manda un ramo laterale dentro la valvola a 3 vie SAUTER sul 2° tubo. È un ricircolo climatico voluto: in inverno smorza i 43 °C condominiali col ritorno tiepido (~31 °C) ottenendo 38,6 °C; in estate tempra i 14 °C col ritorno (~22 °C) ottenendo 19,0 °C sicuri sopra il punto di rugiada."],
        ["③ Il bilancio delle portate sul contatore Apator ELF 2", "La pompa Taco ES2 fa girare nei pavimenti più acqua (es. 950 L/h) di quanta ne prelevi dal condominio (es. 600 L/h), perché 350 L/h girano in anello nel ponte di rimescolamento. I restanti 600 L/h non ricircolati proseguono a destra, si uniscono al 4° tubo (Ritorno Deumidif.) e attraversano Apator ELF 2 tornando al condominio."],
        ["④ Ordine reale dei 4 tubi in basso (da sinistra a destra)", "Aprendo lo sportello: ① Mandata Deumidificatore · ② Mandata Pannelli (sotto Taco + sonda NTC) · ③ Ritorno Pannelli · ④ Ritorno Deumidificatore. Il contatore blu all'estrema destra riguarda solo l'acqua potabile dei rubinetti (fuori scope termico)."]
      ],
      drillTitle: "⚙ Clicca un componente per vedere come è fatto dentro (Livello 2):",
      drillTargets: [
        { kind: "machine", target: "valvola_sauter", mode: 0, label: "⚙ Valvola 3-vie SAUTER (Rimescolamento)", sub: "Otturatore a 3 porte, capsula a cera e logica PI" },
        { kind: "machine", target: "pompa_taco", mode: 0, label: "⚙ Circolatore Taco ES2 + Sonda NTC", sub: "Rotore ECM, prevalenza e pozzetto NTC mandata" },
        { kind: "machine", target: "valvola_tech", mode: 1, label: "⚙ Valvola Freddo TECH 230 V NC", sub: "Intercettazione acqua 14 °C verso i 3 RNW" },
        { kind: "machine", target: "contatore_elf2", mode: 0, label: "⚙ Contatore Energia Apator ELF 2", sub: "Turbina induttiva e calcolo kWh con 2 sonde Pt500" },
        { kind: "machine", target: "modulo_utenza", mode: 2, label: "⚙ Confronto Schema Tipo vs Modulo 13.2", sub: "Differenza tra valvola comune n.9 e posa reale" }
      ],
      tags: ["MOD", "SAUTER", "TACO", "TECH", "ELF2", "PLC13"]
    },
    {
      id: "piano13",
      navTab: 2,
      parentStep: "insieme",
      parentLabel: "◀ Torna a Insieme a Blocchi",
      level: 1,
      levelBadge: "LIVELLO 1 · FLUSSI CONCETTUALI PIANO 13",
      shortName: "Piano 13",
      title: "Piano 13: apparati tecnici separati a lato e circuiti chiusi d'acqua e d'aria verso le 3 stanze",
      summaries: {
        winter: "A sinistra il Collettore RBM 7 vie riceve acqua a 38,6 °C dal Cavedio e alimenta i 3 circuiti chiusi a pavimento di Sala/Cucina (4 vie su OUT 8), Camera 1 (2 vie su OUT 11) e Bagno 1 (1 via su OUT 9). A destra il deumidificatore RNW 411 è spento.",
        summer: "A sinistra l'acqua a 19,0 °C rinfresca Sala/Cucina e Camera 1 mentre il Bagno 1 resta chiuso (OUT 9 OFF). A destra il deumidificatore RNW 411 riceve acqua fredda a ~14 °C, asciuga l'aria di Sala e Camera 1 in ricircolo chiuso e scarica condensa nel sifone PP32 del Bagno 1.",
        peak: "Oltre i 27 °C la scheda RDZ attiva anche l'integrazione frigorifera (OUT 10): RNW 411 sale a 300 m³/h inviando aria fresca (~16–19 °C) in Sala e Camera 1 in sinergia col pavimento radiante."
      },
      howItWorks: [
        ["1 · Apparati separati a lato per leggere subito i circuiti", "A sinistra trovi il gruppo Acqua Radiante e Regolazione (Collettore RBM 7 vie, PLC P13 43 I/O, Quadro QE-A e sonde); a destra il gruppo Aria e Deumidificazione (RNW 411 e scheda RDZ); al centro le 3 stanze attraversate dai flussi chiusi."],
        ["2 · Ogni circuito è chiuso: andata, scambio in stanza e ritorno", "Sia i circuiti a pavimento sia i canali dell'aria mostrano l'intero percorso continuo di mandata e ritorno. Il Bagno 1 riceve solo lo scarico condensa sifonato PP32, mentre la sua aria esce sulla VMC esterna."],
        ["3 · Drill-down su ogni stanza e su ogni apparato", "Clicca una delle 3 stanze al centro (o usa la barra in alto) per aprire la scheda dedicata dell'ambiente, oppure clicca qualsiasi componente laterale per entrare nel suo spaccato interno."]
      ],
      drillTitle: "🔍 Clicca una stanza o il gruppo apparati per scendere nel dettaglio (Livello 2):",
      drillTargets: [
        { kind: "step", target: "loc_sala", label: "🛋 Sala e Angolo Cottura (OUT 8 · 4 anelli «S»)", sub: "Display EPJgraph, bocchette M220+M170 e pavimento" },
        { kind: "step", target: "loc_camera1", label: "🛏 Camera 1 (OUT 11 · 2 anelli «C1»)", sub: "Bocchetta M160, Sonda 503 MB#1 e doppio anello" },
        { kind: "step", target: "loc_bagno1", label: "🚿 Bagno 1 (OUT 9 · 1 anello «B1»)", sub: "Blocco estivo pavimento, sifone PP32, VMC R80 e IRSAP" },
        { kind: "step", target: "loc_disimpegno_p13", label: "⚙ Dettaglio Apparati P13 (Collettore 7v + RNW)", sub: "Vista ravvicinata di cassetta RBM 7 vie e unità RNW 411" }
      ],
      tags: ["COL13", "Z13", "RNW13", "RDZ", "PP32", "EPJ", "SND", "PLC13", "QE-A"]
    },
    {
      id: "piano14",
      navTab: 3,
      parentStep: "insieme",
      parentLabel: "◀ Torna a Insieme a Blocchi",
      level: 1,
      levelBadge: "LIVELLO 1 · FLUSSI CONCETTUALI PIANO 14",
      shortName: "Piano 14",
      title: "Piano 14: collettore 5 vie a sinistra, 3 stanze al centro e i 2 deumidificatori in cascata a destra",
      summaries: {
        winter: "A sinistra il Collettore «14.2» a 5 vie riceve acqua a 38,6 °C (montante 32×20) e alimenta i circuiti chiusi di Studio/Soppalco (OUT 4), Camera 3 (OUT 6) e Bagno 2 (OUT 5). A destra entrambi i deumidificatori restano spenti.",
        summer: "In estate ordinaria il Bagno 2 resta escluso (OUT 5 OFF). A destra parte solo il 1° stadio prioritario RNW 1 (> 48% UR su OUT 1), mentre il 2° stadio RNW 2 (> 61% UR su OUT 8) resta in stand-by automatico.",
        peak: "Oltre il 61% UR (o > 29 °C) entra in marcia anche il 2° deumidificatore RNW 2: entrambe le unità lavorano a 300 m³/h in ricircolo chiuso su Studio e Camera 3, scaricando condensa nel sifone PP32 del Bagno 2."
      },
      howItWorks: [
        ["1 · Simmetria col Piano 13: Acqua a sinistra, Stanze al centro, Aria a destra", "Anche al Piano 14 gli apparati tecnici sono raggruppati ai lati per mostrare senza sovrapposizioni i circuiti chiusi di acqua radiante (a sinistra) e di aria deumidificata + condensa (a destra) verso i 3 locali."],
        ["2 · Perché al Piano 14 ci sono 2 deumidificatori in cascata (48% e 61%)?", "L'aria calda e umida della zona giorno sale per convezione attraverso il doppio volume verso il Piano 14: RNW 1 interviene subito oltre il 48% UR, mentre RNW 2 si aggiunge in automatico solo nei picchi oltre il 61% UR."],
        ["3 · Controllo centralizzato dal display in Sala tramite CANbus", "Il PLC P14 (28 I/O) legge le 3 sonde 503 del piano (Studio MB#1, Bagno 2 MB#2, Camera 3 MB#3) ed è consultabile/configurabile direttamente dal display EPJgraph giù in Sala."]
      ],
      drillTitle: "🔍 Clicca una stanza o il gruppo apparati per scendere nel dettaglio (Livello 2):",
      drillTargets: [
        { kind: "step", target: "loc_studio", label: "💻 Studio / Soppalco (OUT 4 · Set estivo 23 °C)", sub: "Affaccio su doppia altezza, 2×M170, Sonda MB#1 e 2 anelli" },
        { kind: "step", target: "loc_camera3", label: "🛏 Camera 3 / «Cam 2» (OUT 6 · Matrimoniale)", sub: "Bocchetta M170, Sonda MB#3 e 3 anelli a pavimento" },
        { kind: "step", target: "loc_bagno2", label: "🚿 Bagno 2 (OUT 5 · Escluso in estate)", sub: "Blocco estivo pavimento, sifone PP32, VMC R80 e IRSAP" },
        { kind: "step", target: "loc_vano_p14", label: "⚙ Dettaglio Apparati P14 (14.2 + PLC + 2×RNW)", sub: "Vista ravvicinata di collettore da dx, PLC e cascata RNW" }
      ],
      tags: ["COL14", "Z14", "RNW14-1", "RNW14-2", "RDZ", "PP32", "SND", "PLC14", "EPJ"]
    },
    {
      id: "controllo",
      navTab: 4,
      parentStep: "insieme",
      parentLabel: "◀ Torna a Insieme a Blocchi",
      level: 1,
      levelBadge: "LIVELLO 1 · SISTEMA ELETTRICO E DI CONTROLLO",
      shortName: "Sistema di Controllo",
      title: "Architettura elettrica e digitale: Quadro QE-A, 4 bus di comunicazione e 14 uscite relè",
      summaries: {
        winter: "Q3 alimenta i 2 PLC (230 V via F3.3) e le 5 sonde 503 (24 V SELV via TR3). PLC P13 legge T_est (5,6 °C) dal BMS su Slave 62, calcola 38,6 °C sulla curva climatica, regola SAUTER tramite AI1 NTC e chiude le testine di zona + OUT1 Pompa (rit. 60 s).",
        summer: "Le sonde 503 e l'EPJgraph calcolano i punti di rugiada (11,7 °C al P13, 8,9 °C al P14): i PLC bloccano i relè dei due bagni (P13·OUT9, P14·OUT5), aprono OUT2 (TECH Cool) e inviano i consensi di deumidificazione alle schede RDZ alimentate da Q4.",
        peak: "Ai consensi Deumidifica (P13·OUT3, P14·OUT1, P14·OUT8) si affiancano i relè Integrazione (P13·OUT10, P14·OUT3, P14·OUT9), che commutano la presa 2 dell'autotrasformatore su tutte e 3 le schede RDZ (300 m³/h)."
      },
      howItWorks: [
        ["1 · Separazione netta nel Quadro QE-A: Q3 vs TR3 vs Q4", "Q3 protegge l'intelligenza: 230 V ai PLC e alle testine elettrotermiche (F3.3) più il trasformatore TR3 100 VA che isola a 24 V SELV le sonde nelle stanze (F3.1/F3.2). Q4 porta invece i 230 V di potenza ai compressori RDZ. Per manutenzione vanno spenti entrambi!"],
        ["2 · Tre protocolli diversi che non vanno confusi", "• CANbus (CAN+/CAN-): rete veloce paritetica che unisce EPJgraph in Sala, PLC P13 e PLC P14.\n• Modbus Master (porta A2/B2, 19200 8N1): ogni PLC interroga le proprie sonde da incasso 503.\n• Modbus Slave 62 (porta A1/B1 solo su P13, 9600 8N2): il condominio scrive T_esterna e stagione."],
        ["3 · I relè con lo stesso numero sui due PLC fanno cose diverse!", "Ogni EVCO numera le proprie uscite da OUT1 in su: ad esempio P13·OUT8 apre le 4 testine della Sala, mentre P14·OUT8 avvia la deumidificazione del secondo RNW superiore. Conta sempre la coppia (Piano + OUT)."],
        ["4 · Il PLC propone, la scheda RDZ dispone", "I PLC non accendono mai direttamente il compressore frigorifero: chiudono un contatto pulito. La scheda RDZ 0701448 a bordo macchina avvia prima il ventilatore e dà tensione al compressore solo se la sonda gialla NTC conferma acqua ≤ 23 °C (stop > 24 °C)."]
      ],
      drillTitle: "⚙ Approfondisci l'elettronica interna di ciascun apparato (Livello 2):",
      drillTargets: [
        { kind: "machine", target: "quadro_qea", mode: 0, label: "⚙ Quadro QE-A (Q3 · Trasf. TR3 · Q4)", sub: "Schema unifilare, fusibili F3.1–F3.3 e isolamento SELV" },
        { kind: "machine", target: "plc_evco", mode: 0, label: "⚙ PLC EVCO c-pro 3 (P13 43 I/O vs P14 28 I/O)", sub: "Confronto morsettiere, porte seriali e algoritmi Domo" },
        { kind: "machine", target: "pannello_epj_sonde", mode: 0, label: "⚙ Display EPJgraph e Sonde Modbus 503", sub: "Trama RS-485, registri 1000–1047 e punto di rugiada" },
        { kind: "machine", target: "scheda_rdz", mode: 2, label: "⚙ Scheda RDZ 0701448 e Blocco Acqua >24 °C", sub: "Ingressi ID1/ID2/ID3, autotrasformatore 6 tap e LED" }
      ],
      tags: ["QE-A", "TR3", "EPJ", "SND", "BMS", "PLC13", "PLC14", "RDZ", "SAUTER", "TACO", "TECH", "COL13", "COL14"]
    },
    {
      id: "loc_sala",
      navTab: 2,
      parentStep: "piano13",
      parentLabel: "◀ Torna a Pianta Piano 13",
      level: 2,
      levelBadge: "LIVELLO 2 · VISTA REALE LOCALE · PIANO 13",
      shortName: "P13 · Sala e Cucina",
      title: "P13 · Sala / Soggiorno e Angolo Cottura (29,1 m²): flussi di acqua, aria e controllo",
      summaries: {
        winter: "Sotto il parquet corrono in parallelo i 4 anelli «S, S, S, S» comandati insieme dall'uscita OUT 8 (acqua a 38,6 °C, setpoint 21,5 °C letto dal display EPJgraph a parete). Le due bocchette M170 e M220 sopra l'angolo cottura sono ferme.",
        summer: "Il pavimento raffresca dolcemente con acqua a 19,0 °C (sopra il punto di rugiada 11,7 °C calcolato dal display EPJgraph), mentre dalla veletta h. 2,40 m le bocchette M220 e M170 immettono aria asciutta isotermica.",
        peak: "Oltre i 27 °C le bocchette lineari M220 e M170 (300×150 mm) immettono anche aria fresca (~16–19 °C) prodotta dal deumidificatore RNW 411, affiancando il raffrescamento a pavimento."
      },
      howItWorks: [
        ["1 · Controllo ambiente con il display touch EPJgraph", "A parete nella zona giorno il display touch unico EVCO EPJgraph misura temperatura e umidità della Sala e dialoga in CANbus con entrambi i regolatori di piano (PLC P13 e PLC P14), alimentati dal Quadro QE-A (Q3/TR3)."],
        ["2 · Circuito chiuso dell'aria: mandata M220 + M170 e ripresa R 300", "Dal controsoffitto ribassato h. 2,40 m sopra la zona cottura le bocchette M220 e M170 immettono l'aria trattata dal deumidificatore RNW 411, che rientra in ricircolo chiuso verso la griglia R 300 m³/h."],
        ["3 · Doppia altezza h. 5,80 m e circuito chiuso a 4 anelli «S»", "La zona soggiorno è a tutta altezza (h. 5,80 m) affacciata sotto lo Studio P14. Sotto il parquet i 4 anelli P13-A.2-1a/b/c/d partono e tornano sul Collettore RBM 7 vie lavorando in parallelo su OUT 8."]
      ],
      drillTitle: "⚙ Clicca un componente installato in Sala / Ripostiglio (Livello 3):",
      drillTargets: [
        { kind: "machine", target: "pannello_epj_sonde", mode: 0, label: "⚙ Display Touch EVCO EPJgraph (Sala)", sub: "Sonda integrata T+UR e commutazione CANbus P13⇄P14" },
        { kind: "machine", target: "quadro_qea", mode: 0, label: "⚙ Quadro Elettrico QE-A (Ripostiglio 1)", sub: "Interruttori Q3, Q4 e trasformatore 24V SELV TR3" },
        { kind: "machine", target: "plc_evco", mode: 0, label: "⚙ PLC EVCO c-pro 3 P13 (43 I/O)", sub: "Regolatore Master P13 + porta BMS Slave #62" },
        { kind: "machine", target: "pavimento_radiante", mode: 0, label: "⚙ Spaccato Parquet e 4 Anelli «S» (OUT 8)", sub: "Stratigrafia Kilma Super Strong e protezione rugiada" }
      ],
      tags: ["Z13", "EPJ", "QE-A", "TR3", "PLC13", "COL13", "RNW13"]
    },
    {
      id: "loc_disimpegno_p13",
      navTab: 2,
      parentStep: "piano13",
      parentLabel: "◀ Torna a Pianta Piano 13",
      level: 2,
      levelBadge: "LIVELLO 2 · VISTA REALE LOCALE · PIANO 13",
      shortName: "P13 · Apparati di Piano",
      title: "P13 · Dettaglio Apparati di Piano: Deumidificatore RNW 411 e Cassetta Collettore 7 Vie",
      summaries: {
        winter: "Aprendo lo sportello a muro C P13.2 vedi i 2 tubi coibentati entrare da SINISTRA: l'acqua a 38,6 °C passa nella barra rossa inferiore (7 flussimetri) e torna nella barra blu superiore (7 testine S·S·S·S·B1·C1·C1 tutte attive). Sopra la botola, RNW 411 è spento.",
        summer: "Nella cassetta RBM la 5ª testina «B1» (Bagno 1, OUT 9) resta chiusa mentre le 4 «S» e le 2 «C1» fanno circolare acqua a 19 °C. Nel controsoffitto sopra la griglia R 300 m³/h, RNW 411 asciuga l'aria (>59% UR) e scarica condensa nel tubo PP32 verso Bagno 1.",
        peak: "Con T > 27 °C la scheda RDZ a bordo macchina attiva anche il 2° consenso (OUT 10): il ventilatore passa a 300 m³/h mandando aria fresca a Sala e Camera 1."
      },
      howItWorks: [
        ["1 · A parete: come leggere dal vivo il Collettore RBM 7 vie", "A differenza del P14, qui al P13 i tubi principali entrano da SINISTRA con due termometri analogici tondi (rosso sotto = mandata con flussimetri; blu sopra = ritorno con testine bianche). Dietro le testine sulla lamiera e sul fronte si leggono S, S, S, S (OUT 8 Sala), B1 (OUT 9 Bagno 1) e C1, C1 (OUT 11 Camera 1)."],
        ["2 · A soffitto: botola d'ispezione e griglia R 300 m³/h", "Alzando lo sguardo nel corridoio (ribassato a h. 2,40 m) trovi la griglia di ripresa R 300 m³/h e la botola d'accesso al deumidificatore orizzontale RDZ RNW 411, alimentato dai tubi acqua fredda 20×15 (~14 °C)."],
        ["3 · Scarico condensa sifonato PP32 verso il Bagno 1", "Il vapore acqueo condensato dalla batteria fredda esce dal fianco destro della macchina tramite un tubo PP32 dotato di sifone (per bloccare gli odori) che si innesta nello scarico del Bagno 1 adiacente."]
      ],
      drillTitle: "⚙ Clicca un componente di questa nicchia tecnica (Livello 3):",
      drillTargets: [
        { kind: "machine", target: "collettore_rbm", mode: 0, label: "⚙ Collettore RBM 7 Vie (C P13.2)", sub: "Funzionamento interno testina a cera 230V e flussimetro" },
        { kind: "machine", target: "deumidificatore_rnw", mode: 0, label: "⚙ Deumidificatore RDZ RNW 411 (#1 P13)", sub: "Batteria H₂O 14 °C + circuito frigorifero R134a" },
        { kind: "machine", target: "scheda_rdz", mode: 0, label: "⚙ Scheda Bordo Macchina RDZ 0701448", sub: "Consensi OUT 3 / OUT 10 e blocco acqua >23 °C" }
      ],
      tags: ["COL13", "RNW13", "RDZ", "PP32", "Z13"]
    },
    {
      id: "loc_bagno1",
      navTab: 2,
      parentStep: "piano13",
      parentLabel: "◀ Torna a Pianta Piano 13",
      level: 2,
      levelBadge: "LIVELLO 2 · VISTA REALE LOCALE · PIANO 13",
      shortName: "P13 · Bagno 1",
      title: "P13 · Bagno 1 (2,6 m² · Doccia 80×160): perché in estate il pavimento è escluso",
      summaries: {
        winter: "L'uscita OUT 9 apre la 5ª testina «B1» sul collettore del disimpegno: l'anello P13-A.2-4 (262 W) scalda le piastrelle davanti a lavabo e sanitari (escludendo il piatto doccia 80×160). A parete c'è anche lo scaldasalviette elettrico IRSAP Ares.",
        summer: "Il pavimento del Bagno 1 resta COMPLETAMENTE FERMO (OUT 9 = OFF, «Attiva in Estate = No»): nessuna circolazione fredda sotto i piedi scalzi né rischio di condensa col vapore della doccia!",
        peak: "Anche in pieno picco estivo l'anello B1 rimane chiuso; la sonda 503 Modbus #2 continua a misurare T e UR mentre il sifone a muro riceve la condensa PP32 scaricata dal deumidificatore del disimpegno."
      },
      howItWorks: [
        ["1 · Esclusione estiva voluta («Attiva in Estate = No»)", "Anche se sul display compare una temperatura estiva memorizzata (24,5 °C), il flag «Attiva in Estate» è su NO: il PLC P13 non eccita mai OUT 9 in modalità estiva."],
        ["2 · Estrazione VMC R80 separata dal deumidificatore", "La bocchetta a soffitto 200×150 mm (R80, 80 m³/h) aspira l'aria umida e gli odori espellendoli nella colonna VMC condominiale: l'aria del bagno NON entra mai nel ricircolo del deumidificatore RNW 411."],
        ["3 · Sonda 503 Modbus #2, IRSAP Ares e scarico PP32", "A parete trovi la placca 503 con sonda NewtOhm SND-mTH (indirizzo Modbus #2 su P13), lo scaldasalviette elettrico autonomo IRSAP Ares (utilizzabile anche a impianto spento) e l'innesto sifonato PP32 della condensa."]
      ],
      drillTitle: "⚙ Approfondisci i componenti del Bagno 1 (Livello 3):",
      drillTargets: [
        { kind: "machine", target: "pannello_epj_sonde", mode: 1, label: "⚙ Sonda da incasso 503 NewtOhm (Modbus #2)", sub: "Alimentazione 24V SELV e lettura digitale RS-485" },
        { kind: "machine", target: "pavimento_radiante", mode: 1, label: "⚙ Anello B1 e Blocco Estivo Bagni", sub: "Perché i bagni sono interdetti in raffrescamento" },
        { kind: "machine", target: "collettore_rbm", mode: 0, label: "⚙ Testina #5 «B1» su Collettore P13", sub: "Valvola 230V NC pilotata da P13·OUT 9" }
      ],
      tags: ["Z13", "SND", "PP32", "COL13"]
    },
    {
      id: "loc_camera1",
      navTab: 2,
      parentStep: "piano13",
      parentLabel: "◀ Torna a Pianta Piano 13",
      level: 2,
      levelBadge: "LIVELLO 2 · VISTA REALE LOCALE · PIANO 13",
      shortName: "P13 · Camera 1",
      title: "P13 · Camera 1 (12,1 m² · h. 2,70 m): 2 anelli gemelli «C1», Sonda 503 e Bocchetta M160",
      summaries: {
        winter: "La sonda 503 Modbus #1 (gruppo Notte) governa l'uscita OUT 11 che apre insieme le ultime 2 testine «C1 + C1» sul collettore: i due anelli P13-A.2-5a e 5b scaldano uniformemente i 12,1 m² fino alla porta-finestra 140×240 sul balcone.",
        summer: "Il parquet raffresca a 19,0 °C (setpoint Camera 1: 25,0 °C) mentre dalla veletta sopra la porta d'ingresso la bocchetta lineare M160 (300×150 mm) immette 160 m³/h di aria deumidificata silenziosa.",
        peak: "Oltre i 27 °C la bocchetta M160 immette aria fresca (~16–19 °C) dal deumidificatore del Disimpegno; l'aria ambiente torna verso la griglia R 300 m³/h transitando sotto porta nel corridoio."
      },
      howItWorks: [
        ["1 · Due circuiti radianti sotto un'unica stanza (C1 + C1)", "Per coprire i 12,1 m² e compensare lo scambio termico della grande porta-finestra 140×240 sul balcone, il pavimento è diviso in due anelli (5a interno e 5b lato vetrata) cablati in parallelo sull'uscita P13·OUT 11."],
        ["2 · Bocchetta M160 sopra la porta e ricircolo silenzioso", "Dal ribassamento h. 2,40 m del Disimpegno si affaccia direttamente sopra la porta della camera la bocchetta 300×150 mm (M160), evitando lunghi canali rumorosi sopra il letto."],
        ["3 · Sonda a parete 503 (Modbus #1 · Gruppo Notte)", "La placca 503 accanto all'ingresso ospita la sonda NewtOhm SND-mTH con indirizzo Modbus #1 del Piano 13: invia al PLC temperatura, umidità relativa e punto di rugiada."]
      ],
      drillTitle: "⚙ Approfondisci i componenti di Camera 1 (Livello 3):",
      drillTargets: [
        { kind: "machine", target: "pannello_epj_sonde", mode: 1, label: "⚙ Sonda 503 Camera 1 (Modbus #1 P13)", sub: "Sensore digitale T+UR e calcolo rugiada" },
        { kind: "machine", target: "pavimento_radiante", mode: 0, label: "⚙ Doppio Anello Parquet C1 + C1 (OUT 11)", sub: "Posa ravvicinata lato vetrata balcone" },
        { kind: "machine", target: "deumidificatore_rnw", mode: 0, label: "⚙ Bocchetta M160 e Circuito Aria RNW", sub: "Mandata sopra-porta e ripresa nel disimpegno" }
      ],
      tags: ["Z13", "SND", "COL13", "RNW13"]
    },
    {
      id: "loc_studio",
      navTab: 3,
      parentStep: "piano14",
      parentLabel: "◀ Torna a Pianta Piano 14",
      level: 2,
      levelBadge: "LIVELLO 2 · VISTA REALE LOCALE · PIANO 14",
      shortName: "P14 · Studio / Soppalco",
      title: "P14 · Studio / Soppalco e Zona Scala (11,3 m² · affaccio su doppia altezza h. 5,80 m)",
      summaries: {
        winter: "Sul Soppalco/Studio affacciato sul doppio volume h. 5,80 m, i 2 anelli chiusi P14-A.2-1a e 1b (uscita OUT 4 sul collettore 14.2) integrano il calore che sale naturalmente dal soggiorno sottostante per mantenere 21,5 °C.",
        summer: "Poiché l'aria calda della zona giorno sale attraverso il vano scala h. 5,80 m, lo Studio ha il setpoint estivo più fresco (23,0 °C su Modbus #1 P14), servito dai 2 anelli a pavimento (19 °C) e da 2 bocchette M170 (300×150 mm).",
        peak: "Nel picco estivo entrambe le bocchette M170 soffiano aria deumidificata e raffrescata dai deumidificatori del Piano 14, spezzando la stratificazione di calore in cima alla scala."
      },
      howItWorks: [
        ["1 · Effetto camino sulla doppia altezza h. 5,80 m", "Il parapetto dello Studio si affaccia direttamente sul Soggiorno P13: fisicamente l'aria più calda e leggera sale verso il soffitto del P14. Per questo la sonda 503 dello Studio è impostata in estate a 23,0 °C (contro i 25,0 °C delle camere)."],
        ["2 · «Studio» sul display = «Zona scala» nell'appunto PLC", "Nella configurazione del pannello DOMO la zona associata a Modbus #1 e all'uscita P14·OUT 4 è chiamata «Studio», corrispondente alla dicitura manoscritta «Zona scala» sull'appunto dell'installatore."],
        ["3 · Doppia bocchetta M170 + M170 e 2 anelli a pavimento", "L'ambiente dispone di due bocchette lineari 300×150 mm (M170) a soffitto e di due anelli radianti sotto il parquet del soppalco (P14-A.2-1a e 1b)."]
      ],
      drillTitle: "⚙ Approfondisci i componenti dello Studio / Soppalco (Livello 3):",
      drillTargets: [
        { kind: "machine", target: "pannello_epj_sonde", mode: 1, label: "⚙ Sonda 503 Studio (Modbus #1 P14)", sub: "Setpoint estivo 23,0 °C e punto di rugiada P14 (8,9 °C)" },
        { kind: "machine", target: "pavimento_radiante", mode: 1, label: "⚙ 2 Anelli Soppalco su Uscita OUT 4", sub: "Raffrescamento radiante e scambio convettivo" },
        { kind: "machine", target: "deumidificatore_rnw", mode: 1, label: "⚙ 2 Bocchette M170 e Cascata RNW P14", sub: "Controllo umidità sul volume alto della casa" }
      ],
      tags: ["Z14", "SND", "COL14", "RNW14-1"]
    },
    {
      id: "loc_vano_p14",
      navTab: 3,
      parentStep: "piano14",
      parentLabel: "◀ Torna a Pianta Piano 14",
      level: 2,
      levelBadge: "LIVELLO 2 · VISTA REALE LOCALE · PIANO 14",
      shortName: "P14 · Apparati di Piano",
      title: "P14 · Dettaglio Apparati di Piano: PLC P14, Cassetta «14.2» e i 2 RNW in Cascata",
      summaries: {
        winter: "Nella scatola arancione a muro il PLC EVCO P14 (28 I/O) governa la cassetta zincata «14.2» dove i tubi 32×20 entrano da DESTRA alimentando le 5 vie RBM (OUT 4 Studio, OUT 5 Bagno 2, OUT 6 Camera 3). I 2 RNW a soffitto sono spenti.",
        summer: "Ecco la cascata dal vivo: sopra il Vano Tecnico il 1° deumidificatore RNW 1 è ATTIVO perché la sua soglia è 48% UR (OUT 1), mentre nel Disimpegno il 2° deumidificatore RNW 2 resta in STAND-BY (parte solo oltre 61% UR!).",
        peak: "Superato il 61% UR (o 29 °C), il PLC P14 accende anche OUT 8 + OUT 9 facendo partire in rinforzo RNW 2 nel Disimpegno: entrambi i controsoffitti lavorano a 300 m³/h scaricando condensa in PP32 verso Bagno 2."
      },
      howItWorks: [
        ["1 · Dettaglio reale cassetta «14.2»: tubi principali da DESTRA", "Osservando la foto reale del collettore P14 (marcato «14.2» a pennarello in alto a destra sulla lamiera), le valvole a sfera blu (sopra, testine) e rossa (sotto, flussimetri) entrano da DESTRA — esattamente speculari rispetto al collettore P13!"],
        ["2 · Scatola incasso arancione del PLC EVCO P14 (28 I/O)", "Accanto al collettore è murata la scatola arancione col PLC P14: sotto ha il connettore verde CAN/RS485 (collegato al display EPJ in Sala e alle 3 sonde 503 del P14); sopra ha i relè OUT 1, 3, 4, 5, 6, 8, 9."],
        ["3 · I 2 controsoffitti e la cascata 48% / 61% UR", "Il 1° RNW 411 nel Vano Tecnico (h. 2,50 m, con nota di progetto «Aggiunta aspirazione per umidità eccessiva») gestisce il carico normale (>48% UR); il 2° RNW 411 nel Disimpegno (h. 2,40 m) interviene automaticamente nei picchi afosi (>61% UR)."]
      ],
      drillTitle: "⚙ Clicca un apparato del Vano Tecnico / Disimpegno P14 (Livello 3):",
      drillTargets: [
        { kind: "machine", target: "plc_evco", mode: 1, label: "⚙ PLC EVCO c-pro 3 Piano 14 (28 I/O)", sub: "Morsettiera reale superiore/inferiore in scatola arancione" },
        { kind: "machine", target: "collettore_rbm", mode: 0, label: "⚙ Collettore RBM 5 Vie «14.2» (da destra)", sub: "5 testine 230V NC e 5 flussimetri di bilanciamento" },
        { kind: "machine", target: "deumidificatore_rnw", mode: 1, label: "⚙ 2 × Deumidificatori RDZ RNW 411 in Cascata", sub: "Logica 1° stadio (>48%) + 2° stadio di rinforzo (>61%)" },
        { kind: "machine", target: "scheda_rdz", mode: 0, label: "⚙ Schede RDZ a Bordo e Sicurezza Acqua", sub: "Consensi PLC OUT 1/3 e OUT 8/9 e sonda NTC ≤ 23 °C" }
      ],
      tags: ["PLC14", "COL14", "RNW14-1", "RNW14-2", "RDZ", "PP32"]
    },
    {
      id: "loc_bagno2",
      navTab: 3,
      parentStep: "piano14",
      parentLabel: "◀ Torna a Pianta Piano 14",
      level: 2,
      levelBadge: "LIVELLO 2 · VISTA REALE LOCALE · PIANO 14",
      shortName: "P14 · Bagno 2",
      title: "P14 · Bagno 2 (2,8 m² · Doccia 80×170): caldo in inverno, pavimento bloccato in estate",
      summaries: {
        winter: "Il relè P14·OUT 5 apre l'anello P14-A.2-4 scaldando il pavimento del Bagno 2 a 21,5 °C davanti a lavabo (131 cm) e sanitari, affiancato dallo scaldasalviette elettrico autonomo IRSAP Ares.",
        summer: "Come nel Bagno 1 sottostante, anche in Bagno 2 «Attiva in Estate» è su NO: l'uscita OUT 5 resta disattivata così le piastrelle rimangono asciutte e confortevoli.",
        peak: "L'anello a pavimento resta chiuso; a soffitto aspira la bocchetta VMC R80 (200×150 mm) verso l'esterno mentre lo scarico sifonato riceve la condensa PP32 dei deumidificatori P14."
      },
      howItWorks: [
        ["1 · Simmetria verticale col Bagno 1 sottostante", "Il Bagno 2 ricalca esattamente la colonna impiantistica del Bagno 1 al P13: doccia 80×170 a destra, sanitari al centro, estrazione VMC R80 (200×150 a soffitto) e innesto condensa sifonato PP32."],
        ["2 · Blocco estivo OUT 5 + Scaldasalviette IRSAP Ares", "In estate il pavimento radiante è interdetto da software per comfort e igiene anti-condensa; nelle mezze stagioni puoi intiepidire l'ambiente o gli asciugamani col radiatore elettrico IRSAP Ares 230 V."],
        ["3 · Sonda 503 Modbus #2 del Piano 14", "La sonda incassata NewtOhm SND-mTH ha indirizzo Modbus #2 sul bus RS-485 del PLC P14 (distinto dal Modbus #2 del PLC P13 giù in Bagno 1)."]
      ],
      drillTitle: "⚙ Approfondisci i componenti del Bagno 2 (Livello 3):",
      drillTargets: [
        { kind: "machine", target: "pannello_epj_sonde", mode: 1, label: "⚙ Sonda 503 Bagno 2 (Modbus #2 P14)", sub: "Lettura T+UR su bus RS-485 del Piano 14" },
        { kind: "machine", target: "pavimento_radiante", mode: 1, label: "⚙ Anello P14-A.2-4 e Esclusione Estiva", sub: "Controllo su uscita P14·OUT 5" }
      ],
      tags: ["Z14", "SND", "PP32", "COL14"]
    },
    {
      id: "loc_camera3",
      navTab: 3,
      parentStep: "piano14",
      parentLabel: "◀ Torna a Pianta Piano 14",
      level: 2,
      levelBadge: "LIVELLO 2 · VISTA REALE LOCALE · PIANO 14",
      shortName: "P14 · Camera 3 (Matrimoniale)",
      title: "P14 · Camera 3 / «CAMERA 2» in pianta (16,1 m²): la stanza più ampia del piano superiore",
      summaries: {
        winter: "La sonda 503 Modbus #3 comanda l'uscita P14·OUT 6 facendo circolare acqua a 38,6 °C nei circuiti a pavimento P14-A.2-3a/b/c distribuiti sotto tutti i 16,1 m² della camera matrimoniale.",
        summer: "Il parquet lavora in raffrescamento anticondensa a 19,0 °C (setpoint 25,0 °C) mentre sopra la porta d'ingresso la bocchetta M170 (300×150 mm) immette aria deumidificata dal 1° stadio RNW 1.",
        peak: "Nel picco afoso (>61% UR) la bocchetta M170 riceve la spinta combinata della cascata RNW 1 + RNW 2 a 300 m³/h con integrazione frigorifera attiva."
      },
      howItWorks: [
        ["1 · Perché si chiama «Camera3» sul display e «CAMERA 2» in pianta?", "Nelle tavole architettoniche originali del P14 erano disegnate due stanze («CAMERA 2» da 16,1 m² e «CAMERA 3» adiacente); sul software DOMO la zona su Modbus #3 e uscita OUT 6 è stata battezzata «Camera3» (e annotata «Cam 2» a matita sul PLC)."],
        ["2 · Copertura radiante estesa su 16,1 m² (OUT 6)", "Essendo la camera notte più grande dell'appartamento, la tavola pannelli prevede una stesura multi-anello (3a zona ingresso, 3b centro stanza, 3c lato porta-finestra 140 cm) pilotata dall'uscita P14·OUT 6."],
        ["3 · Bocchetta lineare M170 (300×150 mm) e Sonda 503", "Sopra la porta dal Disimpegno P14 entra la bocchetta M170 da 170 m³/h; a parete la sonda 503 (Modbus #3 P14) monitora temperatura e punto di rugiada."]
      ],
      drillTitle: "⚙ Approfondisci i componenti di Camera 3 (Livello 3):",
      drillTargets: [
        { kind: "machine", target: "pannello_epj_sonde", mode: 1, label: "⚙ Sonda 503 Camera 3 (Modbus #3 P14)", sub: "Ultimo nodo della catena RS-485 superiore" },
        { kind: "machine", target: "pavimento_radiante", mode: 0, label: "⚙ Serpentine Parquet P14-A.2-3a/b/c (OUT 6)", sub: "Distribuzione uniforme del calore e del fresco" },
        { kind: "machine", target: "deumidificatore_rnw", mode: 1, label: "⚙ Bocchetta M170 e Deumidificatori P14", sub: "Mandata aria trattata dal controsoffitto" }
      ],
      tags: ["Z14", "SND", "COL14", "RNW14-1", "RNW14-2"]
    }
  ],
  tags: {
    "MOD": { cat: "cavedio", step: "cavedio", machine: "modulo_utenza", name: "Modulo d'utenza idraulico 13.2 (Cavedio)", units: "1 modulo comune ai piani 13 e 14 · 4 attacchi clima", body: "Piastra zincata Ulteria nel vano tecnico esterno: riceve mandata e ritorno condominiali e suddivide l'acqua tra il ramo diretto dei 3 deumidificatori (a sinistra) e il ramo rimescolato dei 2 collettori a pavimento (al centro). L'acqua sanitaria è su circuito separato fuori scope." },
    "SAUTER": { cat: "cavedio", step: "cavedio", machine: "valvola_sauter", name: "Valvola miscelatrice 3 vie SAUTER (Rimescolamento)", units: "Famiglia AXT 201/211 · M30×1,5 · corsa 4,5 mm · 115–125 N", body: "Cilindro bianco verticale sopra il circolatore Taco: rimescola l'acqua primaria condominiale con una frazione del ritorno pannelli (dal 3° tubo) secondo il calcolo PI del regolatore Domo (Banda P=50, Ti=300 s) per ottenere 38,6 °C in inverno e 19,0 °C sopra rugiada in estate." },
    "TACO": { cat: "cavedio", step: "cavedio", machine: "pompa_taco", name: "Circolatore elettronico Taco ES2 + NTC", units: "1×230 V · 4,3–40 W · motore sincrono ECM · P13·OUT1 (ritardo 60 s)", body: "Pompa nera a rotore bagnato che spinge l'acqua miscelata nei 12 anelli dei piani 13 e 14 vincendo le perdite di carico. Subito sotto ospita il pozzetto in ottone della sonda NTC di mandata collegata a PLC P13 (AI1)." },
    "TECH": { cat: "cavedio", step: "cavedio", machine: "valvola_tech", name: "Testina d'intercettazione TECH 230 V NC", units: "230 Vac · 2,5 W · Normalmente Chiusa · P13·OUT2 (Valvola Cool)", body: "Blocchetto bianco squadrato sul 1° tubo a sinistra nel cavedio (Mandata deumidificatore): scavalca la miscelatrice per inviare acqua fredda pura (~14 °C) alle batterie dei 3 RNW 411 quando serve deumidificare." },
    "ELF2": { cat: "cavedio", step: "cavedio", machine: "contatore_elf2", name: "Contatore di energia termica Apator ELF 2", units: "Turbina amagnetica induttiva + 2 sonde Pt500 TOPE43", body: "Strumento ovale bianco/grigio sul ritorno generale verso il condominio: misura la portata di ritorno riunita (pannelli non ricircolati + deumidificatori) e la moltiplica per il salto termico ΔT tra entrata e ritorno." },
    "COL13": { cat: "radiante", step: "piano13", machine: "collettore_rbm", name: "Collettore RBM Piano 13 (7 circuiti)", units: "4×Sala (OUT8) + 1×Bagno1 (OUT9) + 2×Camera1 (OUT11)", body: "Cassetta zincata al piano inferiore: barra inferiore di mandata (valvola rossa) con 7 flussometri trasparenti; barra superiore di ritorno (valvola blu) con 7 testine elettrotermiche RBM 306.00.02 da 230 V NC." },
    "COL14": { cat: "radiante", step: "piano14", machine: "collettore_rbm", name: "Collettore RBM Piano 14 (5 circuiti)", units: "5 anelli su Studio (OUT4), Bagno2 (OUT5), Camera3 (OUT6)", body: "Cassetta zincata al piano superiore con 5 flussometri sulla mandata inferiore e 5 testine RBM 230 V NC sul ritorno superiore; gli attacchi principali entrano da destra." },
    "Z13": { cat: "radiante", step: "piano13", machine: "pavimento_radiante", name: "Zone radianti Piano 13 (Sala, Camera1, Bagno1)", units: "7 anelli Kilma Super Strong · Inv 21,5 °C · Bagno1 escluso in estate", body: "Tre zone termiche al P13: Sala letta dal pannello EPJ su CAN (setpoint 21,5/23,5 °C, gruppo Giorno), Camera1 su Modbus 1 (21,5/25 °C, Notte) e Bagno1 su Modbus 2 (21,5 °C, disabilitato in estate)." },
    "Z14": { cat: "radiante", step: "piano14", machine: "pavimento_radiante", name: "Zone radianti Piano 14 (Studio, Bagno2, Camera3)", units: "5 anelli Kilma Super Strong · Inv 21,5 °C · Bagno2 escluso in estate", body: "Tre zone Modbus al P14 (tutte gruppo Notte): Studio/Zona scala su OUT4 (21,5/23 °C), Bagno2 su OUT5 (21,5 °C, escluso in estate) e Camera3/Cam 2 su OUT6 (21,5/25 °C)." },
    "RNW13": { cat: "aria", step: "piano13", machine: "deumidificatore_rnw", name: "Deumidificatore P13 · RDZ RNW 411 (RNW 1)", units: "200/300 m³/h · 240 l/h acqua · P13: OUT3 Deum, OUT10 Int, OUT2 Cool", body: "Unità orizzontale nel controsoffitto del P13 associata al gruppo Unico: soglia deumidificazione 59% UR (riparte >61%) su OUT3 e integrazione raffrescamento 27 °C (riparte >28 °C) su OUT10." },
    "RNW14-1": { cat: "aria", step: "piano14", machine: "deumidificatore_rnw", name: "Deumidificatore P14 #1 · RDZ RNW 411 (1° stadio)", units: "Gruppo Notte · P14: OUT1 Deum (48% UR), OUT3 Int (27 °C)", body: "Prima unità del controsoffitto P14: avendo soglia 48% UR (riavvio >50%), interviene per prima non appena l'umidità della zona notte superiore sale, mentre la seconda macchina resta in stand-by." },
    "RNW14-2": { cat: "aria", step: "piano14", machine: "deumidificatore_rnw", name: "Deumidificatore P14 #2 · RDZ RNW 411 (2° stadio)", units: "Gruppo Notte · P14: OUT8 Deum (61% UR), OUT9 Int (29 °C)", body: "Seconda unità del controsoffitto P14 configurata con soglie più alte (61% UR / 29 °C): entra in funzione come secondo stadio automatico nei picchi estivi." },
    "RDZ": { cat: "aria", step: "controllo", machine: "scheda_rdz", name: "Scheda elettronica a bordo RDZ 0701448", units: "Ingressi ID1/ID2/ID3 + NTC acqua/evap + HP + Autotrasformatore 6 tap", body: "Controllore interno a ciascun RNW 411: riceve i contatti puliti dal PLC ma decide autonomamente l'avvio del ventilatore (200 o 300 m³/h) e, dopo verifica NTC acqua ≤23 °C (stop >24 °C), del compressore ermetico." },
    "PP32": { cat: "aria", step: "piano13", machine: "deumidificatore_rnw", name: "Scarico condensa sifonato PP32 e canali aria", units: "Attacco macchina Ø14 mm → sifone → scarico bagno PP32", body: "Raccoglie il vapore condensato sull'evaporatore frigorifero (fino a 31,4 L/giorno nominali per unità) convogliandolo agli scarichi di Bagno 1 e Bagno 2 tramite sifone anti-odore." },
    "EPJ": { cat: "controllo", step: "controllo", machine: "pannello_epj_sonde", name: "Pannello grafico unico EVCO EPJgraph (Sala)", units: "Display LCD blu 128×64 · Bus CAN (Nodo 99) · Sonda T+UR Sala integrata", body: "Terminale a parete installato in Sala: misura temperatura e umidità della Sala e permette tramite rete CANbus di selezionare e configurare sia il controllore del Piano 13 sia quello del Piano 14." },
    "SND": { cat: "controllo", step: "controllo", machine: "pannello_epj_sonde", name: "5 Sonde da incasso NewtOhm SMART SND-mTH", units: "Scatola 503 Living Now · 24 V SELV · RS-485 Modbus RTU 19200 8N1", body: "Moduli neri a 1 frutto (2 al P13: Camera1, Bagno1; 3 al P14: Studio, Bagno2, Camera3) con sensore digitale CMOS ±0,3 °C / ±3% UR, calcolo interno del punto di rugiada (reg. 1023) e 4 DIP-switch di indirizzo." },
    "PLC13": { cat: "controllo", step: "controllo", machine: "plc_evco", name: "Controllore PLC Piano 13 · EVCO c-pro 3 giga PLUS AO", units: "43 I/O (DOMO 43) · 115–230 VAC · Uscite cablate: 1, 2, 3, 8, 9, 10, 11", body: "Regolatore principale da 10 moduli DIN al P13: gestisce le 3 zone inferiori, l'RNW P13, la curva climatica/PI mandata (AI1 NTC), il consenso pompa (OUT1), la Valvola Cool (OUT2) e il dialogo col BMS condominiale." },
    "PLC14": { cat: "controllo", step: "controllo", machine: "plc_evco", name: "Controllore PLC Piano 14 · EVCO c-pro 3 giga BASIC", units: "28 I/O · 115–230 VAC · Uscite cablate: 1, 3, 4, 5, 6, 8, 9", body: "Secondo regolatore da 10 moduli DIN al P14: collegato in CANbus al pannello EPJgraph e a PLC13, interroga su A2/B2 le 3 sonde superiori e pilota le testine P14 (OUT4,5,6) e i due RNW superiori (OUT1,3 e OUT8,9)." },
    "BMS": { cat: "controllo", step: "controllo", machine: "plc_evco", name: "Porta Modbus Slave condominiale (P13 · A1/B1)", units: "Indirizzo Slave 62 · 9600 baud · 8N2 · Cablata solo su PLC13", body: "Doppino RS-485 dedicato sulla porta A1/+/B1/- del solo PLC P13 tramite cui la supervisione centralizzata trasmette all'appartamento la temperatura esterna (es. 5,6 °C) e la commutazione stagionale Inverno/Estate." },
    "QE-A": { cat: "controllo", step: "controllo", machine: "quadro_qea", name: "Quadro Elettrico Appartamento QE-A (Q3 · TR3 · Q4)", units: "Q3 e Q4: RCBO BTicino 10A 30mA Tipo A · TR3: 100 VA 230/24V (F3.1–F3.3)", body: "Seziona su due linee differenziali distinte la termoregolazione (Q3 → 230 V per PLC/testine via F3.3 + trasformatore TR3 24 V SELV per sonde via F3.1/F3.2) e l'alimentazione di forza dei deumidificatori (Q4)." },
    "TR3": { cat: "controllo", step: "controllo", machine: "quadro_qea", name: "Trasformatore di sicurezza TR3 (100 VA)", units: "Primario 230 V (F3.1 4A gG) → Secondario 12/24 V SELV (F3.2)", body: "Separa galvanicamente la rete domestica a 230 V dalla linea a bassissima tensione 24 V che alimenta le sonde da scatola 503 nelle stanze." }
  },
  machines: {
    modulo_utenza: {
      title: "Modulo d'Utenza Idraulico Ulteria (Cavedio Tecnico)",
      shortTitle: "1 · Modulo Cavedio (4 rami + ELF2)",
      subtitle: "Punto unico di consegna condominiale per i piani 13 e 14 · Separazione ramo diretto RNW e ramo miscelato pannelli",
      whereInHome: "📍 Nel cavedio tecnico sul pianerottolo esterno: piastra in lamiera zincata con scatola elettrica bianca «13.2» in alto a destra, contatore inclinato Apator a destra e 4 tubi neri verticali con valvole a sfera rosse in basso (più 2 tubi sanitari a destra).",
      tags: ["MOD", "SAUTER", "TACO", "TECH", "ELF2"],
      manualUrl: "https://www.ulteria.it/servizi/moduli-di-contabilizzazione-utenza",
      manualLabel: "Scheda moduli d'utenza Ulteria",
      photos: [
        { src: "./media/mod-ulteria-prodotto.jpg", badge: "Catalogo Ulteria · MODUS", title: "Modulo d'utenza preassemblato serie Ulteria MODUS", desc: "Vista da catalogo del satellite d'utenza completo di guscio isolante, valvole di intercettazione e contabilizzazione." },
        { src: "./media/mod-ulteria-interno.jpg", badge: "Catalogo Ulteria · Interno", title: "Disposizione interna in cassetta da cavedio", desc: "Mostra come appaiono all'interno della cassetta metallica il contatore termico compatto, le valvole di zona e i contatori sanitari." },
        { src: "./media/mod-schema-tipo.jpg", badge: "Schema idraulico modulo", title: "Particolare tipico modulo d'utenza alloggi", desc: "Schema funzionale: valvola miscelatrice a 3 vie (n. 1), circolatore (n. 5), valvola di intercettazione (n. 9) e contatore energia." }
      ],
      modes: [
        {
          label: "1 · Inverno (Solo Riscaldamento)",
          summary: "L'acqua calda condominiale (~42–45 °C) entra in alto a destra: il ramo sinistro verso i deumidificatori resta sbarrato dalla testina TECH (NC), mentre il ramo centrale miscela l'acqua nella 3-vie SAUTER (~38,6 °C) e la spinge con Taco ES2 ai collettori P13 e P14."
        },
        {
          label: "2 · Estate (Freddo 14 °C + Miscela 19 °C)",
          summary: "Dalla stessa mandata condominiale (~14 °C) nascono due temperature diverse: a sinistra la testina TECH si apre inviando acqua fredda pura (~14 °C) alle batterie dei 3 RNW 411; al centro SAUTER miscela col ritorno portando i pavimenti a 19 °C sopra il punto di rugiada."
        },
        {
          label: "3 · Schema Tipo vs Tubi Reali Fotografati",
          summary: "Nel disegno condominiale tipo una valvola 2-vie (n. 9) precede la biforcazione; nel cavedio reale la sagoma coibentata mostra invece un T superiore prima della TECH, che intercetta quindi specificamente la mandata comune dei deumidificatori."
        }
      ],
      parts: [
        {
          name: "Mandata superiore condominiale e stacco a T",
          desc: "Tubo orizzontale in alto a destra con valvola a farfalla rossa e pozzetto di misura temperatura in ingresso. Alimenta contemporaneamente entrambi i livelli dell'appartamento (P13 e P14) da un solo allaccio centralizzato a 2 tubi."
        },
        {
          name: "Ramo sinistro diretto Deumidificatori (Attacco 1 + TECH)",
          desc: "Scende lungo il bordo sinistro senza passare dalla miscelatrice e attraversa la testina bianca squadrata TECH (230 V, NC), consegnando al 1° attacco in basso a sinistra l'acqua refrigerata necessaria a condensare l'umidità negli RNW 411."
        },
        {
          name: "Ramo centrale miscelato Pannelli (SAUTER + Taco ES2 + NTC)",
          desc: "Comprende in sequenza verticale la valvola a 3 vie con cilindro bianco SAUTER, il circolatore elettronico nero Taco ES2 e il pozzetto in ottone con cavo grigio della sonda NTC di mandata, uscendo sul 2° attacco inferiore."
        },
        {
          name: "Ritorni separati (Attacchi 3 e 4) e ponte di ricircolo",
          desc: "Il 3° attacco dal basso (Ritorno pannelli) si divide: una quota curva a sinistra rientrando nella porta laterale della 3-vie SAUTER per temperare la mandata, mentre il resto prosegue a destra unendosi al 4° attacco (Ritorno RNW) prima del contatore ELF 2."
        },
        {
          name: "Linea Acqua Fredda Sanitaria indipendente (destra)",
          desc: "I due tubi all'estrema destra con il contatore volumetrico Apator a ghiera blu appartengono all'acqua potabile dei rubinetti: non hanno alcun punto di contatto idraulico con l'acqua tecnica chiusa del riscaldamento/raffrescamento."
        }
      ],
      logic: [
        {
          title: "Perché servono due rami a temperatura diversa in estate",
          body: "Un pavimento radiante non può ricevere acqua a 14 °C quando in casa c'è umidità estiva: sotto il punto di rugiada l'acqua dell'aria condenserebbe sulle piastrelle o sul parquet. Al contrario, un deumidificatore DEVE avere batterie a ~14–15 °C per far condensare il vapore dentro la sua vaschetta. La biforcazione nel cavedio risolve questa esigenza fisica partendo da un unico tubo condominiale."
        },
        {
          title: "Morsettiera di distribuzione 230 V / Sonde nel cavedio",
          body: "La cassetta bianca in alto a destra raccoglie i cavi degli attuatori SAUTER e TECH, l'alimentazione e il consenso del circolatore Taco ES2 e i cavi delle sonde NTC di mandata, interfacciandosi con il quadro e il controllore dell'alloggio."
        }
      ],
      config: [
        ["Ordine reale attacchi termici inferiori (sx → dx)", "1 Mandata RNW · 2 Mandata Pannelli · 3 Ritorno Pannelli · 4 Ritorno RNW (Verificato da etichette)"],
        ["Diametri dorsali in planimetria", "P14: Deum 26×20, Pannelli 32×20 · P13: 20×15 per entrambi (Verificato da tavole meccaniche)"],
        ["Verifica aperta sotto coibentazione", "Punto esatto di innesto a T superiore e presenza di eventuale valvola di taratura/bypass interna"]
      ]
    },

    valvola_sauter: {
      title: "Valvola Miscelatrice a 3 Vie e Attuatore Termico SAUTER",
      shortTitle: "2 · Miscelatrice SAUTER (PI)",
      subtitle: "Regolazione continua della temperatura di mandata ai pavimenti tramite anello chiuso PI (Curva climatica / Anticondensa)",
      whereInHome: "📍 Nel cavedio tecnico, in alto sul 2° tubo da sinistra: testina cilindrica bianca liscia con scritta «SAUTER» innestata su ghiera M30×1,5 sopra un corpo valvola in ottone a 3 vie.",
      tags: ["SAUTER", "MOD", "PLC13"],
      manualUrl: "https://www.sauter-controls.com/wp-content/uploads/ImportPDM/1072833.pdf",
      manualLabel: "Datasheet SAUTER AXT 201/211 (PDF)",
      photos: [
        { src: "./media/sauter-axt-prodotto.jpg", badge: "Datasheet SAUTER · Foto", title: "Attuatore elettrotermico SAUTER AXT 201 / 211", desc: "Ritaglio dal datasheet SAUTER: cilindro bianco liscio con anello rosso superiore indicatore di corsa e ghiera a baionetta M30×1,5." },
        { src: "./media/sauter-axt-montaggio.jpg", badge: "Manuale SAUTER · Innesto", title: "Accoppiamento dell'attuatore sul corpo valvola", desc: "Illustrazione dal manuale costruttore dell'innesto sull'adattatore M30×1,5 e della corsa verticale dello stelo." },
        { src: "./media/sauter-axt-quote.jpg", badge: "Manuale SAUTER · Quote", title: " Quote d'ingombro (61×44 mm) e indicatore corsa", desc: "Disegno dimensionale dal manuale SAUTER AXT con quote h(min)/h(max) dell'indicatore visivo di apertura." }
      ],
      modes: [
        {
          label: "1 · Inverno · Miscelazione PI (38,6 °C)",
          summary: "Lo stelo lavora a corsa intermedia (~64%): nella sezione del corpo valvola vedi entrare da sinistra l'acqua calda primaria (Via A ~43 °C) attraverso la sede obliqua superiore e dal basso il ritorno pannelli (Via B ~31 °C) attraverso la gabbia forata in ottone, miscelandosi verso Via AB (38,6 °C)."
        },
        {
          label: "2 · Estate · Miscelazione Anticondensa (19 °C)",
          summary: "In estate lo stelo resta più basso (~38%): riduce la luce sulla sede superiore (Via A fredda ~14 °C) e lascia più aperta la gabbia inferiore di ricircolo (Via B ~22 °C), consegnando a Via AB acqua temperata a 19,0 °C ben sopra il punto di rugiada (11,7 °C)."
        },
        {
          label: "3 · Sezione 1 (Chiusa NC) vs 2 (Aperta 100%)",
          summary: "Confronto dei due finecorsa della valvola SAUTER: in «1» (NC, 0 V) la molla dell'attuatore preme giù lo stelo chiudendo col cono la sede obliqua A–AB e aprendo al 100% il ricircolo B→AB; in «2» (cera calda) lo stelo risale (+4,5 mm) aprendo al 100% A→AB e chiudendo col pistone inferiore la Via B."
        }
      ],
      parts: [
        {
          name: "Attuatore SAUTER AXT (PTC, capsula a cera e indicatore corsa)",
          desc: "A tensione 0 V (stato NC) la molla interna da 105 N spinge lo stelo verso il basso chiudendo la via primaria A. Alimentando il resistore PTC (impulsi PWM dal PLC), la cera si dilata comprimendo la molla dell'attuatore: la calotta superiore si solleva e libera gradualmente lo stelo della valvola."
        },
        {
          name: "Premistoppa esagonale in ottone, O-ring e stelo coassiale inox",
          desc: "Avvitato nel collo superiore della valvola con tenuta O-ring: guida lo stelo in acciaio inox (corsa 4,5 mm) su cui sono calettati solidalmente sia l'otturatore conico superiore (per la Via A) sia il pistone inferiore (per la Via B)."
        },
        {
          name: "Setto obliquo (Sede A) e gabbia inferiore in ottone (Sede B → AB)",
          desc: "Quando lo stelo scende (Posizione 1 · NC), il cono chiude il foro sul setto obliquo sbarrando Via A mentre il pistone inferiore apre le finestre della gabbia (100% ricircolo B→AB). Quando lo stelo sale (Posizione 2), si apre Via A→AB e il pistone inferiore chiude Via B. Nelle posizioni intermedie PI i due flussi si sommano nella camera centrale."
        },
        {
          name: "Retroazione dalla sonda NTC di mandata e algoritmo PI",
          desc: "La sonda NTC immersa nel pozzetto subito a valle misura la temperatura effettiva dell'acqua miscelata su Via AB: il PLC P13 confronta il valore col setpoint e modula il duty-cycle PWM (Banda P=50, Ti=300 s)."
        }
      ],
      logic: [
        {
          title: "Equazione della Curva Climatica Invernale (configurata su P13)",
          body: "Estremi letti sul pannello: a T_esterna = 0 °C → T_mandata = 42,0 °C; a T_esterna = 20 °C → T_mandata = 30,0 °C. La pendenza vale −0,6 °C per ogni grado esterno: T_set = 42 − 0,6 × T_est. Con 5,6 °C esterni (inviati dal condominio su Modbus Slave 62) il PLC calcola esattamente 42 − 3,36 = 38,64 °C (38,7 °C a display)."
        },
        {
          title: "Perché «Posizione 0% / 50%» sul display non implica un segnale 0–10 V",
          body: "Il regolatore PI calcola internamente una richiesta percentuale da 0 a 100% (con Banda Proporzionale = 50 e Tempo Integrale = 300 s, senza termine derivativo). Su attuatori termici quella percentuale può pilotare un duty-cycle PWM o un'uscita modulante senza alcun trasduttore di posizione di ritorno: la sigla esatta del codice SAUTER (24 V vs 230 V) richiede lettura laterale della targhetta."
        }
      ],
      config: [
        ["Curva climatica invernale (P13)", "T_est 0 → 20 °C ⇒ T_mandata 42,0 → 30,0 °C · Limite max 50 °C (Verificato da pannello)"],
        ["Punto fisso estivo e sicurezza rugiada", "19,0 °C nominale · K rugiada 0,0 °C · Limite min assoluto 7 °C (Verificato da pannello)"],
        ["Parametri regolatore PI valvola", "Banda proporzionale 50 · Tempo integrale 300 s (Verificato da pannello; morsetto AO/DO da verificare)"]
      ]
    },

    pompa_taco: {
      title: "Circolatore Elettronico Modulante Taco ES2",
      shortTitle: "3 · Circolatore Taco ES2",
      subtitle: "Spinta idraulica variabile per i 12 circuiti radianti dei piani 13 e 14 con ritardo d'avvio di 60 s",
      whereInHome: "📍 Nel cavedio tecnico, sul 2° tubo da sinistra subito sotto l'attuatore SAUTER: cassa motore nera con ghiera di selezione bianca, simbolo foglia verde e connettore elettrico superiore.",
      tags: ["TACO", "MOD", "PLC13"],
      manualUrl: "https://www.tacoitalia.com/it/prodotti/",
      manualLabel: "Documentazione circolatori Taco Italia",
      photos: [
        { src: "./media/taco-es2-prodotto.jpg", badge: "Scheda Taco · Foto", title: "Circolatore elettronico modulante Taco ES2", desc: "Foto prodotto ritagliata dalla scheda tecnica Taco: corpo motore nero compatto con ghiera frontale di regolazione e connettore superiore." },
        { src: "./media/taco-es2-esploso.jpg", badge: "Manuale Taco · Esploso", title: "Componenti interni ed esterni (rif. A–M)", desc: "Tavola dal manuale d'uso Taco ES2: guscio isolante (A), corpo pompa (B), girante (C), rotore a magneti permanenti, statore e selettore." },
        { src: "./media/taco-es2-curve.jpg", badge: "Scheda Taco · Curve Q-H", title: "Diagramma prevalenza-portata Taco ES2", desc: "Curve idrauliche ufficiali del circolatore tra funzionamento a pressione costante, proporzionale e velocità fissa." }
      ],
      modes: [
        {
          label: "1 · Modulazione Inverter ECM (1–12 anelli)",
          summary: "Quando aprono poche zone (es. solo Camera1, 2 anelli) la resistenza idraulica cresce: l'inverter riduce potenza e giri (fino a ~4,3 W) evitando rumori sulle valvole; se aprono tutti i 12 anelli sale fino a 40 W."
        },
        {
          label: "2 · Ritardo Consenso 60 s (P13·OUT1)",
          summary: "All'arrivo di una richiesta termica Domo alimenta subito le testine RBM ma trattiene per 60 secondi il relè P13·OUT1: la pompa parte quando la cera delle testine ha già iniziato a sollevare gli otturatori."
        },
        {
          label: "3 · Sezione Motore a Rotore Bagnato",
          summary: "Una camicia ermetica separa gli avvolgimenti elettrici asciutti dal rotore a magneti permanenti immerso nell'acqua tecnica, che lubrifica l'albero in ceramica eliminando tenute meccaniche soggette a gocciolamenti."
        }
      ],
      parts: [
        {
          name: "Convertitore elettronico inverter e selettore curva",
          desc: "Alimenta gli avvolgimenti in commutazione elettronica leggendo corrente e forza contro-elettromotrice senza sensori di pressione esterni: consente curve a pressione proporzionale (Δp-v), costante (Δp-c, ideale per pannelli a pavimento) o velocità fissa."
        },
        {
          name: "Statore avvolto a secco ad alta efficienza (Classe H, IP44)",
          desc: "Genera il campo magnetico rotante dall'esterno della camicia isolante con assorbimento compreso fra 4,3 W e 40 W (0,03–0,32 A a 230 V)."
        },
        {
          name: "Rotore a magneti permanenti bagnato e cuscinetti ceramici",
          desc: "Ruota direttamente nel fluido dell'impianto su albero in ceramica e bussole in carbonio/ceramica; richiede che l'impianto sia ben sfiatato per garantire lubrificazione e silenziosità (< 43 dB(A))."
        },
        {
          name: "Girante centrifuga in tecnopolimero e pozzetto NTC a valle",
          desc: "Aspira l'acqua miscelata dalla valvola SAUTER superiore e la spinge verso il 2° stacco inferiore, lambendo immediatamente il pozzetto d'ottone della sonda NTC di mandata."
        }
      ],
      logic: [
        {
          title: "Differenza tra alimentazione della pompa, consenso PLC e curva locale",
          body: "Il relè P13·OUT1 stabilisce QUANDO la circolazione è richiesta (con Delay On = 60 s dopo l'apertura logica di almeno una zona). Una volta abilitata, COME la pompa regola la spinta dipende esclusivamente dalla curva impostata sulla manopola locale del Taco ES2."
        },
        {
          title: "Interrogativo aperto sul consenso dal Piano 14",
          body: "Sul PLC del Piano 13 l'uscita pompa è configurata su OUT1; nelle schermate del Piano 14 non compare una corrispondente uscita locale pompa. Se chiama calore soltanto una stanza del P14 (es. Studio), la richiesta raggiunge verosimilmente P13 tramite la rete CANbus già cablata tra i due PLC, ipotesi da confermare sullo schema software Domo."
        }
      ],
      config: [
        ["Uscita consenso PLC configurata", "P13 · OUT1 (morsetti NO1/CO1 verificati cablati in foto)"],
        ["Ritardo all'avviamento (Delay On)", "60 secondi (sincronizzato con inerzia termica testine RBM)"],
        ["Assorbimento targa famiglia ES2", "1×230 V 50 Hz · P1 = 4,3 ÷ 40 W · Pressione max 10 bar"]
      ]
    },

    valvola_tech: {
      title: "Valvola On/Off Acqua Refrigerata (Testina TECH 230 V NC)",
      shortTitle: "4 · Valvola Freddo TECH",
      subtitle: "Intercettazione elettrotermica della dorsale acqua refrigerata diretta ai 3 deumidificatori RDZ RNW 411",
      whereInHome: "📍 Nel cavedio tecnico, a metà altezza sul 1° tubo verticale tutto a sinistra («Mandata deumidificatore»): testina bianca squadrata montata inclinata con cavo bianco verso la cassetta «13.2».",
      tags: ["TECH", "MOD", "RNW13", "RNW14-1", "RNW14-2", "PLC13"],
      manualUrl: "https://rbm.eu/it/prodotto/serie-306",
      manualLabel: "Riferimento attuatori elettrotermici 230 V NC",
      photos: [
        { src: "./media/tech-306-prodotto.jpg", badge: "Datasheet RBM · Foto", title: "Servomotore elettrotermico 230 V NC (Serie 306 / TECH)", desc: "Foto prodotto ritagliata dalla scheda tecnica: calotta bianca compatta IP54 con finestrella anteriore di stato e cavo bipolare." },
        { src: "./media/tech-306-quote.jpg", badge: "Datasheet RBM · Quote", title: "Disegno costruttivo Cod. 306.00.02 (230 V NC)", desc: "Vista quotata dal datasheet ufficiale con ghiera filettata e indicatore meccanico di valvola aperta/chiusa." },
        { src: "./media/tech-306-fissaggio.jpg", badge: "Manuale RBM · Montaggio", title: "Schema di innesto sul corpo valvola", desc: "Illustrazione dal foglio istruzioni costruttore per il corretto serraggio manuale della ghiera senza attrezzi." }
      ],
      modes: [
        {
          label: "1 · Chiusa (Inverno o Estate senza richiesta UR)",
          summary: "Senza tensione (0 V su Valvola Cool), la cera interna è contratta e la molla mantiene serrato l'otturatore: nessuna portata d'acqua attraversa le batterie dei tre deumidificatori."
        },
        {
          label: "2 · Aperta in Deumidifica (230 V · P13·OUT2)",
          summary: "Quando parte una richiesta estiva dei deumidificatori, i 230 V scaldano l'elemento PTC (2,5 W): in ~2–3 minuti lo stelo libera il passaggio dell'acqua condominiale a ~14–15 °C verso P13 e P14."
        }
      ],
      parts: [
        {
          name: "Resistore PTC a 230 Vac (spunto ~40 VA, regime 2,5 W)",
          desc: "All'applicazione dei 230 V assorbe un breve impulso iniziale per portare rapidamente in temperatura il nucleo ceramico autolimitante, stabilizzandosi poi a soli 2,5 W."
        },
        {
          name: "Capsula a cera termoespandente e molla NC",
          desc: "Trasforma la dilatazione volumetrica della cera in una corsa lineare di ~4 mm; in assenza di corrente la molla garantisce la chiusura positiva (Normalmente Chiusa)."
        },
        {
          name: "Corpo valvola a 2 vie sotto guscio isolante anticondensa",
          desc: "Intercetta la tubazione coibentata che alimenta il 1° stacco inferiore sinistro diretto alle tre unità RNW 411, evitando dispersioni e gocciolamenti esterni a 14 °C."
        },
        {
          name: "Coordinamento con i consensi dei due piani (P13·OUT2)",
          desc: "Sul PLC P13 l'uscita 2 è configurata come «Valvola Cool» dell'RNW 1; sul PLC P14 entrambe le unità riportano «Valvola Cool = 0»."
        }
      ],
      logic: [
        {
          title: "Perché c'è una sola Valvola Cool per tre deumidificatori",
          body: "Dal cavedio parte un'unica dorsale «Mandata deumidificatore» che sale e si dirama verso le tre macchine (una al P13, due al P14). Nelle schermate fotografate tutte e tre le unità mostravano «Valvola Freddo: Chiusa» in stato disabilitato."
        },
        {
          title: "Il caso chiave da verificare: umidità alta solo al Piano 14",
          body: "Se al P14 l'umidità supera il 50% (chiamata su P14·OUT1 per RNW 1) mentre al P13 l'aria è asciutta (<59%), la macchina superiore ha comunque bisogno che nel cavedio si apra l'acqua refrigerata (~240 l/h; sotto 185 l/h o sopra 24 °C l'RNW blocca il compressore). Resta da accertare se P14 comandi P13·OUT2 via CANbus o se esista un parallelo relè in morsettiera."
        }
      ],
      config: [
        ["Dati di targa letti sulla testina nel cavedio", "TECH · 230 V · 2,5 W · NC (Normalmente Chiusa) (Verificato in foto)"],
        ["Configurazione software Valvola Cool", "P13 RNW1 = OUT2 · P14 RNW1 = 0 · P14 RNW2 = 0 (Verificato da pannello)"],
        ["Verifica aperta", "Continuità elettrica P13·NO2 → testina TECH e logica di apertura su richiesta esclusiva P14"]
      ]
    },

    contatore_elf2: {
      title: "Contatore Compatto di Energia Termica Apator ELF 2",
      shortTitle: "5 · Contatore Apator ELF 2",
      subtitle: "Misura fiscale combinata dell'energia termica invernale e frigorifera estiva scambiata dall'intero appartamento",
      whereInHome: "📍 Nel cavedio tecnico, a destra a mezza altezza sul tubo di ritorno al condominio: cassa ovale bianca/grigia montata inclinata con display LCD e pulsante grigio frontale.",
      tags: ["ELF2", "MOD"],
      manualUrl: "https://www.apator.com/en/products-and-services/water-and-heat/heat-metering/heat-meters/elf-2-dn15-20",
      manualLabel: "Pagina prodotto e manuale Apator ELF 2",
      photos: [
        { src: "./media/elf2-prodotto.jpg", badge: "Manuale Apator · Foto", title: "Contatore di energia termica compatto Apator ELF 2", desc: "Foto ufficiale ritagliata dal manuale Apator ELF 2: cassa bianca/grigia con LCD multifunzione, pulsante frontale, corpo turbina in ottone e sonda Pt500." },
        { src: "./media/elf2-frontale-moduli.jpg", badge: "Catalogo Apator · Display", title: "Frontale calcolatore e interfaccia utente ELF 2", desc: "Primo piano da catalogo del quadrante digitale orientabile per la lettura di kWh caldi/freddi, portata e temperature." },
        { src: "./media/elf2-installazioni.jpg", badge: "Catalogo Apator · Montaggio", title: "Moduli di comunicazione e posa idraulica", desc: "Estratto dal catalogo Apator ELF 2 con gli slot per moduli M-Bus / Wireless M-Bus e gli orientamenti ammessi." }
      ],
      modes: [
        {
          label: "1 · Conteggio Calore Invernale (Tm > Tr)",
          summary: "Con mandata a ~43 °C e ritorno a ~35 °C (ΔT = +8 K), ogni impulso volumetrico della turbina incrementa il registro kWh di riscaldamento secondo P = Q · ρ · cp · (Tm − Tr)."
        },
        {
          label: "2 · Conteggio Freddo Estivo (Tm < Tr)",
          summary: "Con mandata refrigerata a ~14 °C e ritorno a ~19–22 °C (ΔT negativo), il calcolatore commuta sul registro energia frigorifera, sommando l'assorbimento sia dei pavimenti sia dei 3 deumidificatori."
        }
      ],
      parts: [
        {
          name: "Misuratore volumetrico a turbina amagnetica e bobine induttive",
          desc: "Installato sul ritorno generale: il rotore porta un dischetto metallico insensibile ai campi magnetici esterni, letto elettronicamente da bobine a induzione (nessun magnete soggetto a bloccaggi o interferenze)."
        },
        {
          name: "Coppia di termoresistenze al platino Pt500 (TOPE43)",
          desc: "Saldate direttamente alla scheda del calcolatore: una misura la temperatura nel corpo sul ritorno, l'altra è inserita nel pozzetto sulla mandata condominiale in ingresso, con risoluzione interna di 0,001 °C."
        },
        {
          name: "Microcalcolatore integratore a ciclo adattivo (6 s / 8 s)",
          desc: "In presenza di flusso misura le temperature ogni 6 s (20 s a flusso fermo) e integra l'energia almeno ogni 8 s; se la portata varia di oltre 200 l/h attiva una misura istantanea senza ritardo."
        },
        {
          name: "Display LCD multifunzione e porta di telelettura",
          desc: "Visualizza energia cumulata, volume, portata istantanea e le due temperature con precisione 0,01 °C (999,99 °C se sonda interrotta, 0,00 °C in corto) e trasmette i consumi al sistema condominiale."
        }
      ],
      logic: [
        {
          title: "Formula fisica dell'energia contabilizzata",
          body: "La potenza termica istantanea vale P = Q · ρ · cp · |T_mandata − T_ritorno|. Esempio pratico: se nell'appartamento circolano 0,50 m³/h d'acqua con 4,0 °C di differenza tra ingresso e uscita, la potenza scambiata è 0,50 × 1,163 × 4,0 ≈ 2,33 kW; in un'ora costante il contatore aggiunge 2,33 kWh."
        },
        {
          title: "Che cosa misura e che cosa NON distingue",
          body: "Trovandosi sul ritorno comune dopo la riunione di «Ritorno pannelli» e «Ritorno deumidificatore», l'ELF 2 misura il bilancio totale dell'alloggio (P13 + P14 insieme) senza suddividerlo per singola stanza; l'acqua sanitaria ha invece il proprio contatore volumetrico separato a ghiera blu."
        }
      ],
      config: [
        ["Posizione idraulica verificata", "Sul ritorno generale verso il circuito centralizzato condominiale"],
        ["Sensori integrati da manuale ELF 2", "Turbina con rilevamento induttivo + coppia Pt500 TOPE43"],
        ["Dettaglio non visibile esternamente", "Protocollo del modulo di telelettura installato (M-Bus cablato / Wireless M-Bus)"]
      ]
    },

    collettore_rbm: {
      title: "Collettori Polimerici RBM e Testine Elettrotermiche Serie 306",
      shortTitle: "6 · Collettori e Testine RBM",
      subtitle: "Ripartizione idraulica ed equilibratura dei 12 anelli a pavimento (7 al Piano 13 · 5 al Piano 14)",
      whereInHome: "📍 Due cassette metalliche zincate incassate a muro (una per piano): in BASSO barra di mandata con valvola ROSSA e flussometri trasparenti; in ALTO barra di ritorno con valvola BLU e testine bianche «△rbm»; tubi blu verso il pavimento.",
      tags: ["COL13", "COL14", "Z13", "Z14", "PLC13", "PLC14"],
      manualUrl: "https://rbm.eu/it/prodotto/serie-306",
      manualLabel: "Scheda tecnica RBM Serie 306 (306.00.02)",
      photos: [
        { src: "./media/rbm-1002b-prodotto.jpg", badge: "Catalogo RBM · Serie 1002.B", title: "Kit collettore modulare in polimero anticondensa RBM", desc: "Foto ufficiale RBM Serie 1002.B: barra di mandata con flussimetri graduati, barra di ritorno con valvole termostatizzabili e staffe isolanti." },
        { src: "./media/rbm-1002b-flussometro.jpg", badge: "Datasheet RBM · Dettaglio", title: "Sezione modulo collettore con flussimetro 0–4 L/min", desc: "Ritaglio dal datasheet RBM che mostra le camere d'aria anticondensa interne al polimero, il misuratore di portata e l'attacco Eurocono." },
        { src: "./media/rbm-1002b-terminali.jpg", badge: "Datasheet RBM · Sfiato", title: "Gruppo terminale sfiato aria automatico e scarico", desc: "Componenti terminali del collettore RBM: valvola di sfogo aria igroscopica superiore e rubinetto orientabile di carico/scarico." }
      ],
      modes: [
        {
          label: "1 · Apertura Zona (es. Sala P13·OUT8 → 4 testine)",
          summary: "Quando il relè OUT8 si chiude, invia 230 V in parallelo alle prime 4 testine RBM (S,S,S,S): la cera si dilata, i 4 indicatori rossi frontali si sollevano e nei 4 flussometri inferiori il piattello rosso scende segnando portata (~2 L/min)."
        },
        {
          label: "2 · Estate con Blocco Bagni (OUT9 e OUT5 OFF)",
          summary: "In raffrescamento estivo Domo inibisce le uscite dei bagni (P13·OUT9 Bagno1 e P14·OUT5 Bagno2): le relative testine restano fredde e chiuse (0 L/min), mentre aprono solo i soggiorni, lo studio e le camere."
        },
        {
          label: "3 · Ingrandimento Testina 306.00.02 + Flussometro",
          summary: "Sezione accoppiata di un singolo anello: in basso la mandata entra nel cono graduato 0–4 L/min con ghiera di taratura; in alto il ritorno attraversa l'otturatore comandato dal pistone a cera da 110 N."
        }
      ],
      parts: [
        {
          name: "Barra inferiore di Mandata (valvola rossa) e Flussometri 0–4 L/min",
          desc: "Controintuitivamente rispetto a molti schemi didattici, in entrambe le cassette reali la MANDATA è la barra INFERIORE: l'acqua spinta dalla pompa attraversa i misuratori trasparenti trascinando verso il basso l'indicatore rosso contro una molla tarata; ruotando la ghiera bianca si bilancia la portata di ciascun anello."
        },
        {
          name: "Barra superiore di Ritorno (valvola blu) e Valvole M30×1,5",
          desc: "Dopo aver percorso la serpentina nel pavimento (tubi blu), l'acqua risale nella barra SUPERIORE dove ogni anello ha una valvola a spillo termostatizzabile su cui è avvitata la ghiera in ottone M30×1,5 della testina RBM."
        },
        {
          name: "Testina elettrotermica RBM 306.00.02 (230 Vac, 2,5 W, NC)",
          desc: "A 2 fili senza microinterruttore ausiliario: a riposo la molla da 110 N tiene chiuso l'otturatore e la finestrella frontale mostra il tassello rosso ABBASSATO; alimentando a 230 V la cera si scalda e in ~3 minuti compie 4 mm di corsa portando il tassello rosso SOLLEVATO."
        },
        {
          name: "Gruppo terminale: sfiato aria automatico e scarico orientabile",
          desc: "All'estremità opposta alle valvole a sfera ciascuna barra monta una valvola automatica di sfiato bolle d'aria e un rubinetto portagomma in ottone per il lavaggio e riempimento dei circuiti."
        },
        {
          name: "Ripartizione circuiti tra Piano 13 (7 vie) e Piano 14 (5 vie)",
          desc: "Al P13 le scritte sulle testine identificano da sinistra a destra: S, S, S, S (4 anelli Sala → OUT8), B.1 (1 anello Bagno1 → OUT9), C.1, C.1 (2 anelli Camera1 → OUT11). Al P14 ci sono 5 anelli divisi su OUT4 (Studio/Zona scala), OUT5 (Bagno2/WC) e OUT6 (Camera3/Cam 2)."
        }
      ],
      logic: [
        {
          title: "Perché testina aperta NON equivale automaticamente a flusso reale",
          body: "Il tassello rosso sollevato sulla testina RBM dimostra che la cera è calda e la valvola meccanica è aperta; la prova idraulica che l'acqua stia davvero circolando nell'anello è data esclusivamente dall'indicatore del flussometro inferiore (> 0 L/min), che richiede anche circolatore Taco in marcia e valvole a sfera aperte."
        },
        {
          title: "Inerzia di apertura/chiusura (~3 minuti)",
          body: "Poiché l'azionamento è termico a espansione di cera, tra il clic del relè nel PLC e la piena portata trascorrono circa 3 minuti all'apertura e 3–5 minuti al raffreddamento in chiusura (variabili con la temperatura dentro la cassetta)."
        }
      ],
      config: [
        ["Collettore Piano 13 (attacchi a sinistra)", "7 vie: 4×Sala (OUT8) · 1×Bagno1 (OUT9) · 2×Camera1 (OUT11) (Verificato da etichette)"],
        ["Collettore Piano 14 (attacchi a destra)", "5 vie su Studio (OUT4) · Bagno2 (OUT5) · Camera3 (OUT6) (Etichette singoli anelli da fotografare)"],
        ["Modello testine installate", "RBM Serie 306 (306.00.02) / TECH · 230 Vac 50/60 Hz · 2,5 W · IP54 · NC"]
      ]
    },

    pavimento_radiante: {
      title: "Sistema Radiante a Pavimento (Pannelli Kilma + Massetto)",
      shortTitle: "7 · Pavimento Radiante",
      subtitle: "Scambio termico a grande superficie per conduzione e irraggiamento con volano inerziale nel massetto",
      whereInHome: "📍 Sotto il pavimento di tutti i locali dei piani 13 e 14: i tubi blu che lasciano i due collettori corrono a spirale sopra il pannello isolante Kilma Super Strong dentro il massetto.",
      tags: ["Z13", "Z14", "COL13", "COL14"],
      manualUrl: "https://rbm.eu/it/",
      manualLabel: "Sistemi radianti RBM Kilma",
      photos: [
        { src: "./media/kilma-pannello-prodotto.jpg", badge: "Datasheet RBM · Pannello", title: "Pannello isolante bugnato RBM Kilma-Super-Strong", desc: "Foto prodotto dal datasheet RBM (Serie 1361): lamina nera antiurto da 0,6 mm con rilievi sagomati a passo 50 mm accoppiata a EPS sinterizzato." },
        { src: "./media/kilma-sezione-bugna.jpg", badge: "Datasheet RBM · Sezione", title: "Profilo bugne fermacarico e reggicurva a 90°", desc: "Illustrazione tecnica dal manuale RBM dell'incastro del tubo Ø14–17 mm tra le bugne e della curva guida di salita al collettore." },
        { src: "./media/kilma-componenti-sistema.jpg", badge: "Datasheet RBM · Accessori", title: "Fascia perimetrale, giunti e clips di posa", desc: "Elementi complementari del pacchetto radiante a pavimento sotto massetto estratti dalla scheda tecnica RBM Kilma." }
      ],
      modes: [
        {
          label: "1 · Irraggiamento Invernale (38,6 → 33 °C)",
          summary: "L'acqua calda cede energia al massetto, portando il pavimento a ~25–27 °C: il calore si trasmette per irraggiamento uniforme alle pareti e alle persone senza muovere polvere né seccare l'aria."
        },
        {
          label: "2 · Raffrescamento Sensibile Estivo (19 → 23 °C)",
          summary: "Scorrendo a ~19 °C (ben sopra il punto di rugiada ambiente di ~11–12 °C), il pavimento assorbe il calore sensibile dalle stanze restando completamente asciutto; i bagni restano esclusi."
        }
      ],
      parts: [
        {
          name: "Lastra isolante sagomata RBM Kilma Super Strong",
          desc: "Isola termicamente e acusticamente il massetto dal solaio sottostante, obbligando il flusso termico a dirigersi verso l'ambiente abitato soprastante e guidando il passo di posa dei tubi."
        },
        {
          name: "Tubazioni a chiocciola Hi-Performance Plus",
          desc: "La posa a chiocciola alterna tubo di mandata (più caldo o più freddo) e tubo di ritorno contiguo, ottenendo una temperatura superficiale uniforme dal perimetro al centro della stanza."
        },
        {
          name: "Massetto termico ad alta inerzia",
          desc: "Funziona da batteria termica: smorza le aperture/chiusure on-off delle testine RBM trasformandole in una temperatura costante, ma comporta tempi di risposta di diverse ore ai cambi di setpoint."
        },
        {
          name: "Strato superficiale e controllo del punto di rugiada",
          desc: "In estate la capacità frigorifera del pavimento dipende dalla distanza tra temperatura ambiente (es. 25 °C) e temperatura di rugiada: abbassando l'umidità con gli RNW 411, il punto di rugiada scende e il pavimento lavora in piena sicurezza."
        }
      ],
      logic: [
        {
          title: "Isteresi di 1,0 °C su tutte le 6 zone",
          body: "In inverno, con setpoint 21,5 °C e differenziale 1,0 °C, il PLC chiude le testine appena la stanza tocca 21,5 °C e le riapre sotto 20,5 °C. In estate, con setpoint 23,5 °C (Sala), apre sopra 24,5 °C e chiude a 23,5 °C."
        },
        {
          title: "Perché Bagno1 e Bagno2 hanno «Attiva in Estate = No»",
          body: "Durante una doccia calda il vapore fa impennare localmente il punto di rugiada nel bagno: raffreddare quel pavimento provocherebbe condensa scivolosa e disagio a piedi nudi. In inverno, oltre all'anello a pavimento, i bagni dispongono di scaldasalviette elettrici IRSAP Ares autonomi."
        }
      ],
      config: [
        ["Setpoint P13 (Inverno / Estate)", "Sala: 21,5 / 23,5 °C · Camera1: 21,5 / 25,0 °C · Bagno1: 21,5 °C (Estate No)"],
        ["Setpoint P14 (Inverno / Estate)", "Studio: 21,5 / 23,0 °C · Camera3: 21,5 / 25,0 °C · Bagno2: 21,5 °C (Estate No)"],
        ["Differenziale di zona", "1,0 °C uniforme su tutte e sei le zone (Verificato da pannello)"]
      ]
    },

    deumidificatore_rnw: {
      title: "Deumidificatore Isotermico Canalizzato RDZ RNW 411 (3 Unità)",
      shortTitle: "8 · Deumidificatore RNW 411",
      subtitle: "Macchina a 4 circuiti accoppiati (Aria · Acqua 15 °C · Refrigerante R134a/R290 · Condensa PP32) per carico latente e integrazione estiva",
      whereInHome: "📍 Nei controsoffitti dietro le botole d'ispezione (1 al Piano 13, 2 al Piano 14): cassa orizzontale zincata collegata alle griglie di ripresa e alle bocchette di mandata delle stanze.",
      tags: ["RNW13", "RNW14-1", "RNW14-2", "TECH", "RDZ", "PP32"],
      manualUrl: "https://www.rdz.it/sites/default/files/catalogo/file/FAG0CA029AB.05_ManualeTecnico_RNW411_0.pdf",
      manualLabel: "Manuale tecnico ufficiale RDZ RNW 411 (PDF)",
      photos: [
        { src: "./media/rnw411-prodotto.jpg", badge: "Manuale RDZ · Foto", title: "Unità orizzontale da controsoffitto RDZ RNW 411", desc: "Foto dell'apparecchio ritagliata dalla copertina del manuale tecnico RDZ: cassa in lamiera zincata con bocche aria e sportelli laterali." },
        { src: "./media/rnw411-esploso-attacchi.jpg", badge: "Manuale RDZ · Componenti", title: "Mappa attacchi e organi interni (rif. A–O)", desc: "Tavola tecnica dal manuale RDZ RNW 411: attacchi acqua 1/2\" (A–B), scarico condensa Ø14 mm (C), quadro elettrico laterale (E) e bocche aria." },
        { src: "./media/rnw411-plenum-sifone.jpg", badge: "Manuale RDZ · Sifoni", title: "Accessori sifone scarico condensa SF-M / SF-P", desc: "Ritaglio dal manuale d'installazione RDZ dei sifoni dedicati per bloccare il ritorno d'aria sullo scarico condensa." }
      ],
      modes: [
        {
          label: "1 · Deumidifica Isotermica (Aria Neutra ~26 °C)",
          summary: "Consenso ID2 attivo (200 m³/h): l'acqua a ~15 °C preraffredda l'aria (1350 W), l'evaporatore frigorifero fa condensare il vapore sotto rugiada (31,4 L/24h) e il condensatore restituisce esattamente il calore sensibile sottratto, immettendo aria asciutta alla stessa temperatura di ripresa!"
        },
        {
          label: "2 · Deumidifica + Integrazione Freddo (300 m³/h)",
          summary: "Consensi ID2 + ID3 attivi: il ventilatore accelera a 300 m³/h e le batterie ad acqua assorbono ~2650 W smaltendo l'intero calore di condensazione più 1130 W sensibili netti, mandando in stanza aria sia asciutta sia fresca (~19 °C)."
        },
        {
          label: "3 · Protezione Acqua > 24 °C (Solo Ventilatore)",
          summary: "Se la valvola TECH è chiusa o l'acqua in ingresso supera 24 °C, la sonda NTC gialla esclude il compressore frigorifero lasciando girare il solo ventilatore (segnalazione LED verde lampeggio rapido)."
        },
        {
          label: "4 · Sbrinamento Automatico (Defrost)",
          summary: "Con aria fresca o umidità severa può formarsi brina sull'evaporatore: la sonda NTC verde spegne a intervalli il compressore mantenendo acceso il ventilatore finché il ghiaccio fonde nella vaschetta."
        }
      ],
      parts: [
        {
          name: "Filtro aria d'ingresso e Batteria ad acqua di Pre-trattamento (2 ranghi)",
          desc: "L'aria ripresa dall'ambiente attraversa il filtro antipolvere estraibile e incontra la prima batteria in rame/alluminio alimentata con ~240 l/h d'acqua refrigerata a 15 °C, che abbassa la temperatura dell'aria avvicinandola al 100% di umidità relativa."
        },
        {
          name: "Evaporatore frigorifero (punto freddo) e Vaschetta condensa",
          desc: "Il refrigerante bolle a bassa temperatura facendo scendere le alette ben sotto il punto di rugiada dell'aria: il vapore acqueo si trasforma in gocce liquide che cadono nella bacinella inferiore senza mai mescolarsi all'acqua dei tubi condominiali."
        },
        {
          name: "Compressore ermetico alternativo, Condensatore e Laminazione",
          desc: "Circuito frigorifero sigillato interno (potenza elettrica max 500 W): il compressore monofase aspira il vapore dall'evaporatore e lo comprime nel condensatore a valle, dove il calore ceduto evita di immettere aria gelida quando serve la sola deumidificazione."
        },
        {
          name: "Batteria ad acqua di Post-trattamento e Ventilatore centrifugo (200/300 m³/h)",
          desc: "In modalità Integrazione (ID3) lo scambio con l'acqua refrigerata abbatte la temperatura finale dell'aria mentre il ventilatore a doppia velocità (87–89 Pa utili) spinge il flusso nel plenum e nei canali verso le bocchette."
        },
        {
          name: "Scarico condensa Ø14 mm con Sifone idraulico verso PP32",
          desc: "Il sifone (tipo RDZ SF-M a membrana siliconica o SF-P ad acqua verso tubazione PP32 dei bagni) lascia uscire l'acqua condensata impedendo che la depressione/pressione del ventilatore aspiri aria o odori dalla rete di scarico."
        }
      ],
      logic: [
        {
          title: "Perché al Piano 14 le due macchine hanno soglie diverse (48% vs 61% UR)",
          body: "Entrambi gli RNW del P14 leggono il gruppo «Notte», ma RNW 1 ha setpoint 48% UR / 27 °C (riaccensione >50% UR o >28 °C), mentre RNW 2 ha 61% UR / 29 °C (riaccensione >63% UR o >30 °C). Questa scalatura realizza un inserimento progressivo a due stadi senza bisogno di una logica master-slave dedicata: con 52% UR parte solo RNW 1 (P14·OUT1); RNW 2 interviene solo nei picchi gravosi."
        },
        {
          title: "Portata minima d'acqua (185–240 l/h) e indipendenza da VMC / Cappa",
          body: "Sotto 185 l/h d'acqua il condensatore/batterie non smaltiscono il calore del compressore facendo intervenire l'alta pressione (HP). I canali degli RNW lavorano in ricircolo interno agli ambienti (alcuni attraversano il solaio P13↔P14) e sono completamente separati dalle bocchette di estrazione VMC e dalla cappa cucina."
        }
      ],
      config: [
        ["P13 · RNW 1 (Gruppo Unico)", "Deum OUT3 (59% UR, diff. 2%) · Int OUT10 (27 °C, diff. 1 °C) · Valvola Cool OUT2 · Ritardo 60 s"],
        ["P14 · RNW 1 (Gruppo Notte · 1° stadio)", "Deum OUT1 (48% UR, diff. 2%) · Int OUT3 (27 °C, diff. 1 °C) · Valvola Cool 0 · Ritardo 60 s"],
        ["P14 · RNW 2 (Gruppo Notte · 2° stadio)", "Deum OUT8 (61% UR, diff. 2%) · Int OUT9 (29 °C, diff. 1 °C) · Valvola Cool 0 · Ritardo 60 s"]
      ]
    },

    scheda_rdz: {
      title: "Scheda Elettronica a Bordo Macchina RDZ 0701448 e Autotrasformatore",
      shortTitle: "9 · Scheda e Protezioni RDZ",
      subtitle: "Logica locale a microcontrollore, temporizzazioni compressore, sonde NTC acqua/evaporatore e cambio velocità ventilatore",
      whereInHome: "📍 Nella scatola elettrica grigia a fianco di ogni RNW 411 nel controsoffitto: scheda verde «RDZ 0701448» con trasformatore marrone 230/12V, relè Finder blu trasparente e autotrasformatore nero a 6 faston sottostante.",
      tags: ["RDZ", "RNW13", "RNW14-1", "RNW14-2", "PLC13", "PLC14", "QE-A"],
      manualUrl: "https://www.rdz.it/sites/default/files/catalogo/file/FAG0CA029AB.05_ManualeTecnico_RNW411_0.pdf",
      manualLabel: "Manuale RDZ RNW 411 — pp. 18–26 (Schemi e LED)",
      photos: [
        { src: "./media/rdz-schema-scheda.jpg", badge: "Manuale RDZ · Schema", title: "Schema scheda elettronica RDZ e autotrasformatore", desc: "Tavola 0701801.03 dal manuale RDZ RNW 411: layout completo di morsetti, relè compressore/ventilatore, sonde NTC e 6 prese autotrasformatore." },
        { src: "./media/rdz-morsetti-id.jpg", badge: "Manuale RDZ · Morsetti", title: "Collegamento alimentazione e consensi ID1 / ID2 / ID3", desc: "Illustrazione dal manuale RDZ dei morsetti a vite per alimentazione 230 V, consenso ventilazione, deumidificazione e integrazione." },
        { src: "./media/rdz-pannello-led.jpg", badge: "Manuale RDZ · Diagnostica", title: "Disposizione dei LED diagnostici a bordo scheda", desc: "Mappa ufficiale RDZ delle spie luminose (POWER, L.P., H.P., W.T., EVAP) e del pulsante di riarmo manuale S2." }
      ],
      modes: [
        {
          label: "1 · Sequenza Avvio Deumidifica (ID2)",
          summary: "Chiuso il contatto pulito dal PLC: 1) parte subito il ventilatore sul tap 5 (200 m³/h); 2) il LED verde L.G. lampeggia lento durante il timer protezione compressore; 3) verificata NTC acqua ≤23 °C e pressostato HP chiuso, scatta il relè Finder 16 A del compressore (L.G. fisso)."
        },
        {
          label: "2 · Inserimento Integrazione (ID2 + ID3 → Tap 2)",
          summary: "Quando il PLC chiude anche il secondo contatto (Raffresca/Integrazione), il relè Takamisawa commuta l'alimentazione del ventilatore dal faston 5 (filo rosso, 200 m³/h) al faston 2 (filo nero, 300 m³/h) dell'autotrasformatore."
        },
        {
          label: "3 · Blocco Sicurezze e Codici LED (L.P, L.G, L.O, L.R)",
          summary: "Con acqua >24 °C il compressore si ferma ma il ventilatore continua (L.G. lampeggio rapido); per alta pressione (cavo blu su ID4) o sonda evaporatore guasta interviene un allarme Tipo M a riarmo manuale (pulsante S2)."
        }
      ],
      parts: [
        {
          name: "Alimentazione 230 VAC da Q4, fusibile 500 mA e trasformatore TR (230/12V)",
          desc: "La potenza entra dai morsetti F-N-PE (linea Q4); il fusibile da 500 mA protegge il trasformatore incapsulato P.M.A. 2,1 VA (230 V / 12 V) che alimenta microcontrollore e bobine relè, accendendo fisso il LED Power (L.P.)."
        },
        {
          name: "Morsettiera verde consensi (ID1 · ID2 · ID3) e Pressostato HP (ID4)",
          desc: "Nello schema RDZ 0701801.03: ID1 = Sola ventilazione, ID2 = Consenso deumidificazione, ID3 = Consenso integrazione, ID4 = Pressostato di massima pressione (cavo blu NC). Nota: in un appunto video dell'installatore una freccia «Deum» punta verso ID1/ID2, perciò l'abbinamento fisico morsetto-cavo va sempre riscontrato sul coperchio macchina."
        },
        {
          name: "Sonde analogiche NTC: Acqua (giallo) ed Evaporatore (verde)",
          desc: "Collegate ai morsetti S1–S4 in alto a destra: la sonda gialla misura l'acqua in ingresso (consente l'avvio fino a 23 °C, segnala 17–24 °C con 2/3/4 flash, esclude il compressore >24 °C); la sonda verde gestisce sbrinamento e sovratemperatura evaporatore."
        },
        {
          name: "Relè Finder 40.61 (16 A compressore) + Relè Takamisawa + Autotrasformatore",
          desc: "Il relè blu trasparente Finder pilota il compressore monofase; i due relè neri commutano i avvolgimenti dell'autotrasformatore a 6 prese (abbinato al condensatore di marcia da 3,5 µF del ventilatore centrifugo) e l'eventuale uscita valvola acqua."
        },
        {
          name: "Quattro LED diagnostici (L.P, L.G, L.O, L.R), pulsante S2 e relè ALARM",
          desc: "Distinguono allarmi a riarmo Automatico (Tipo A: anomalia sonda acqua) da quelli a riarmo Manuale tramite tasto S2 (Tipo M: sonda evaporatore, pressostato HP, troppi stop per alta pressione o sbrinamento). Il relè bianco Hongfa offre un contatto ALARM NO-C-NC (riporto al PLC non dimostrato)."
        }
      ],
      logic: [
        {
          title: "Perché un'uscita PLC attiva NON significa compressore acceso",
          body: "Domo invia soltanto una richiesta («vorrei deumidificare»). La decisione finale spetta alla scheda RDZ 0701448: durante il ritardo iniziale, durante uno sbrinamento oppure se l'acqua nel cavedio è sopra 24 °C, l'icona sul display Domo è attiva e il ventilatore soffia aria, ma il compressore è legittimamente tenuto spento dalla protezione a bordo macchina."
        },
        {
          title: "Funzione invernale opzionale di sola ventilazione",
          body: "Il manuale RDZ prevede che con acqua calda tra 24 e 50 °C il compressore resti sempre interdetto e sia utilizzabile solo ID1 (ventilazione); nell'appartamento il campo «Start» su Domo vale 0 per tutte e tre le unità, quindi il riscaldamento è affidato ai soli pavimenti radianti."
        }
      ],
      config: [
        ["Revisione scheda fotografata", "RDZ 0701448 (V1.0.28) con TR 230V/12V 2,1 VA e relè Finder + Takamisawa + Hongfa"],
        ["Velocità standard autotrasformatore", "Tap 5 (filo rosso) = 200 m³/h @ 87 Pa (Deum) · Tap 2 (filo nero) = 300 m³/h @ 89 Pa (Integrazione)"],
        ["Verifica aperta sui morsetti", "Controllo per singola macchina dell'effettivo morsetto ID1 vs ID2 usato per Deumidifica"]
      ]
    },

    plc_evco: {
      title: "Controllori PLC EVCO c-pro 3 giga con Logica Ulteria Domo (P13 e P14)",
      shortTitle: "10 · PLC EVCO Domo (P13/P14)",
      subtitle: "Due unità DIN programmabili (P13: PLUS AO 43 I/O · P14: BASIC 28 I/O) collegate in rete CANbus e alimentate a 230 VAC",
      whereInHome: "📍 Dentro due scatole da incasso a parete (una al P13, una al P14): modulo bianco largo 10 unità DIN con fascia frontale nera «EVCO c-pro 3», 5 LED a sinistra, morsetti neri a vite sopra e connettore verde CAN/RS485 in basso a sinistra.",
      tags: ["PLC13", "PLC14", "BMS", "EPJ", "SND", "SAUTER", "TACO", "TECH", "COL13", "COL14"],
      manualUrl: "https://www.evco.it/assets/doc/104CP3GE203.pdf",
      manualLabel: "Datasheet EVCO c-pro 3 giga 43 I/O (PDF)",
      photos: [
        { src: "./media/evco-cpro3-prodotto.jpg", badge: "Manuale EVCO · Foto", title: "Controllore programmabile DIN EVCO c-pro 3 giga", desc: "Foto prodotto ritagliata dal manuale hardware EVCO: modulo da 10 unità DIN con fascia nera centrale, 5 LED di stato a sinistra e morsetti estraibili." },
        { src: "./media/evco-cpro3-descrizione.jpg", badge: "Manuale EVCO · Porte", title: "Mappa identificativa di porte, connettori e LED", desc: "Disegno dal manuale hardware EVCO c-pro 3 giga (cod. 144CP3GI304) che numera ogni porta seriale, CANbus, USB, alimentazione e banchi I/O." },
        { src: "./media/evco-cpro3-connessioni.jpg", badge: "Manuale EVCO · Morsetti", title: "Schema morsettiere I/O e alimentazione 230 VAC", desc: "Schema di cablaggio dal manuale EVCO con la disposizione esatta delle uscite digitali relè (NO1..NO14), degli ingressi NTC e delle linee RS-485/CAN." }
      ],
      modes: [
        {
          label: "1 · Mappa Uscite Piano 13 (PLUS AO · 43 punti)",
          summary: "Doppia fila superiore NO1..NO14: cablate esattamente OUT1 (Pompa, 60 s), OUT2 (Valvola Cool), OUT3 (RNW1 Deum), OUT8 (Sala, 4 testine), OUT9 (Bagno1, 1 testina), OUT10 (RNW1 Int), OUT11 (Camera1, 2 testine) + porta A1/B1 Slave 62."
        },
        {
          label: "2 · Mappa Uscite Piano 14 (BASIC · 28 punti)",
          summary: "Fila singola superiore NO1..NO9: cablate esattamente OUT1 (RNW1 Deum 48%), OUT3 (RNW1 Int 27°C), OUT4 (Studio), OUT5 (Bagno2), OUT6 (Camera3), OUT8 (RNW2 Deum 61%), OUT9 (RNW2 Int 29°C); porta A1/B1 libera, CAN e A2/B2 attive."
        },
        {
          label: "3 · Algoritmi Firmware Domo (Inverno vs Estate)",
          summary: "Combina fasce orarie dei gruppi (Giorno/Notte/Ferie), isteresi 1 °C sulle stanze, curva climatica invernale 42→30 °C, taglio estivo bagni, limite anticondensa da rugiada e doppio consenso indipendente (UR + Temp) verso i 3 RNW."
        }
      ],
      parts: [
        {
          name: "Alimentazione 115–230 VAC (POWER SUPPLY V~ V~) e CPU con RTC",
          desc: "Entrambi i controllori ricevono direttamente 230 VAC dal fusibile F3.3 (ramo Q3), senza passare dal trasformatore 24 V. I LED a sinistra indicano alimentazione (ON), programma in esecuzione (RUN), anomalie (⚠) e traffico CAN."
        },
        {
          name: "Connettore verde 9 poli (CAN+ CAN- | A1/+ B1/- | A2/+ B2/- | IB GND +12V)",
          desc: "È il cuore informatico verificato nelle foto: 1) CAN+/CAN- unisce in rete PLC13, PLC14 e il pannello EPJgraph (con micro-switch terminazione CANLT); 2) A1/B1 è la porta Modbus Slave cablata SOLO su PLC13 (indirizzo 62, 9600 8N2 verso il centralizzato); 3) A2/B2 è la porta Modbus Master cablata su ENTRAMBI per interrogare a 19200 8N1 le sonde 503 del rispettivo piano."
        },
        {
          name: "Ingressi Analogici NTC (AI1..AI16) e Uscite Modulanti (AO 0–10V / PWM)",
          desc: "Gli ingressi AI leggono la resistenza variabile con la temperatura delle sonde NTC (come la sonda di mandata pannelli sotto il circolatore Taco); le uscite AO/relè eseguono la regolazione PI (Bp=50, Ti=300 s) della valvola miscelatrice."
        },
        {
          name: "Relè elettromeccanici superiori (14 uscite su P13 · 9 uscite su P14)",
          desc: "Contatti puliti NA/NC isolati fino a 250 VAC: la numerazione è sempre LOCALE al singolo PLC! Per questo «OUT8» su P13 apre le 4 testine della Sala, mentre «OUT8» su P14 avvia la deumidificazione del secondo RNW."
        },
        {
          name: "Motore software Ulteria Domo (Gruppi, Calendari e Sicurezze)",
          desc: "Gestisce fino a 4 fasce orarie per i gruppi Giorno/Notte, 3 periodi Ferie prioritari, diagnostica errori Modbus/NTC con auto-reset al rientro e calcolo continuo della temperatura media anticondensa."
        }
      ],
      logic: [
        {
          title: "Corrispondenza 100% tra viti cablate in foto e configurazione display",
          body: "Osservando le morsettiere reali: su P13 hanno fili esattamente i morsetti 1, 2, 3, 8, 9, 10 e 11 (4–7 e 12–14 sono vuoti); su P14 hanno fili esattamente 1, 3, 4, 5, 6, 8 e 9 (il 2 è vuoto e il 7 fa solo ponte comune). Nessuna uscita «fantasma» e nessuna discrepanza tra software e rame."
        },
        {
          title: "Distinzione tra i due bus RS-485 su P13 (Slave 62 vs Master sonde)",
          body: "La schermata «ModBus Slave: Indirizzo 62, 9600 baud, 8N2» riguarda la porta A1/+/B1/- verso il supervisore condominiale (che invia T_esterna = 5,6 °C e stagione Inverno/Estate). Le sonde ambiente NewtOhm viaggiano invece sulla seconda porta separata A2/+/B2/- a 19200 baud, 8N1."
        }
      ],
      config: [
        ["PLC Piano 13 («DOMO 43»)", "EVCO c-pro 3 giga PLUS AO (EPG9BXP, 43 I/O) · Uscite: 1,2,3,8,9,10,11 · Slave 62 su A1/B1"],
        ["PLC Piano 14 («21 PTI + Modbus»)", "EVCO c-pro 3 giga BASIC (EPG9B, 28 I/O) · Uscite: 1,3,4,5,6,8,9 · A1/B1 non cablata"],
        ["Rete inter-piano", "Doppino CAN+ / CAN- attivo su entrambi i PLC e sul pannello grafico EPJgraph"]
      ]
    },

    pannello_epj_sonde: {
      title: "Pannello Grafico EVCO EPJgraph (CAN) e Sonde 503 NewtOhm SND-mTH",
      shortTitle: "11 · Pannello EPJ e Sonde 503",
      subtitle: "Acquisizione di temperatura, umidità relativa e punto di rugiada nelle 6 zone e interfaccia unica per entrambi i piani",
      whereInHome: "📍 In Sala a parete trovi l'unico schermo grafico blu retroilluminato (EPJgraph); nelle altre 5 stanze (Camera1, Bagno1, Studio, Bagno2, Camera3) trovi un modulo nero con feritoie dentro la placca BTicino Living Now.",
      tags: ["EPJ", "SND", "PLC13", "PLC14", "Z13", "Z14"],
      manualUrl: "https://www.newtohm.it/smart-sensor-temperatura-e-umidita-modbus-snd-mth/",
      manualLabel: "Scheda tecnica sonda NewtOhm SND-mTH",
      photos: [
        { src: "./media/evco-epjgraph-prodotto.jpg", badge: "Manuale EVCO · Display", title: "Terminale grafico a parete EVCO EPJgraph", desc: "Foto prodotto ritagliata dal manuale EVCO: pannello con display LCD grafico retroilluminato blu e 6 tasti capacitivi inferiori." },
        { src: "./media/newtohm-snd-mth-prodotto.jpg", badge: "Scheda NewtOhm · 503", title: "Sonda da incasso 503 NewtOhm SMART SND-mTH", desc: "Immagine ufficiale NewtOhm dei moduli ciechi con feritoie di aerazione per l'inserimento nelle placche 503 delle serie civili." },
        { src: "./media/domo-schermata-manuale.jpg", badge: "Manuale Ulteria Domo", title: "Grafica della schermata principale Domo", desc: "Illustrazione dal manuale utente Ulteria Domo per riconoscere le icone di stagione, temperatura mandata, umidità media e soglia anticondensa." }
      ],
      modes: [
        {
          label: "1 · Pannello EPJgraph su CANbus (Cambio Piano)",
          summary: "Il display grafico in Sala (nodo CAN 99) si collega via CAN+/CAN- a entrambi i PLC: selezionando il nodo mostra l'interfaccia completa del Piano 13 («Primo Inferiore») o del Piano 14, mentre invia sempre T e UR della Sala."
        },
        {
          label: "2 · Sonda 503 NewtOhm: Trama Modbus RTU (19200 8N1)",
          summary: "Alimentata a 24 V SELV (P+/P-), ogni sonda risponde all'indirizzo fissato dai 4 DIP-switch posteriori inviando sui fili A/B temperatura al decimo (reg. 1007), umidità (reg. 1008) e punto di rugiada (reg. 1023)."
        },
        {
          label: "3 · Calcolo Psicrometrico del Punto di Rugiada",
          summary: "Dalla temperatura e dall'umidità relativa il microprocessore ricava la temperatura alla quale il vapore inizierebbe a condensare (es. 22,4 °C col 46,8% UR → rugiada ~10,5 °C, soglia sicurezza Domo 11,7 °C)."
        }
      ],
      parts: [
        {
          name: "Display LCD grafico blu 128×64 e 4 menu laterali (EPJgraph)",
          desc: "Mostra in alto T esterna centralizzata (5,6 °C), data/ora e icona stagione (❄/☀); al centro 4 riquadri (T Mandata Pannelli, T Media Ambiente, Umidità Media, T Media Anticondensa); a destra Orologi, Stato Zone, Setup e Info."
        },
        {
          name: "Sensore T/UR integrato nel pannello Sala (AI3 + AI5 su CAN)",
          desc: "Evita una sonda separata in soggiorno: i trasduttori interni misurano temperatura e umidità della Sala e le pubblicano direttamente sulla rete CANbus per comandare P13·OUT8 (4 anelli S,S,S,S)."
        },
        {
          name: "Elemento sensibile CMOS digitale nella sonda 503 NewtOhm SND-mTH",
          desc: "Incassato su falso polo BTicino Living Now (67×45×31 mm, IP20): misura 0..50 °C (±0,3 °C) e 10..95% UR (±3% UR) con consumo inferiore a 20 mA a 24 Vca/cc."
        },
        {
          name: "Morsettiera estraibile (P- P+ B A) e 4 DIP-switch d'indirizzo",
          desc: "Sul retro della sonda 4 poli separano l'alimentazione 24 V (P-, P+) dalla linea seriale RS-485 (B, A); i 4 microinterruttori codificano l'indirizzo binario 1..14 (combinazione 1111 vietata)."
        },
        {
          name: "Mappa Registri Holding Modbus (1000–1047)",
          desc: "Il PLC legge con funzione 03 i registri 1007 (Temp ×10, es. 231 = 23,1 °C), 1008 (UR ×10), 1023 (Punto di rugiada calcolato), mentre 1006/1009 permettono tarature di offset e 1011/1012 definiscono le isteresi."
        }
      ],
      logic: [
        {
          title: "Come nasce la «T Media Anticondensa» mostrata sul display",
          body: "Più l'aria è calda e carica di umidità, più alta è la temperatura di rugiada (con la formula di Magnus: a 26 °C e 65% UR la rugiada sale a ~18,9 °C; se gli RNW 411 asciugano al 48% UR scende a ~14,1 °C!). Domo sorveglia la rugiada delle zone attive per impedire che la valvola SAUTER mandi nei pavimenti acqua più fredda di tale soglia."
        },
        {
          title: "Indirizzi logici delle 5 sonde Modbus sui due rami indipendenti",
          body: "Poiché P13 e P14 hanno ciascuno la propria porta Master A2/B2, gli indirizzi ripartono da 1 su ciascun piano: al P13 Modbus 1 = Camera1 e Modbus 2 = Bagno1; al P14 Modbus 1 = Studio, Modbus 2 = Bagno2 e Modbus 3 = Camera3."
        }
      ],
      config: [
        ["Zona 1 P13 (Sala)", "Sensore integrato display EPJgraph su CANbus · Gruppo Giorno · Uscita P13·OUT8"],
        ["Sonde P13 su RS-485 A2/B2 (19200 8N1)", "Indirizzo 1: Camera1 (Notte, OUT11) · Indirizzo 2: Bagno1 (Giorno, OUT9)"],
        ["Sonde P14 su RS-485 A2/B2 (19200 8N1)", "Ind. 1: Studio (Notte, OUT4) · Ind. 2: Bagno2 (Notte, OUT5) · Ind. 3: Camera3 (Notte, OUT6)"]
      ]
    },

    quadro_qea: {
      title: "Quadro Elettrico Appartamento QE-A (Q3 · Trasformatore TR3 · Q4)",
      shortTitle: "12 · Quadro Elettrico QE-A",
      subtitle: "Protezioni magnetotermiche differenziali, generazione SELV 24 V e separazione tra potenza 230 V e segnali di consenso",
      whereInHome: "📍 Nel quadro elettrico generale dell'alloggio: interruttori BTicino con tasto prova «T» etichettati Q3 (Termoregolazione) e Q4 (Deumidificatore), portafusibili F3.1–F3.3 e trasformatore TR3.",
      tags: ["QE-A", "TR3", "PLC13", "PLC14", "RDZ", "SND"],
      manualUrl: "https://catalogo.bticino.it/",
      manualLabel: "Catalogo protezioni modulari BTicino Btdin",
      photos: [
        { src: "./media/bticino-ga8813a10.jpg", badge: "Scheda BTicino · Q3 / Q4", title: "Magnetotermico differenziale BTicino Btdin GA8813A10", desc: "Foto e quote dalla scheda prodotto BTicino: interruttore Salvavita a 2 moduli DIN (1P+N, 10 A, 30 mA Tipo A) con leva grigia e tasto prova «T»." },
        { src: "./media/bticino-f321n.jpg", badge: "Scheda BTicino · F3.1–F3.3", title: "Sezionatore portafusibili BTicino Btdin F321N (10×38)", desc: "Ritaglio dalla scheda tecnica BTicino dei portafusibili modulari cilindrici che ospitano le cartucce 4A gG (TR3) e 2A gG (DOMO 43)." },
        { src: "./media/bticino-trasf-044223.jpg", badge: "Scheda BTicino · TR3", title: "Trasformatore di sicurezza DIN 100 VA (230→12/24 V)", desc: "Foto dalla scheda prodotto BTicino/Legrand 044223: trasformatore su guida DIN che genera i 24 V SELV isolati per le sonde ambiente." }
      ],
      modes: [
        {
          label: "1 · Linea Q3: Regolazione 230 V + Rete 24 V SELV",
          summary: "Q3 (10 A, 30 mA Tipo A) alimenta due sottorami protetti da fusibili: F3.3 (2A gG) porta 230 V ai PLC EVCO e agli attuatori 230 V; F3.1 (4A gG) alimenta il trasformatore TR3 (100 VA) che tramite F3.2 genera i 24 V sicuri per le sonde 503."
        },
        {
          label: "2 · Linea Q4: Potenza 230 V Deumidificatori vs Consensi PLC",
          summary: "Q4 (10 A, 30 mA Tipo A, cavi 2,5 mm²) fornisce la potenza 230 V a compressori e ventilatori degli RNW 411, completamente distinta dai fili di consenso a contatto pulito che arrivano dai relè dei due PLC."
        }
      ],
      parts: [
        {
          name: "Interruttori Magnetotermici Differenziali Q3 e Q4 (BTicino GA8813A10)",
          desc: "Moduli 1P+N Curva C da 10 A (potere di interruzione 4,5 kA) con protezione differenziale 30 mA in Classe A, idonea a rilevare anche correnti di guasto pulsanti unidirezionali tipiche di inverter (Taco ES2) ed elettroniche."
        },
        {
          name: "Portafusibili di sezionamento F3.1 (4A), F3.2 e F3.3 (2A) — BTicino F321N",
          desc: "Cartucce cilindriche 10×38 curva gG che proteggono selettivamente il primario del trasformatore (F3.1), il secondario a bassissima tensione (F3.2) e l'alimentazione diretta 230 V del sistema Domo (F3.3)."
        },
        {
          name: "Trasformatore di sicurezza TR3 (100 VA · 230 V / 12–24 V)",
          desc: "Garantisce l'isolamento galvanico SELV tra la rete elettrica a 230 V e i circuiti a 24 V che entrano nelle scatole portafrutto 503 delle camere e dei bagni."
        },
        {
          name: "Regola fondamentale di sicurezza per la manutenzione",
          desc: "Su ogni deumidificatore e nei quadri coesistono tensioni provenienti da interruttori diversi: aprire solo Q4 lascia in tensione i circuiti di comando provenienti da Q3 (e viceversa). Prima di qualunque accesso a morsetti occorre sezionare sia Q3 sia Q4."
        }
      ],
      logic: [
        {
          title: "Perché la presenza di TR3 (24 V) non significa che le testine siano a 24 V",
          body: "Sia la testina nel cavedio sia le testine fotografate sui collettori RBM riportano esplicitamente la marcatura «230 V, 2,5 W». I relè meccanici dei PLC EVCO hanno contatti liberi da potenziale (fino a 250 VAC): possono quindi commutare una fase a 230 V per le testine mentre le sonde ambiente usano i 24 V di TR3."
        },
        {
          title: "Derivazioni a valle di Q4 verso le tre unità",
          body: "Lo schema unifilare del quadro certifica l'unica partenza protetta Q4 («Deumidificatore», linea 2,5 mm² LSZH), senza dettagliare la scatola di ripartizione verso l'unità del P13 e le due del P14."
        }
      ],
      config: [
        ["Partenza Q3 (Termoregolazione)", "BTicino GA8813A10 · 10 A Curva C · Idn 0,03 A Tipo A · Icn 4,5 kA (Verificato da DICO)"],
        ["Rami fusibilati sotto Q3", "F3.1 (4A gG) → TR3 100 VA 230/24V → F3.2 (24V) · F3.3 (2A gG) → DOMO 43 (230V)"],
        ["Partenza Q4 (Deumidificatori)", "BTicino GA8813A10 · 10 A Curva C · Idn 0,03 A Tipo A · Linea H07Z1-K 2,5 mm²"]
      ]
    }
  },
  guide: {
    intro: "Questa guida interattiva ricostruisce il funzionamento fisico, idraulico, aeraulico, elettrico e informatico dell'impianto di climatizzazione su due livelli (Piano 13 inferiore e Piano 14 superiore), incrociando rilievi sul campo, morsettiere reali, schermate dei due PLC, tavole meccaniche/elettriche e manuali costruttori.",
    levels: [
      ["Verificato su impianto e morsetti", "Ingresso idraulico comune; 4 attacchi inferiori cavedio; contatore ELF 2 sul ritorno; 7 anelli P13 (4×Sala OUT8, 1×Bagno1 OUT9, 2×Camera1 OUT11); 5 anelli P14 (OUT4, OUT5, OUT6); esclusione estiva dei 2 bagni; soglie e uscite dei 3 RNW 411; cablaggio CANbus tra EPJgraph, PLC13 e PLC14; porta Slave 62 (A1/B1) sul solo PLC13 e porte Master 19200 (A2/B2) su entrambi."],
      ["Documentato dai manuali costruttori", "Ciclo interno a 4 fluidi e soglie acqua ≤23 / >24 °C dell'RDZ RNW 411; autotrasformatore 200/300 m³/h; funzionamento a cera PTC delle testine RBM 306.00.02 e SAUTER AXT; misura induttiva + Pt500 dell'Apator ELF 2; registri 1000–1047 delle sonde NewtOhm SND-mTH."],
      ["Verifiche puntuali ancora aperte", "1) Etichette dietro le 5 testine RBM del P14 per associare ogni singolo anello a Studio/Bagno2/Camera3; 2) Modalità con cui una chiamata esclusiva del P14 abilita pompa comune e Valvola Cool (via CANbus verso P13·OUT1/OUT2 o relè in cassetta); 3) Riscontro morsetto ID1 vs ID2 su ciascuna scheda RDZ; 4) Associazione singola botola RNW → bocchette stanza."]
    ]
  },
  simulatorPresets: [
    { id: "winter_cold", label: "❄ Inverno tipico (Sala chiede calore)", season: "winter", tExt: 5.6, tWaterIn: 43, p13Temp: 20.3, p13Rh: 46, p14Temp: 21.8, p14Rh: 42 },
    { id: "summer_iso", label: "☀ Estate umida (Deumidifica isotermica)", season: "summer", tExt: 29.0, tWaterIn: 14.5, p13Temp: 24.8, p13Rh: 63, p14Temp: 24.2, p14Rh: 54 },
    { id: "summer_p14_only", label: "🔍 Caso studio: umido solo al Piano 14 (52% UR)", season: "summer", tExt: 27.0, tWaterIn: 15.0, p13Temp: 23.0, p13Rh: 50, p14Temp: 23.4, p14Rh: 52 },
    { id: "summer_peak", label: "☀+ Picco afoso estivo (2° stadio + Integrazione)", season: "summer", tExt: 34.0, tWaterIn: 14.0, p13Temp: 28.4, p13Rh: 65, p14Temp: 30.2, p14Rh: 66 },
    { id: "water_warm_fault", label: "⚠ Estate con acqua cavedio > 24 °C (Blocco RDZ)", season: "summer", tExt: 30.0, tWaterIn: 25.5, p13Temp: 26.0, p13Rh: 64, p14Temp: 25.5, p14Rh: 56 }
  ]
};
