import { SITE_CONTENT } from './site-content.mjs';

// Typical single-floor apartment: one collector, one PLC and two RNW 411 units.
// New strings are registered with their translations; unchanged strings reuse the attico ones.
export const SINGLE_TRANSLATIONS = new Map();
const L = (it, en, zh) => {
  SINGLE_TRANSLATIONS.set(it, [en, zh]);
  return it;
};

const base = structuredClone(SITE_CONTENT);
const fit = (label, w, h) => [{ id: 'fit', label, box: [0, 0, w, h] }];
const back = '◀ Torna a Insieme a Blocchi';
const backFloor = L('◀ Torna alla Pianta dell\'Appartamento', '◀ Back to the apartment plan', '◀ 返回户型平面');
const roomBadge = L('LIVELLO 2 · VISTA REALE LOCALE · APPARTAMENTO', 'LEVEL 2 · ROOM VIEW · APARTMENT', '第 2 层级 · 房间实景 · 公寓');

const ui = {
  ...base.ui,
  brand: L('Impianto Appartamento tipo', 'Typical apartment HVAC', '典型公寓暖通系统'),
  stepTabs: [
    '🏠 1 · Insieme a Blocchi',
    '🔧 2 · Cavedio Tecnico',
    L('🏢 3 · Appartamento', '🏢 3 · Apartment', '🏢 3 · 公寓'),
    L('🧠 4 · Controllo', '🧠 4 · Control', '🧠 4 · 控制')
  ],
  stepTabsCompact: [
    '🏠 Insieme',
    '🔧 Cavedio',
    L('🏢 Appartamento', '🏢 Apartment', '🏢 公寓'),
    '🧠 Controllo'
  ],
  rotateBody: L(
    "Esplora l'impianto con drill-down progressivo: dalla vista d'insieme a blocchi al cavedio tecnico, all'appartamento, al sistema di controllo fino allo spaccato interno di ogni componente.",
    'Explore the system step by step: from the block overview to the service shaft, the apartment and the control system, down to the internal cutaway of each component.',
    '逐级深入了解系统：从模块总览到设备管井、公寓和控制系统，直至每个部件的内部剖视。'
  ),
  floorSubbars: {
    2: [
      { id: 'piano', label: L('🗺 Flussi Appartamento', '🗺 Apartment flows', '🗺 公寓流向') },
      { id: 'loc_sala', label: '🛋 Sala e Cucina' },
      { id: 'loc_camera', label: L('🛏 Camera', '🛏 Bedroom', '🛏 卧室') },
      { id: 'loc_bagno', label: L('🚿 Bagno', '🚿 Bathroom', '🚿 卫生间') },
      { id: 'loc_apparati', label: L('⚙ Apparati (RBM 7v + PLC + 2×RNW)', '⚙ Equipment (RBM 7-way + PLC + 2×RNW)', '⚙ 设备（RBM 7 路 + PLC + 2×RNW）') }
    ]
  },
  cameras: {
    insieme: fit('Adatta vista', 1520, 860),
    cavedio: fit('Adatta vista', 1520, 880),
    piano: fit('Adatta pianta', 1620, 900),
    controllo: fit('Adatta schema', 1660, 900),
    loc_sala: fit('Adatta locale', 1560, 880),
    loc_camera: fit('Adatta locale', 1560, 880),
    loc_bagno: fit('Adatta locale', 1560, 880),
    loc_apparati: fit('Adatta locale', 1560, 880)
  }
};

const insieme = {
  id: 'insieme',
  navTab: 0,
  parentStep: null,
  level: 0,
  levelBadge: "LIVELLO 0 · VISTA D'INSIEME A BLOCCHI",
  shortName: 'Insieme a Blocchi',
  title: L(
    "Architettura generale dell'impianto: dal condominio all'appartamento e al sistema di controllo",
    'System architecture: from the building network to the apartment and its control system',
    '系统架构：从楼栋管网到公寓及其控制系统'
  ),
  summaries: {
    winter: L(
      "L'ingresso condominiale nel cavedio (modulo d'utenza) serve l'appartamento. Il Taco invia acqua miscelata ai 7 circuiti a pavimento secondo la curva climatica; la linea verso i 2 deumidificatori resta chiusa.",
      'The building supply in the service shaft (apartment module) feeds the apartment. The Taco pump sends mixed water to the 7 underfloor loops along the weather-compensation curve; the line to the 2 dehumidifiers stays closed.',
      '管井中的楼栋供水（户用模块）为公寓供热。Taco 泵按气候补偿曲线将混合水送往 7 个地暖回路；通往 2 台除湿机的管路保持关闭。'
    ),
    summer: L(
      "In estate il cavedio fornisce acqua temperata ai pavimenti (riferimento nominale 19 °C, con controllo della rugiada) e acqua fredda primaria ai 2 deumidificatori per asciugare l'aria.",
      'In summer the shaft supplies tempered water to the floors (nominal 19 °C, with dew-point control) and cold primary water to the 2 dehumidifiers to dry the air.',
      '夏季管井向地板提供调温水（名义 19 °C，并进行露点控制），并向 2 台除湿机提供一次侧冷水以除湿。'
    ),
    peak: L(
      'Nel picco estivo (>27 °C e alta umidità) lavorano insieme i pavimenti radianti (19 °C) ed entrambi i deumidificatori, zona giorno e zona notte, alla portata massima di 300 m³/h in integrazione frigorifera.',
      'At the summer peak (>27 °C and high humidity) the radiant floors (19 °C) work together with both dehumidifiers, day zone and night zone, at the maximum 300 m³/h with cooling boost.',
      '夏季高峰（>27 °C 且湿度高）时，地暖（19 °C）与日间区、夜间区两台除湿机协同运行，以 300 m³/h 最大风量进行制冷补充。'
    )
  },
  howItWorks: [
    [
      L('1 · Un unico punto di consegna', '1 · One delivery point', '1 · 唯一的交付点'),
      L(
        "Tutto il fluido termico entra ed esce dal modulo d'utenza nel cavedio esterno ed è contabilizzato dal contatore Apator ELF 2.",
        'All heating and cooling water enters and leaves through the apartment module in the external shaft and is metered by the Apator ELF 2 meter.',
        '所有冷热水均经外部管井中的户用模块进出，并由 Apator ELF 2 热量表计量。'
      )
    ],
    [
      '2 · Due temperature diverse generate nel cavedio',
      "I deumidificatori ricevono acqua direttamente dalla rete. Per i pavimenti la primaria viene dosata e incontra parte del ritorno nel raccordo prima del Taco. Ciascun ramo ha una mandata e un ritorno: in tutto quattro tubi verso casa."
    ],
    [
      L('3 · Calore sensibile e umidità separati', '3 · Sensible heat and humidity handled separately', '3 · 显热与湿度分开处理'),
      L(
        "Il collettore RBM a 7 vie alimenta le serpentine a pavimento (bagno spento in estate). Nel controsoffitto due unità RDZ RNW 411 trattano l'aria: RNW 1 per la zona giorno, RNW 2 per la zona notte.",
        'The 7-way RBM manifold feeds the underfloor loops (bathroom off in summer). Two RDZ RNW 411 units in the false ceiling treat the air: RNW 1 for the day zone, RNW 2 for the night zone.',
        '7 路 RBM 分水器为地暖盘管供水（夏季卫生间关闭）。吊顶内两台 RDZ RNW 411 处理空气：RNW 1 负责日间区，RNW 2 负责夜间区。'
      )
    ],
    [
      L('4 · Un PLC e un display', '4 · One PLC and one display', '4 · 一台 PLC 与一个显示屏'),
      L(
        'Il controllore EVCO c-pro 3 legge 2 sonde da incasso 503 e il display EPJgraph in Sala via CANbus, e comanda testine, pompa, valvola Cool e schede RDZ.',
        'The EVCO c-pro 3 controller reads 2 flush-mounted 503 sensors and the EPJgraph display in the living room over CANbus, and drives the actuators, pump, Cool valve and RDZ boards.',
        'EVCO c-pro 3 控制器读取 2 个 503 嵌入式传感器，并通过 CAN 总线读取客厅的 EPJgraph 显示屏，驱动执行器、水泵、Cool 阀和 RDZ 控制板。'
      )
    ]
  ],
  drillTitle: '🔍 Clicca un blocco sulla mappa o qui sotto per scendere nel dettaglio (Livello 1):',
  drillTargets: [
    {
      kind: 'step', target: 'cavedio',
      label: L("🔧 1 · Apri Cavedio Tecnico (Modulo d'utenza)", '🔧 1 · Open service shaft (apartment module)', '🔧 1 · 打开设备管井（户用模块）'),
      sub: 'Segui i quattro tubi fino al raccordo di miscela'
    },
    {
      kind: 'step', target: 'piano',
      label: L("🏢 2 · Apri l'Appartamento", '🏢 2 · Open the apartment', '🏢 2 · 打开公寓'),
      sub: L('Collettore 7 vie (Sala, Bagno, Camera) + 2 RNW', '7-way manifold (Living, Bathroom, Bedroom) + 2 RNW', '7 路分水器（客厅、卫生间、卧室）+ 2 台 RNW')
    },
    {
      kind: 'step', target: 'controllo',
      label: L('🧠 3 · Apri Sistema di Controllo', '🧠 3 · Open control system', '🧠 3 · 打开控制系统'),
      sub: L('Quadro QE-A, reti CAN/Modbus e uscite del PLC', 'QE-A panel, CAN/Modbus networks and PLC outputs', 'QE-A 配电箱、CAN/Modbus 网络与 PLC 输出')
    }
  ],
  tags: ['MOD', 'SAUTER', 'TACO', 'TECH', 'ELF2', 'COL', 'RNW1', 'RNW2', 'EPJ', 'PLC', 'QE-A']
};

const cavedioBase = base.steps.find(s => s.id === 'cavedio');
const cavedio = {
  ...cavedioBase,
  levelBadge: L("LIVELLO 1 · CAVEDIO TECNICO (MODULO D'UTENZA)", 'LEVEL 1 · SERVICE SHAFT (APARTMENT MODULE)', '第 1 层级 · 设备管井（户用模块）'),
  drillTargets: cavedioBase.drillTargets.map(d => d.target !== 'valvola_tech' ? d : {
    ...d,
    sub: L('Intercettazione acqua 14 °C verso i 2 RNW', 'Shut-off of 14 °C water to the 2 RNW units', '切断通往 2 台 RNW 的 14 °C 水')
  }).map(d => d.target !== 'modulo_utenza' ? d : {
    ...d,
    label: L("⚙ Confronto Schema Tipo vs Modulo d'utenza", '⚙ Typical scheme vs apartment module', '⚙ 典型方案与户用模块对比')
  }),
  tags: ['MOD', 'SAUTER', 'TACO', 'TECH', 'ELF2', 'PLC']
};

const piano = {
  id: 'piano',
  navTab: 2,
  parentStep: 'insieme',
  parentLabel: back,
  level: 1,
  levelBadge: L('LIVELLO 1 · FLUSSI CONCETTUALI APPARTAMENTO', 'LEVEL 1 · APARTMENT CONCEPT FLOWS', '第 1 层级 · 公寓概念流向'),
  shortName: L('Appartamento', 'Apartment', '公寓'),
  title: L(
    "Appartamento su un piano: apparati tecnici a lato e circuiti chiusi d'acqua e d'aria verso le 3 stanze",
    'Single-floor apartment: equipment at the sides, closed water and air circuits to the 3 rooms',
    '单层公寓：设备位于两侧，水路与风路闭合回路通往 3 个房间'
  ),
  summaries: {
    winter: L(
      'A sinistra il Collettore RBM 7 vie riceve acqua a 38,6 °C dal cavedio e alimenta i circuiti a pavimento di Sala/Cucina (4 vie su OUT 8), Camera (2 vie su OUT 11) e Bagno (1 via su OUT 9). A destra i due deumidificatori sono spenti.',
      'On the left the 7-way RBM manifold receives 38.6 °C water from the shaft and feeds the underfloor loops of Living/Kitchen (4 loops on OUT 8), Bedroom (2 loops on OUT 11) and Bathroom (1 loop on OUT 9). On the right both dehumidifiers are off.',
      '左侧 7 路 RBM 分水器从管井接收 38.6 °C 热水，为客厅/厨房（OUT 8，4 路）、卧室（OUT 11，2 路）和卫生间（OUT 9，1 路）地暖供水。右侧两台除湿机关闭。'
    ),
    summer: L(
      "L'acqua a 19,0 °C rinfresca Sala/Cucina e Camera mentre il Bagno resta chiuso (OUT 9 OFF). RNW 1 asciuga l'aria della zona giorno e RNW 2 quella della zona notte con acqua fredda a ~14 °C; ogni macchina scarica la condensa tramite sifone PP32 nella rete di scarico.",
      'Water at 19.0 °C cools Living/Kitchen and Bedroom while the Bathroom stays closed (OUT 9 OFF). RNW 1 dries the day-zone air and RNW 2 the night-zone air with ~14 °C cold water; each unit drains condensate through a PP32 trap into the drain network.',
      '19.0 °C 的水为客厅/厨房和卧室降温，卫生间保持关闭（OUT 9 OFF）。RNW 1 使用约 14 °C 冷水为日间区除湿，RNW 2 为夜间区除湿；每台机组的冷凝水经 PP32 存水弯排入排水管网。'
    ),
    peak: L(
      "Oltre i 27 °C le schede RDZ attivano l'integrazione frigorifera (OUT 10 per RNW 1, OUT 5 per RNW 2): le unità salgono a 300 m³/h e immettono aria fresca (~16–19 °C) in Sala e Camera, in sinergia col pavimento radiante.",
      'Above 27 °C the RDZ boards enable the cooling boost (OUT 10 for RNW 1, OUT 5 for RNW 2): the units rise to 300 m³/h and supply cool air (~16–19 °C) to Living room and Bedroom, alongside the radiant floor.',
      '超过 27 °C 时 RDZ 控制板启用制冷补充（RNW 1 为 OUT 10，RNW 2 为 OUT 5）：机组升至 300 m³/h，向客厅和卧室送入约 16–19 °C 的凉风，与地暖协同工作。'
    )
  },
  howItWorks: [
    [
      '1 · Circuiti radianti e deumidificazione',
      L(
        "A sinistra il gruppo Acqua Radiante e Regolazione (Collettore RBM 7 vie, PLC 43 I/O, Quadro QE-A e sonde); a destra il gruppo Aria e Deumidificazione (2 RNW 411 con scheda RDZ); al centro le 3 stanze attraversate dai flussi chiusi.",
        'On the left the radiant water and control group (7-way RBM manifold, 43 I/O PLC, QE-A panel and sensors); on the right the air and dehumidification group (2 RNW 411 with RDZ board); in the middle the 3 rooms crossed by the closed flows.',
        '左侧为辐射水路与控制组（7 路 RBM 分水器、43 I/O PLC、QE-A 配电箱和传感器）；右侧为空气与除湿组（2 台带 RDZ 控制板的 RNW 411）；中间是闭合流路经过的 3 个房间。'
      )
    ],
    [
      L('2 · Due deumidificatori, due zone', '2 · Two dehumidifiers, two zones', '2 · 两台除湿机，两个分区'),
      L(
        "RNW 1 serve la zona giorno (Sala e Cucina) con bocchette M220 + M170; RNW 2 serve la zona notte con la bocchetta M160 della Camera. Entrambe partono oltre il 59% UR; la valvola Cool nel cavedio è comune.",
        'RNW 1 serves the day zone (Living room and Kitchen) through M220 + M170 grilles; RNW 2 serves the night zone through the Bedroom M160 grille. Both start above 59% RH; the Cool valve in the shaft is shared.',
        'RNW 1 通过 M220 + M170 风口服务日间区（客厅和厨房）；RNW 2 通过卧室 M160 风口服务夜间区。两台机组均在相对湿度超过 59% 时启动；管井中的 Cool 阀为共用。'
      )
    ],
    [
      L('3 · Drill-down su ogni stanza e su ogni apparato', '3 · Drill down into each room and each device', '3 · 深入每个房间和每台设备'),
      L(
        'Clicca una delle 3 stanze al centro (o usa la barra in alto) per aprire la scheda della stanza, oppure clicca un componente laterale per entrare nel suo spaccato interno.',
        'Click one of the 3 rooms in the middle (or use the bar at the top) to open the room page, or click a side component to open its internal cutaway.',
        '点击中间 3 个房间之一（或使用顶部栏）打开房间页面，或点击侧边部件查看其内部剖视。'
      )
    ]
  ],
  drillTitle: '🔍 Clicca una stanza o il gruppo apparati per scendere nel dettaglio (Livello 2):',
  drillTargets: [
    { kind: 'step', target: 'loc_sala', label: '🛋 Sala e Angolo Cottura (OUT 8 · 4 anelli «S»)', sub: 'Display EPJgraph, bocchette M220+M170 e pavimento' },
    {
      kind: 'step', target: 'loc_camera',
      label: L('🛏 Camera (OUT 11 · 2 anelli «C1»)', '🛏 Bedroom (OUT 11 · 2 «C1» loops)', '🛏 卧室（OUT 11 · 2 个「C1」回路）'),
      sub: 'Bocchetta M160, Sonda 503 MB#1 e doppio anello'
    },
    {
      kind: 'step', target: 'loc_bagno',
      label: L('🚿 Bagno (OUT 9 · 1 anello «B1»)', '🚿 Bathroom (OUT 9 · 1 «B1» loop)', '🚿 卫生间（OUT 9 · 1 个「B1」回路）'),
      sub: 'Blocco estivo pavimento, VMC R80 e IRSAP'
    },
    {
      kind: 'step', target: 'loc_apparati',
      label: L('⚙ Dettaglio Apparati (Collettore 7v + PLC + 2 RNW)', '⚙ Equipment detail (7-way manifold + PLC + 2 RNW)', '⚙ 设备详情（7 路分水器 + PLC + 2 台 RNW）'),
      sub: L('Vista ravvicinata di cassetta RBM 7 vie, PLC e unità RNW 411', 'Close-up of the 7-way RBM box, PLC and RNW 411 units', 'RBM 7 路箱、PLC 与 RNW 411 机组近景')
    }
  ],
  tags: ['COL', 'Z', 'RNW1', 'RNW2', 'RDZ', 'PP32', 'EPJ', 'SND', 'PLC', 'QE-A']
};

const controllo = {
  id: 'controllo',
  navTab: 3,
  parentStep: 'insieme',
  parentLabel: back,
  level: 1,
  levelBadge: 'LIVELLO 1 · SISTEMA ELETTRICO E DI CONTROLLO',
  shortName: 'Sistema di Controllo',
  title: L(
    'Architettura elettrica e digitale: Quadro QE-A, 3 bus di comunicazione e un PLC con 9 uscite relè',
    'Electrical and digital architecture: QE-A panel, 3 communication buses and one PLC with 9 relay outputs',
    '电气与数字架构：QE-A 配电箱、3 条通信总线和一台带 9 路继电器输出的 PLC'
  ),
  summaries: {
    winter: L(
      "Q3 alimenta il PLC (230 V via F3.3) e le 2 sonde 503 (24 V SELV via TR3). Il PLC ricava il riferimento dalla temperatura esterna del BMS (es. 38,6 °C con 5,6 °C esterni), legge la NTC su AI1 e regola l'apporto di primaria. Il consenso pompa su OUT1 ha un ritardo di 60 s.",
      'Q3 powers the PLC (230 V via F3.3) and the 2 503 sensors (24 V SELV via TR3). The PLC derives its setpoint from the outdoor temperature sent by the BMS (e.g. 38.6 °C at 5.6 °C outdoors), reads the NTC on AI1 and adjusts the primary water input. The pump enable on OUT1 has a 60 s delay.',
      'Q3 为 PLC（经 F3.3 供 230 V）和 2 个 503 传感器（经 TR3 供 24 V SELV）供电。PLC 根据 BMS 发送的室外温度计算设定值（例如室外 5.6 °C 时为 38.6 °C），读取 AI1 上的 NTC 并调节一次侧供水。OUT1 上的水泵使能有 60 秒延时。'
    ),
    summer: L(
      "Le sonde 503 e l'EPJgraph calcolano il punto di rugiada (11,7 °C): il PLC blocca il relè del Bagno (OUT9), apre OUT2 (TECH Cool) e invia i consensi di deumidificazione alle 2 schede RDZ alimentate da Q4.",
      'The 503 sensors and the EPJgraph compute the dew point (11.7 °C): the PLC locks the Bathroom relay (OUT9), opens OUT2 (TECH Cool) and sends the dehumidification enables to the 2 RDZ boards powered by Q4.',
      '503 传感器与 EPJgraph 计算露点（11.7 °C）：PLC 锁定卫生间继电器（OUT9），打开 OUT2（TECH Cool），并向由 Q4 供电的 2 块 RDZ 控制板发送除湿使能。'
    ),
    peak: L(
      "Ai consensi Deumidifica (OUT3 per RNW 1, OUT4 per RNW 2) si affiancano i relè Integrazione (OUT10 e OUT5), che commutano la presa 2 dell'autotrasformatore su entrambe le schede RDZ (300 m³/h).",
      'Alongside the Dehumidify enables (OUT3 for RNW 1, OUT4 for RNW 2) the Boost relays (OUT10 and OUT5) switch autotransformer tap 2 on both RDZ boards (300 m³/h).',
      '除湿使能（RNW 1 为 OUT3，RNW 2 为 OUT4）之外，补充继电器（OUT10 和 OUT5）将两块 RDZ 控制板切换到自耦变压器 2 号抽头（300 m³/h）。'
    )
  },
  howItWorks: [
    [
      base.steps.find(s => s.id === 'controllo').howItWorks[0][0],
      L(
        "Q3 protegge l'intelligenza: 230 V al PLC e alle testine elettrotermiche (F3.3) più il trasformatore TR3 100 VA che isola a 24 V SELV le sonde nelle stanze (F3.1/F3.2). Q4 porta invece i 230 V di potenza ai compressori RDZ. Per manutenzione vanno spenti entrambi!",
        'Q3 protects the control side: 230 V to the PLC and the thermoelectric actuators (F3.3), plus the 100 VA TR3 transformer that isolates the room sensors at 24 V SELV (F3.1/F3.2). Q4 carries the 230 V power to the RDZ compressors. Switch both off before maintenance!',
        'Q3 保护控制部分：向 PLC 和电热执行器供 230 V（F3.3），另有 100 VA 的 TR3 变压器以 24 V SELV 隔离房间探头（F3.1/F3.2）。Q4 则向 RDZ 压缩机提供 230 V 动力电。维护时须同时断开两者！'
      )
    ],
    [
      L('2 · Tre protocolli diversi che non vanno confusi', '2 · Three different protocols not to be confused', '2 · 三种不可混淆的协议'),
      L(
        "• CANbus (CAN+/CAN-): collega l'EPJgraph in Sala al PLC.\n• Modbus Master (porta A2/B2, 19200 8N1): il PLC interroga le 2 sonde da incasso 503 (Camera #1, Bagno #2).\n• Modbus Slave 62 (porta A1/B1, 9600 8N2): il condominio scrive T_esterna e stagione.",
        '• CANbus (CAN+/CAN-): links the EPJgraph in the living room to the PLC.\n• Modbus Master (port A2/B2, 19200 8N1): the PLC polls the 2 flush-mounted 503 sensors (Bedroom #1, Bathroom #2).\n• Modbus Slave 62 (port A1/B1, 9600 8N2): the building system writes outdoor temperature and season.',
        '• CAN 总线（CAN+/CAN-）：连接客厅的 EPJgraph 与 PLC。\n• Modbus 主站（A2/B2 端口，19200 8N1）：PLC 轮询 2 个 503 嵌入式传感器（卧室 #1、卫生间 #2）。\n• Modbus 从站 62（A1/B1 端口，9600 8N2）：楼栋系统写入室外温度和季节。'
      )
    ],
    [
      L('3 · Ogni uscita ha un compito preciso', '3 · Each output has a specific job', '3 · 每路输出都有明确任务'),
      L(
        'OUT1 pompa Taco, OUT2 valvola Cool, OUT3/OUT10 RNW 1 (Deumidifica/Integrazione), OUT4/OUT5 RNW 2, OUT8 Sala, OUT9 Bagno, OUT11 Camera. Le uscite OUT6 e OUT7 restano libere.',
        'OUT1 Taco pump, OUT2 Cool valve, OUT3/OUT10 RNW 1 (Dehumidify/Boost), OUT4/OUT5 RNW 2, OUT8 Living room, OUT9 Bathroom, OUT11 Bedroom. Outputs OUT6 and OUT7 are spare.',
        'OUT1 Taco 泵，OUT2 Cool 阀，OUT3/OUT10 RNW 1（除湿/补充），OUT4/OUT5 RNW 2，OUT8 客厅，OUT9 卫生间，OUT11 卧室。OUT6 和 OUT7 为备用。'
      )
    ],
    [
      '4 · Il PLC propone, la scheda RDZ dispone',
      L(
        'Il PLC non accende mai direttamente il compressore frigorifero: chiude un contatto pulito. La scheda RDZ 0701448 a bordo macchina avvia prima il ventilatore e dà tensione al compressore solo se la sonda gialla NTC conferma acqua ≤ 23 °C (stop > 24 °C).',
        'The PLC never switches the refrigeration compressor directly: it closes a dry contact. The on-board RDZ 0701448 board starts the fan first and powers the compressor only if the yellow NTC sensor confirms water ≤ 23 °C (stop > 24 °C).',
        'PLC 从不直接启动制冷压缩机：它只闭合一个无源触点。机载 RDZ 0701448 控制板先启动风机，只有黄色 NTC 传感器确认水温 ≤ 23 °C 时才给压缩机通电（> 24 °C 停止）。'
      )
    ]
  ],
  drillTitle: "⚙ Approfondisci l'elettronica interna di ciascun apparato (Livello 2):",
  drillTargets: [
    { kind: 'machine', target: 'quadro_qea', mode: 0, label: '⚙ Quadro QE-A (Q3 · Trasf. TR3 · Q4)', sub: 'Schema unifilare, fusibili F3.1–F3.3 e isolamento SELV' },
    {
      kind: 'machine', target: 'plc_evco', mode: 0,
      label: L('⚙ PLC EVCO c-pro 3 (43 I/O)', '⚙ EVCO c-pro 3 PLC (43 I/O)', '⚙ EVCO c-pro 3 PLC（43 I/O）'),
      sub: L('Morsettiere, porte seriali e algoritmi Domo', 'Terminal blocks, serial ports and Domo algorithms', '端子排、串口与 Domo 算法')
    },
    { kind: 'machine', target: 'pannello_epj_sonde', mode: 0, label: '⚙ Display EPJgraph e Sonde Modbus 503', sub: 'Trama RS-485, registri 1000–1047 e punto di rugiada' },
    { kind: 'machine', target: 'scheda_rdz', mode: 2, label: '⚙ Scheda RDZ 0701448 e Blocco Acqua >24 °C', sub: 'Ingressi ID1/ID2/ID3, autotrasformatore 6 tap e LED' }
  ],
  tags: ['QE-A', 'TR3', 'EPJ', 'SND', 'BMS', 'PLC', 'RDZ', 'SAUTER', 'TACO', 'TECH', 'COL']
};

const loc_sala = {
  id: 'loc_sala',
  navTab: 2,
  parentStep: 'piano',
  parentLabel: backFloor,
  level: 2,
  levelBadge: roomBadge,
  shortName: '🛋 Sala e Cucina',
  title: L(
    'Sala / Soggiorno e Angolo Cottura (29,1 m²): flussi di acqua, aria e controllo',
    'Living room and kitchenette (29.1 m²): water, air and control flows',
    '客厅与开放式厨房（29.1 m²）：水路、风路与控制流向'
  ),
  summaries: {
    winter: "Sotto il parquet corrono in parallelo i 4 anelli «S, S, S, S» comandati insieme dall'uscita OUT 8 (acqua a 38,6 °C, setpoint 21,5 °C letto dal display EPJgraph a parete). Le due bocchette M170 e M220 sopra l'angolo cottura sono ferme.",
    summer: "Il pavimento raffresca dolcemente con acqua a 19,0 °C (sopra il punto di rugiada 11,7 °C calcolato dal display EPJgraph), mentre dalla veletta h. 2,40 m le bocchette M220 e M170 immettono aria asciutta isotermica.",
    peak: L(
      'Oltre i 27 °C le bocchette lineari M220 e M170 (300×150 mm) immettono anche aria fresca (~16–19 °C) prodotta da RNW 1, affiancando il raffrescamento a pavimento.',
      'Above 27 °C the M220 and M170 linear grilles (300×150 mm) also supply cool air (~16–19 °C) from RNW 1, alongside the floor cooling.',
      '超过 27 °C 时，M220 和 M170 条形风口（300×150 mm）还会送入 RNW 1 产生的凉风（约 16–19 °C），与地板制冷协同。'
    )
  },
  howItWorks: [
    [
      '1 · Controllo ambiente con il display touch EPJgraph',
      L(
        'A parete nella zona giorno il display touch EVCO EPJgraph misura temperatura e umidità della Sala e dialoga in CANbus con il PLC, alimentato dal Quadro QE-A (Q3/TR3).',
        'On the day-zone wall the EVCO EPJgraph touch display measures living-room temperature and humidity and talks to the PLC over CANbus; it is powered from the QE-A panel (Q3/TR3).',
        '日间区墙面上的 EVCO EPJgraph 触摸显示屏测量客厅温湿度，并通过 CAN 总线与 PLC 通信，由 QE-A 配电箱（Q3/TR3）供电。'
      )
    ],
    [
      '2 · Circuito chiuso dell\'aria: mandata M220 + M170 e ripresa R 300',
      L(
        "Dal controsoffitto ribassato h. 2,40 m sopra la zona cottura le bocchette M220 e M170 immettono l'aria trattata da RNW 1, che rientra in ricircolo chiuso verso la griglia R 300 m³/h.",
        'From the lowered ceiling (h. 2.40 m) above the kitchenette the M220 and M170 grilles supply air treated by RNW 1, which returns in a closed loop to the R 300 m³/h grille.',
        '厨房区上方 2.40 m 高的吊顶内，M220 和 M170 风口送入经 RNW 1 处理的空气，空气以闭合循环回到 R 300 m³/h 回风格栅。'
      )
    ],
    [
      L('3 · Circuito chiuso a 4 anelli «S»', '3 · Closed circuit with 4 «S» loops', '3 · 4 个「S」回路组成的闭合回路'),
      L(
        'Sotto il parquet i 4 anelli «S» partono e tornano sul Collettore RBM 7 vie e lavorano in parallelo su OUT 8, così la superficie di 29,1 m² resta uniforme.',
        'Under the parquet the 4 «S» loops leave from and return to the 7-way RBM manifold and work in parallel on OUT 8, keeping the 29.1 m² surface uniform.',
        '木地板下 4 个「S」回路从 7 路 RBM 分水器出发并返回，在 OUT 8 上并联工作，使 29.1 m² 地面温度均匀。'
      )
    ]
  ],
  drillTitle: '⚙ Clicca un componente installato in Sala / Ripostiglio (Livello 3):',
  drillTargets: [
    {
      kind: 'machine', target: 'pannello_epj_sonde', mode: 0,
      label: '⚙ Display Touch EVCO EPJgraph (Sala)',
      sub: L('Sonda integrata T+UR e collegamento CANbus al PLC', 'Built-in T+RH sensor and CANbus link to the PLC', '内置温湿度传感器及至 PLC 的 CAN 总线连接')
    },
    { kind: 'machine', target: 'quadro_qea', mode: 0, label: '⚙ Quadro Elettrico QE-A (Ripostiglio 1)', sub: 'Interruttori Q3, Q4 e trasformatore 24V SELV TR3' },
    {
      kind: 'machine', target: 'plc_evco', mode: 0,
      label: L('⚙ PLC EVCO c-pro 3 (43 I/O)', '⚙ EVCO c-pro 3 PLC (43 I/O)', '⚙ EVCO c-pro 3 PLC（43 I/O）'),
      sub: L('Regolatore unico + porta BMS Slave #62', 'Single controller + BMS Slave #62 port', '唯一控制器 + BMS 从站 #62 端口')
    },
    { kind: 'machine', target: 'pavimento_radiante', mode: 0, label: '⚙ Spaccato Parquet e 4 Anelli «S» (OUT 8)', sub: 'Stratigrafia Kilma Super Strong e protezione rugiada' }
  ],
  tags: ['Z', 'EPJ', 'QE-A', 'TR3', 'PLC', 'COL', 'RNW1']
};

const loc_camera = {
  id: 'loc_camera',
  navTab: 2,
  parentStep: 'piano',
  parentLabel: backFloor,
  level: 2,
  levelBadge: roomBadge,
  shortName: L('🛏 Camera', '🛏 Bedroom', '🛏 卧室'),
  title: L(
    'Camera (12,1 m² · h. 2,70 m): 2 anelli gemelli «C1», Sonda 503 e Bocchetta M160 di RNW 2',
    'Bedroom (12.1 m² · h. 2.70 m): 2 twin «C1» loops, 503 sensor and RNW 2 M160 grille',
    '卧室（12.1 m² · 高 2.70 m）：2 个并联「C1」回路、503 传感器和 RNW 2 的 M160 风口'
  ),
  summaries: {
    winter: L(
      'La sonda 503 Modbus #1 (gruppo Notte) governa l\'uscita OUT 11 che apre insieme le ultime 2 testine «C1 + C1» sul collettore: i due anelli scaldano uniformemente i 12,1 m² fino alla porta-finestra 140×240 sul balcone.',
      'The 503 Modbus #1 sensor (Night group) drives output OUT 11, which opens the last 2 «C1 + C1» actuators on the manifold together: the two loops heat the 12.1 m² evenly up to the 140×240 French window on the balcony.',
      '503 Modbus #1 传感器（夜间组）控制 OUT 11，同时打开分水器上最后 2 个「C1 + C1」执行器：两个回路将 12.1 m² 均匀加热至通往阳台的 140×240 落地窗。'
    ),
    summer: L(
      'Il parquet raffresca a 19,0 °C (setpoint Camera: 25,0 °C) mentre dalla veletta sopra la porta d\'ingresso la bocchetta lineare M160 (300×150 mm) immette 160 m³/h di aria deumidificata da RNW 2.',
      'The parquet cools at 19.0 °C (Bedroom setpoint: 25.0 °C) while the M160 linear grille (300×150 mm) above the door supplies 160 m³/h of air dried by RNW 2.',
      '木地板以 19.0 °C 制冷（卧室设定值 25.0 °C），门上方的 M160 条形风口（300×150 mm）送入 160 m³/h 经 RNW 2 除湿的空气。'
    ),
    peak: L(
      "Oltre i 27 °C RNW 2 passa in integrazione (OUT 5) e la bocchetta M160 immette aria fresca (~16–19 °C); l'aria ambiente torna verso la griglia di ripresa transitando sotto porta nel disimpegno.",
      'Above 27 °C RNW 2 switches to boost (OUT 5) and the M160 grille supplies cool air (~16–19 °C); room air returns to the return grille under the door through the hallway.',
      '超过 27 °C 时 RNW 2 切换到补充模式（OUT 5），M160 风口送入凉风（约 16–19 °C）；室内空气经门下缝隙穿过走廊返回回风格栅。'
    )
  },
  howItWorks: [
    [
      '1 · Due circuiti radianti sotto un\'unica stanza (C1 + C1)',
      L(
        'Per coprire i 12,1 m² e compensare lo scambio termico della grande porta-finestra 140×240 sul balcone, il pavimento è diviso in due anelli (interno e lato vetrata) cablati in parallelo sull\'uscita OUT 11.',
        'To cover the 12.1 m² and offset the heat exchange of the large 140×240 French window, the floor is split into two loops (inner and window side) wired in parallel on output OUT 11.',
        '为覆盖 12.1 m² 并补偿 140×240 大落地窗的热交换，地面分为两个回路（内侧和窗侧），并联接在 OUT 11 上。'
      )
    ],
    [
      L('2 · Un deumidificatore dedicato alla zona notte', '2 · A dehumidifier dedicated to the night zone', '2 · 夜间区专用除湿机'),
      L(
        'RNW 2, nel controsoffitto del disimpegno, serve solo la Camera tramite la bocchetta M160 sopra la porta: la zona notte si deumidifica in base alla propria sonda, anche quando la zona giorno è già asciutta.',
        'RNW 2, in the hallway false ceiling, serves only the Bedroom through the M160 grille above the door: the night zone is dried according to its own sensor, even when the day zone is already dry.',
        'RNW 2 位于走廊吊顶内，仅通过门上方的 M160 风口服务卧室：夜间区按自身传感器除湿，即使日间区已经干燥。'
      )
    ],
    [
      '3 · Sonda a parete 503 (Modbus #1 · Gruppo Notte)',
      L(
        'La placca 503 accanto all\'ingresso ospita la sonda NewtOhm SND-mTH con indirizzo Modbus #1: invia al PLC temperatura, umidità relativa e punto di rugiada.',
        'The 503 plate next to the door holds the NewtOhm SND-mTH sensor at Modbus address #1: it sends temperature, relative humidity and dew point to the PLC.',
        '门旁的 503 面板内装有 Modbus 地址 #1 的 NewtOhm SND-mTH 传感器：向 PLC 发送温度、相对湿度和露点。'
      )
    ]
  ],
  drillTitle: L('⚙ Approfondisci i componenti della Camera (Livello 3):', '⚙ Explore the Bedroom components (Level 3):', '⚙ 深入了解卧室部件（第 3 层级）：'),
  drillTargets: [
    {
      kind: 'machine', target: 'pannello_epj_sonde', mode: 1,
      label: L('⚙ Sonda 503 Camera (Modbus #1)', '⚙ Bedroom 503 sensor (Modbus #1)', '⚙ 卧室 503 传感器（Modbus #1）'),
      sub: 'Sensore digitale T+UR e calcolo rugiada'
    },
    { kind: 'machine', target: 'pavimento_radiante', mode: 0, label: '⚙ Doppio Anello Parquet C1 + C1 (OUT 11)', sub: 'Posa ravvicinata lato vetrata balcone' },
    {
      kind: 'machine', target: 'deumidificatore_rnw', mode: 0,
      label: L('⚙ Bocchetta M160 e Circuito Aria RNW 2', '⚙ M160 grille and RNW 2 air circuit', '⚙ M160 风口与 RNW 2 风路'),
      sub: 'Mandata sopra-porta e ripresa nel disimpegno'
    }
  ],
  tags: ['Z', 'SND', 'COL', 'RNW2']
};

const loc_bagno = {
  id: 'loc_bagno',
  navTab: 2,
  parentStep: 'piano',
  parentLabel: backFloor,
  level: 2,
  levelBadge: roomBadge,
  shortName: L('🚿 Bagno', '🚿 Bathroom', '🚿 卫生间'),
  title: L(
    'Bagno (2,6 m² · Doccia 80×160): perché in estate il pavimento è escluso',
    'Bathroom (2.6 m² · 80×160 shower): why the floor is excluded in summer',
    '卫生间（2.6 m² · 80×160 淋浴）：为何夏季地板不参与'
  ),
  summaries: {
    winter: L(
      "L'uscita OUT 9 apre la 5ª testina «B1» sul collettore del disimpegno: l'anello da 262 W scalda le piastrelle davanti a lavabo e sanitari (escludendo il piatto doccia 80×160). A parete c'è anche lo scaldasalviette elettrico IRSAP Ares.",
      'Output OUT 9 opens the 5th «B1» actuator on the hallway manifold: the 262 W loop warms the tiles in front of the washbasin and fixtures (excluding the 80×160 shower tray). The IRSAP Ares electric towel warmer is also on the wall.',
      'OUT 9 打开走廊分水器上的第 5 个「B1」执行器：262 W 回路加热洗手盆和洁具前的瓷砖（不含 80×160 淋浴盘）。墙上还有 IRSAP Ares 电热毛巾架。'
    ),
    summer: L(
      'Il pavimento del Bagno resta completamente fermo (OUT 9 = OFF, «Attiva in Estate = No»): nessuna circolazione fredda sotto i piedi scalzi e nessun rischio di condensa col vapore della doccia.',
      'The Bathroom floor stays completely off (OUT 9 = OFF, «Active in Summer = No»): no cold water under bare feet and no condensation risk from shower steam.',
      '卫生间地板完全停止（OUT 9 = OFF，「夏季启用 = 否」）：赤脚下没有冷水循环，也没有淋浴水汽造成结露的风险。'
    ),
    peak: L(
      'Anche in pieno picco estivo l\'anello B1 rimane chiuso e la sonda 503 Modbus #2 continua a misurare T e UR.',
      'Even at the summer peak loop B1 stays closed and the 503 Modbus #2 sensor keeps measuring T and RH.',
      '即使在夏季高峰，B1 回路也保持关闭，503 Modbus #2 传感器继续测量温度和湿度。'
    )
  },
  howItWorks: [
    [
      '1 · Esclusione estiva voluta («Attiva in Estate = No»)',
      L(
        'Anche se sul display compare una temperatura estiva memorizzata (24,5 °C), il flag «Attiva in Estate» è su NO: il PLC non eccita mai OUT 9 in modalità estiva.',
        'Even if the display shows a stored summer temperature (24.5 °C), the «Active in Summer» flag is NO: the PLC never energises OUT 9 in summer mode.',
        '即使显示屏上显示已保存的夏季温度（24.5 °C），「夏季启用」标志为「否」：PLC 在夏季模式下从不激活 OUT 9。'
      )
    ],
    [
      L('2 · Estrazione VMC R80 separata dai deumidificatori', '2 · R80 extract ventilation separate from the dehumidifiers', '2 · R80 排风与除湿机相互独立'),
      L(
        "La bocchetta a soffitto 200×150 mm (R80, 80 m³/h) aspira l'aria umida e gli odori e li espelle nella colonna VMC condominiale; l'aria del bagno resta fuori dal ricircolo dei deumidificatori RNW 411.",
        'The 200×150 mm ceiling grille (R80, 80 m³/h) extracts humid air and odours into the building ventilation stack; bathroom air stays out of the RNW 411 recirculation.',
        '200×150 mm 吊顶风口（R80，80 m³/h）将潮湿空气和异味排入楼栋通风立管；卫生间空气不进入 RNW 411 的循环。'
      )
    ],
    [
      L('3 · Sonda 503 Modbus #2 e IRSAP Ares', '3 · 503 Modbus #2 sensor and IRSAP Ares', '3 · 503 Modbus #2 传感器与 IRSAP Ares'),
      L(
        "A parete trovi la placca 503 con sonda NewtOhm SND-mTH (indirizzo Modbus #2) e lo scaldasalviette elettrico autonomo IRSAP Ares (utilizzabile anche a impianto spento).",
        'On the wall are the 503 plate with the NewtOhm SND-mTH sensor (Modbus address #2) and the stand-alone IRSAP Ares electric towel warmer (usable with the system off).',
        '墙上有装有 NewtOhm SND-mTH 传感器的 503 面板（Modbus 地址 #2）以及独立的 IRSAP Ares 电热毛巾架（系统关闭时也可使用）。'
      )
    ]
  ],
  drillTitle: L('⚙ Approfondisci i componenti del Bagno (Livello 3):', '⚙ Explore the Bathroom components (Level 3):', '⚙ 深入了解卫生间部件（第 3 层级）：'),
  drillTargets: [
    { kind: 'machine', target: 'pannello_epj_sonde', mode: 1, label: '⚙ Sonda da incasso 503 NewtOhm (Modbus #2)', sub: 'Alimentazione 24V SELV e lettura digitale RS-485' },
    {
      kind: 'machine', target: 'pavimento_radiante', mode: 1,
      label: L('⚙ Anello B1 e Blocco Estivo Bagno', '⚙ B1 loop and Bathroom summer lock', '⚙ B1 回路与卫生间夏季锁定'),
      sub: L('Perché il bagno è escluso in raffrescamento', 'Why the bathroom is excluded from cooling', '为何卫生间不参与制冷')
    },
    {
      kind: 'machine', target: 'collettore_rbm', mode: 0,
      label: L('⚙ Testina #5 «B1» sul Collettore', '⚙ Actuator #5 «B1» on the manifold', '⚙ 分水器上的 #5「B1」执行器'),
      sub: L('Valvola 230V NC pilotata da OUT 9', '230V NC valve driven by OUT 9', '由 OUT 9 驱动的 230V 常闭阀')
    }
  ],
  tags: ['Z', 'SND', 'PP32', 'COL']
};

const loc_apparati = {
  id: 'loc_apparati',
  navTab: 2,
  parentStep: 'piano',
  parentLabel: backFloor,
  level: 2,
  levelBadge: roomBadge,
  shortName: L('⚙ Apparati', '⚙ Equipment', '⚙ 设备'),
  title: L(
    'Dettaglio Apparati: Collettore 7 Vie, PLC e 2 Deumidificatori RNW 411',
    'Equipment detail: 7-way manifold, PLC and 2 RNW 411 dehumidifiers',
    '设备详情：7 路分水器、PLC 与 2 台 RNW 411 除湿机'
  ),
  summaries: {
    winter: L(
      "Aprendo lo sportello a muro vedi i 2 tubi coibentati entrare da sinistra: l'acqua a 38,6 °C passa nella barra rossa inferiore (7 flussimetri) e torna nella barra blu superiore (7 testine S·S·S·S·B1·C1·C1 tutte attive). Nel controsoffitto i due RNW 411 sono spenti.",
      'Opening the wall door you see the 2 insulated pipes entering from the left: 38.6 °C water flows through the lower red bar (7 flow meters) and returns through the upper blue bar (7 actuators S·S·S·S·B1·C1·C1, all active). In the false ceiling both RNW 411 units are off.',
      '打开墙柜门可见 2 根保温管从左侧进入：38.6 °C 热水流经下方红色集管（7 个流量计），从上方蓝色集管返回（7 个执行器 S·S·S·S·B1·C1·C1 全部开启）。吊顶内两台 RNW 411 关闭。'
    ),
    summer: L(
      "Nella cassetta RBM la 5ª testina «B1» (Bagno, OUT 9) resta chiusa mentre le 4 «S» e le 2 «C1» fanno circolare acqua a 19 °C. Nel controsoffitto RNW 1 (OUT 3) e RNW 2 (OUT 4) asciugano l'aria oltre il 59% UR e scaricano la condensa nel tubo PP32 con sifone, collegato alla rete di scarico.",
      'In the RBM box the 5th actuator «B1» (Bathroom, OUT 9) stays closed while the 4 «S» and 2 «C1» circulate 19 °C water. In the false ceiling RNW 1 (OUT 3) and RNW 2 (OUT 4) dry the air above 59% RH and drain condensate through the trapped PP32 pipe into the drain network.',
      'RBM 箱内第 5 个执行器「B1」（卫生间，OUT 9）保持关闭，4 个「S」和 2 个「C1」循环 19 °C 的水。吊顶内 RNW 1（OUT 3）和 RNW 2（OUT 4）在相对湿度超过 59% 时除湿，冷凝水经带存水弯的 PP32 管排入排水管网。'
    ),
    peak: L(
      'Con T > 27 °C le schede RDZ attivano anche il 2° consenso (OUT 10 per RNW 1, OUT 5 per RNW 2): i ventilatori passano a 300 m³/h mandando aria fresca alla Sala e alla Camera.',
      'With T > 27 °C the RDZ boards also enable the 2nd input (OUT 10 for RNW 1, OUT 5 for RNW 2): the fans rise to 300 m³/h and send cool air to the Living room and Bedroom.',
      '温度 > 27 °C 时 RDZ 控制板还会启用第 2 个使能（RNW 1 为 OUT 10，RNW 2 为 OUT 5）：风机升至 300 m³/h，向客厅和卧室送凉风。'
    )
  },
  howItWorks: [
    [
      L('1 · A parete: come leggere dal vivo il Collettore RBM 7 vie', '1 · On the wall: reading the 7-way RBM manifold on site', '1 · 墙面：现场识读 7 路 RBM 分水器'),
      L(
        'I tubi principali entrano da sinistra con due termometri analogici tondi (rosso sotto = mandata con flussimetri; blu sopra = ritorno con testine bianche). Sulle testine si leggono S, S, S, S (OUT 8 Sala), B1 (OUT 9 Bagno) e C1, C1 (OUT 11 Camera).',
        'The main pipes enter from the left with two round dial thermometers (red below = supply with flow meters; blue above = return with white actuators). The actuators are marked S, S, S, S (OUT 8 Living room), B1 (OUT 9 Bathroom) and C1, C1 (OUT 11 Bedroom).',
        '主管从左侧进入，配有两个圆形指针温度计（下方红色 = 带流量计的供水；上方蓝色 = 带白色执行器的回水）。执行器标注为 S、S、S、S（OUT 8 客厅）、B1（OUT 9 卫生间）和 C1、C1（OUT 11 卧室）。'
      )
    ],
    [
      L('2 · A soffitto: due botole e due unità RNW 411', '2 · In the ceiling: two hatches and two RNW 411 units', '2 · 吊顶：两个检修口和两台 RNW 411'),
      L(
        'Nel disimpegno ribassato a h. 2,40 m due botole danno accesso ai deumidificatori orizzontali RDZ RNW 411: RNW 1 per la zona giorno e RNW 2 per la zona notte, entrambi alimentati dai tubi acqua fredda 20×15 (~14 °C) dopo la valvola Cool.',
        'In the hallway, lowered to h. 2.40 m, two hatches give access to the horizontal RDZ RNW 411 dehumidifiers: RNW 1 for the day zone and RNW 2 for the night zone, both fed by the 20×15 cold-water pipes (~14 °C) downstream of the Cool valve.',
        '走廊吊顶降至 2.40 m 高，两个检修口通往卧式 RDZ RNW 411 除湿机：RNW 1 负责日间区，RNW 2 负责夜间区，两者均由 Cool 阀后的 20×15 冷水管（约 14 °C）供水。'
      )
    ],
    [
      L('3 · Scarico condensa sifonato PP32 nella rete di scarico', '3 · PP32 trapped condensate drain to the drain network', '3 · 接入排水管网的 PP32 带存水弯冷凝水排水'),
      L(
        "La condensa delle due batterie fredde esce dal fianco delle macchine e confluisce in un tubo PP32 con sifone anti-odore che si innesta nella rete di scarico.",
        'Condensate from the two cold coils leaves the side of the units and joins a PP32 pipe with an odour trap connected to the drain network.',
        '两个冷盘管的冷凝水从机组侧面排出，汇入带防臭存水弯的 PP32 管，接入排水管网。'
      )
    ]
  ],
  drillTitle: '⚙ Clicca un componente di questa nicchia tecnica (Livello 3):',
  drillTargets: [
    {
      kind: 'machine', target: 'collettore_rbm', mode: 0,
      label: L('⚙ Collettore RBM 7 Vie', '⚙ 7-way RBM manifold', '⚙ 7 路 RBM 分水器'),
      sub: 'Funzionamento interno testina a cera 230V e flussimetro'
    },
    {
      kind: 'machine', target: 'deumidificatore_rnw', mode: 0,
      label: L('⚙ Deumidificatori RDZ RNW 411 (RNW 1 e RNW 2)', '⚙ RDZ RNW 411 dehumidifiers (RNW 1 and RNW 2)', '⚙ RDZ RNW 411 除湿机（RNW 1 与 RNW 2）'),
      sub: 'Batteria H₂O 14 °C + circuito frigorifero R134a'
    },
    {
      kind: 'machine', target: 'scheda_rdz', mode: 0,
      label: '⚙ Scheda Bordo Macchina RDZ 0701448',
      sub: L('Consensi OUT 3/10 (RNW 1), OUT 4/5 (RNW 2) e blocco acqua >23 °C', 'Enables OUT 3/10 (RNW 1), OUT 4/5 (RNW 2) and water lock >23 °C', '使能 OUT 3/10（RNW 1）、OUT 4/5（RNW 2）及水温 >23 °C 锁定')
    },
    {
      kind: 'machine', target: 'plc_evco', mode: 0,
      label: L('⚙ PLC EVCO c-pro 3 (43 I/O)', '⚙ EVCO c-pro 3 PLC (43 I/O)', '⚙ EVCO c-pro 3 PLC（43 I/O）'),
      sub: L('Regolatore unico + porta BMS Slave #62', 'Single controller + BMS Slave #62 port', '唯一控制器 + BMS 从站 #62 端口')
    }
  ],
  tags: ['COL', 'RNW1', 'RNW2', 'RDZ', 'PP32', 'Z', 'PLC']
};

const steps = [insieme, cavedio, piano, controllo, loc_sala, loc_camera, loc_bagno, loc_apparati];

const bt = base.tags;
const tags = {
  MOD: {
    ...bt.MOD,
    units: L("1 modulo d'utenza · 4 attacchi clima", '1 apartment module · 4 HVAC connections', '1 个户用模块 · 4 个暖通接口'),
    body: L(
      "Piastra zincata Ulteria nel vano tecnico esterno: riceve mandata e ritorno condominiali e suddivide l'acqua tra il ramo diretto dei 2 deumidificatori (a sinistra) e il ramo rimescolato del collettore a pavimento (al centro). L'acqua sanitaria è su circuito separato fuori scope.",
      'Ulteria galvanised plate in the external service shaft: it receives the building supply and return and splits the water between the direct branch to the 2 dehumidifiers (left) and the mixed branch to the underfloor manifold (centre). Domestic water is on a separate circuit, out of scope.',
      '外部设备管井中的 Ulteria 镀锌板：接收楼栋供回水，将水分配到通往 2 台除湿机的直供支路（左）和通往地暖分水器的混水支路（中）。生活用水为独立回路，不在范围内。'
    )
  },
  SAUTER: bt.SAUTER,
  TACO: {
    ...bt.TACO,
    units: L('1×230 V · 4,3–40 W · motore sincrono ECM · OUT1 (ritardo 60 s)', '1×230 V · 4.3–40 W · ECM synchronous motor · OUT1 (60 s delay)', '1×230 V · 4.3–40 W · ECM 同步电机 · OUT1（延时 60 秒）'),
    body: L(
      "Pompa nera a rotore bagnato sulla mandata miscelata al collettore a pavimento. La regolazione usa la temperatura di mandata; la posizione esatta della sonda NTC è indicativa nei disegni.",
      'Black wet-rotor pump on the mixed supply to the underfloor manifold. Control uses the supply temperature; the exact NTC sensor position is indicative in the drawings.',
      '位于通往地暖分水器混合供水管上的黑色湿转子泵。调节依据供水温度；图中 NTC 传感器的确切位置仅为示意。'
    )
  },
  TECH: {
    ...bt.TECH,
    units: L('230 Vac · 2,5 W · Normalmente Chiusa · OUT2 (Valvola Cool)', '230 Vac · 2.5 W · Normally Closed · OUT2 (Cool valve)', '230 Vac · 2.5 W · 常闭 · OUT2（Cool 阀）'),
    body: L(
      'Blocchetto bianco squadrato sul 1° tubo a sinistra nel cavedio (mandata deumidificatori): invia acqua fredda primaria (~14 °C) direttamente alle batterie dei 2 RNW 411 quando serve deumidificare.',
      'Square white block on the 1st pipe on the left in the shaft (dehumidifier supply): it sends cold primary water (~14 °C) straight to the coils of the 2 RNW 411 units when dehumidification is needed.',
      '管井左侧第 1 根管（除湿机供水）上的方形白色执行器：需要除湿时，将一次侧冷水（约 14 °C）直接送入 2 台 RNW 411 的盘管。'
    )
  },
  ELF2: bt.ELF2,
  COL: {
    cat: 'radiante', step: 'piano', machine: 'collettore_rbm',
    name: L('Collettore RBM (7 circuiti)', 'RBM manifold (7 loops)', 'RBM 分水器（7 个回路）'),
    units: L('4×Sala (OUT8) + 1×Bagno (OUT9) + 2×Camera (OUT11)', '4×Living (OUT8) + 1×Bathroom (OUT9) + 2×Bedroom (OUT11)', '4×客厅（OUT8）+ 1×卫生间（OUT9）+ 2×卧室（OUT11）'),
    body: L(
      'Cassetta zincata nel disimpegno: barra inferiore di mandata (valvola rossa) con 7 flussometri trasparenti; barra superiore di ritorno (valvola blu) con 7 testine elettrotermiche RBM 306.00.02 da 230 V NC.',
      'Galvanised box in the hallway: lower supply bar (red valve) with 7 clear flow meters; upper return bar (blue valve) with 7 RBM 306.00.02 230 V NC thermoelectric actuators.',
      '走廊内的镀锌箱：下方供水集管（红色阀）带 7 个透明流量计；上方回水集管（蓝色阀）带 7 个 RBM 306.00.02 230 V 常闭电热执行器。'
    )
  },
  Z: {
    cat: 'radiante', step: 'piano', machine: 'pavimento_radiante',
    name: L('Zone radianti (Sala, Camera, Bagno)', 'Radiant zones (Living, Bedroom, Bathroom)', '辐射分区（客厅、卧室、卫生间）'),
    units: L('7 anelli Kilma Super Strong · Inv 21,5 °C · Bagno escluso in estate', '7 Kilma Super Strong loops · Winter 21.5 °C · Bathroom off in summer', '7 个 Kilma Super Strong 回路 · 冬季 21.5 °C · 夏季卫生间关闭'),
    body: L(
      'Tre zone termiche: Sala letta dal pannello EPJ su CAN (setpoint 21,5/23,5 °C, gruppo Giorno), Camera su Modbus 1 (21,5/25 °C, Notte) e Bagno su Modbus 2 (21,5 °C, disabilitato in estate).',
      'Three thermal zones: Living room read by the EPJ panel over CAN (setpoint 21.5/23.5 °C, Day group), Bedroom on Modbus 1 (21.5/25 °C, Night) and Bathroom on Modbus 2 (21.5 °C, disabled in summer).',
      '三个温区：客厅由 EPJ 面板经 CAN 读取（设定 21.5/23.5 °C，日间组），卧室为 Modbus 1（21.5/25 °C，夜间组），卫生间为 Modbus 2（21.5 °C，夏季禁用）。'
    )
  },
  PLC: {
    cat: 'controllo', step: 'controllo', machine: 'plc_evco',
    name: L('Controllore PLC · EVCO c-pro 3 giga PLUS AO', 'PLC controller · EVCO c-pro 3 giga PLUS AO', 'PLC 控制器 · EVCO c-pro 3 giga PLUS AO'),
    units: L('43 I/O (DOMO 43) · 115–230 VAC · Uscite cablate: 1, 2, 3, 4, 5, 8, 9, 10, 11', '43 I/O (DOMO 43) · 115–230 VAC · Wired outputs: 1, 2, 3, 4, 5, 8, 9, 10, 11', '43 I/O（DOMO 43）· 115–230 VAC · 已接线输出：1、2、3、4、5、8、9、10、11'),
    body: L(
      "Regolatore da 10 moduli DIN: gestisce le 3 zone, i 2 RNW, la curva climatica/PI mandata (AI1 NTC), il consenso pompa (OUT1), la Valvola Cool (OUT2) e il dialogo col BMS condominiale.",
      '10-module DIN controller: it manages the 3 zones, the 2 RNW units, the weather curve/PI supply loop (AI1 NTC), the pump enable (OUT1), the Cool valve (OUT2) and the link to the building BMS.',
      '10 模块 DIN 控制器：管理 3 个分区、2 台 RNW、气候曲线/PI 供水调节（AI1 NTC）、水泵使能（OUT1）、Cool 阀（OUT2）以及与楼栋 BMS 的通信。'
    )
  },
  RNW1: {
    cat: 'aria', step: 'piano', machine: 'deumidificatore_rnw',
    name: L('Deumidificatore RNW 1 · RDZ RNW 411 (zona giorno)', 'Dehumidifier RNW 1 · RDZ RNW 411 (day zone)', '除湿机 RNW 1 · RDZ RNW 411（日间区）'),
    units: L('200/300 m³/h · 240 l/h acqua · OUT3 Deum, OUT10 Int, OUT2 Cool', '200/300 m³/h · 240 l/h water · OUT3 Dehum, OUT10 Boost, OUT2 Cool', '200/300 m³/h · 240 l/h 水 · OUT3 除湿，OUT10 补充，OUT2 Cool'),
    body: L(
      'Unità orizzontale nel controsoffitto del disimpegno per Sala e Cucina (bocchette M220 + M170): soglia deumidificazione 59% UR (riparte >61%) su OUT3 e integrazione raffrescamento 27 °C (riparte >28 °C) su OUT10.',
      'Horizontal unit in the hallway false ceiling for Living room and Kitchen (M220 + M170 grilles): dehumidification threshold 59% RH (restarts >61%) on OUT3 and cooling boost 27 °C (restarts >28 °C) on OUT10.',
      '走廊吊顶内的卧式机组，服务客厅和厨房（M220 + M170 风口）：OUT3 除湿阈值 59% RH（>61% 重启），OUT10 制冷补充 27 °C（>28 °C 重启）。'
    )
  },
  RNW2: {
    cat: 'aria', step: 'piano', machine: 'deumidificatore_rnw',
    name: L('Deumidificatore RNW 2 · RDZ RNW 411 (zona notte)', 'Dehumidifier RNW 2 · RDZ RNW 411 (night zone)', '除湿机 RNW 2 · RDZ RNW 411（夜间区）'),
    units: L('200/300 m³/h · OUT4 Deum (59% UR), OUT5 Int (27 °C), OUT2 Cool', '200/300 m³/h · OUT4 Dehum (59% RH), OUT5 Boost (27 °C), OUT2 Cool', '200/300 m³/h · OUT4 除湿（59% RH），OUT5 补充（27 °C），OUT2 Cool'),
    body: L(
      'Seconda unità nel controsoffitto del disimpegno, dedicata alla Camera (bocchetta M160): segue la sonda 503 della Camera con le stesse soglie di RNW 1 e lavora in modo indipendente dalla zona giorno.',
      'Second unit in the hallway false ceiling, dedicated to the Bedroom (M160 grille): it follows the Bedroom 503 sensor with the same thresholds as RNW 1 and runs independently of the day zone.',
      '走廊吊顶内的第二台机组，专供卧室（M160 风口）：跟随卧室 503 传感器，阈值与 RNW 1 相同，并独立于日间区运行。'
    )
  },
  RDZ: bt.RDZ,
  PP32: {
    ...bt.PP32,
    step: 'piano',
    body: L(
      "Raccoglie il vapore condensato sugli evaporatori frigoriferi (fino a 31,4 L/giorno nominali per unità) dei 2 RNW e lo convoglia nella rete di scarico tramite sifone anti-odore.",
      'Collects the condensate from the refrigeration evaporators of the 2 RNW units (up to 31.4 L/day nominal per unit) and routes it into the drain network through an odour trap.',
      '收集 2 台 RNW 制冷蒸发器上的冷凝水（每台名义最多 31.4 升/天），经防臭存水弯排入排水管网。'
    )
  },
  EPJ: {
    ...bt.EPJ,
    body: L(
      'Terminale a parete installato in Sala: misura temperatura e umidità della Sala e, tramite CANbus, permette di consultare e configurare il PLC.',
      'Wall terminal in the living room: it measures living-room temperature and humidity and, over CANbus, lets you view and configure the PLC.',
      '安装在客厅的墙面终端：测量客厅温湿度，并通过 CAN 总线查看和配置 PLC。'
    )
  },
  SND: {
    ...bt.SND,
    name: L('2 Sonde da incasso NewtOhm SMART SND-mTH', '2 NewtOhm SMART SND-mTH flush-mounted sensors', '2 个 NewtOhm SMART SND-mTH 嵌入式传感器'),
    body: L(
      'Moduli neri a 1 frutto (Camera #1, Bagno #2) con sensore digitale CMOS ±0,3 °C / ±3% UR, calcolo interno del punto di rugiada (reg. 1023) e 4 DIP-switch di indirizzo.',
      'Black single-module units (Bedroom #1, Bathroom #2) with a CMOS digital sensor ±0.3 °C / ±3% RH, internal dew-point calculation (reg. 1023) and 4 address DIP switches.',
      '黑色单联模块（卧室 #1、卫生间 #2），CMOS 数字传感器 ±0.3 °C / ±3% RH，内部计算露点（寄存器 1023），4 位地址拨码开关。'
    )
  },
  BMS: {
    ...bt.BMS,
    name: L('Porta Modbus Slave condominiale (A1/B1)', 'Building Modbus Slave port (A1/B1)', '楼栋 Modbus 从站端口（A1/B1）'),
    units: L('Indirizzo Slave 62 · 9600 baud · 8N2', 'Slave address 62 · 9600 baud · 8N2', '从站地址 62 · 9600 波特 · 8N2'),
    body: L(
      "Doppino RS-485 dedicato sulla porta A1/+/B1/- del PLC tramite cui la supervisione centralizzata trasmette all'appartamento la temperatura esterna (es. 5,6 °C) e la commutazione stagionale Inverno/Estate.",
      'Dedicated RS-485 pair on the PLC A1/+/B1/- port through which the central supervision sends the apartment the outdoor temperature (e.g. 5.6 °C) and the Winter/Summer season switch.',
      'PLC 的 A1/+/B1/- 端口上的专用 RS-485 双绞线，集中监控系统通过它向公寓发送室外温度（例如 5.6 °C）和冬/夏季节切换。'
    )
  },
  'QE-A': bt['QE-A'],
  TR3: bt.TR3
};

const machines = base.machines;
const at = path => {
  const keys = path.split('.');
  let o = machines;
  for (const k of keys.slice(0, -1)) o = o[k];
  return [o, keys.at(-1)];
};
const set = (path, value) => { const [o, k] = at(path); o[k] = value; };
const drops = [];
const drop = path => drops.push(path);

set('modulo_utenza.subtitle', L(
  "Punto unico di consegna condominiale per l'appartamento · Separazione ramo diretto RNW e ramo miscelato pannelli",
  'One building connection for the apartment, with a direct RNW branch and a mixed floor branch.',
  '公寓唯一的楼栋接口，分为 RNW 直供支路与地板混水支路。'
));
set('modulo_utenza.modes.0.summary', L(
  "TECH chiude il ramo diretto. La valvola a due vie regola l'apporto di primaria calda; il ritorno più fresco la tempera nel raccordo esterno. Il Taco, a valle del raccordo sulla mandata, alimenta il collettore a pavimento.",
  'TECH isolates the direct branch. A two-way valve meters hot primary water, cooled by the floor return at the external junction. The downstream supply-side Taco feeds the underfloor manifold.',
  'TECH 关闭直供支路。两通阀调节一次热水，与较冷的地板回水在外部接点混合，下游供水侧 Taco 泵向地暖分水器供水。'
));
set('modulo_utenza.parts.0.desc', L(
  "Tubo orizzontale in alto a destra con valvola a farfalla rossa e pozzetto di misura temperatura in ingresso. Alimenta l'intero appartamento da un solo allaccio centralizzato a 2 tubi.",
  'The upper-right horizontal pipe has a red butterfly-handled valve and an inlet temperature pocket. One two-pipe building connection serves the whole apartment.',
  '右上水平管设红色蝶形手柄阀及入口测温套管；整套公寓由一个楼栋双管接口供水。'
));
set('modulo_utenza.config.1.1', L(
  'Deumidificatori 20×15 · Pannelli 20×15 (da tavole meccaniche)',
  'Dehumidifiers 20×15 · floor 20×15 (mechanical drawings)',
  '除湿机 20×15 · 地板 20×15（据暖通图纸）'
));

set('valvola_sauter.parts.3.desc', L(
  'La sonda misura la temperatura di mandata miscelata. Il PLC la confronta con il riferimento e adegua la richiesta alla valvola. La posizione della sonda nel disegno è indicativa.',
  'The PLC compares the NTC mixed-supply reading with the target and adjusts the valve demand. The sensor position in the drawing is schematic.',
  'PLC 将 NTC 测得的混合供水温度与目标比较，调整阀门需求。图中探头位置为示意。'
));
set('valvola_sauter.logic.0.title', L('Equazione della Curva Climatica Invernale (configurata sul PLC)', 'Winter heating curve configured on the PLC', 'PLC 中配置的冬季供暖曲线'));
set('valvola_sauter.config.0.0', L('Curva climatica invernale (PLC)', 'Winter heating curve (PLC)', '冬季供暖曲线（PLC）'));

set('pompa_taco.subtitle', L(
  "Spinta idraulica variabile per i 7 circuiti radianti con ritardo d'avvio di 60 s",
  'Variable pump head for the 7 radiant loops; start delayed by 60 s',
  '为 7 个辐射回路提供可变扬程，延迟 60 秒启动'
));
set('pompa_taco.modes.0.label', L('1 · Modulazione Inverter ECM (1–7 anelli)', '1 · ECM speed modulation (1–7 loops)', '1 · ECM 变速（1–7 个回路）'));
set('pompa_taco.modes.0.summary', L(
  "Quando aprono poche zone (es. solo Camera, 2 anelli) la resistenza idraulica cresce: l'inverter riduce potenza e giri (fino a ~4,3 W) evitando rumori sulle valvole; con tutti i 7 anelli aperti la potenza sale verso il massimo di targa di 40 W.",
  'With few open loops (e.g. the bedroom alone, two loops) resistance rises and the drive slows to avoid valve noise (~4.3 W minimum). With all 7 loops open the power rises towards the 40 W rating.',
  '仅少数回路开启时（如仅卧室两路），阻力较大，驱动降速以避免阀门噪声（最低约 4.3 W）。7 路全开时功率升向 40 W 额定值。'
));
set('pompa_taco.modes.1.label', L('2 · Ritardo Consenso 60 s (OUT1)', '2 · 60 s enable delay (OUT1)', '2 · 启泵延迟 60 秒（OUT1）'));
set('pompa_taco.modes.1.summary', L(
  "All'arrivo di una richiesta termica Domo alimenta subito le testine RBM ma trattiene per 60 secondi il relè OUT1: la pompa parte quando la cera delle testine ha già iniziato a sollevare gli otturatori.",
  'On demand Domo energises the RBM heads immediately but delays OUT1 by 60 s, allowing the wax actuators to begin opening before the pump starts.',
  '有需求时 Domo 立即给 RBM 阀头通电，但延迟 60 秒接通 OUT1，让蜡式执行器在启泵前开始开阀。'
));
set('pompa_taco.logic.0.body', L(
  "Il relè OUT1 stabilisce QUANDO la circolazione è richiesta (con Delay On = 60 s dopo l'apertura logica di almeno una zona). Una volta abilitata, COME la pompa regola la spinta dipende esclusivamente dalla curva impostata sulla manopola locale del Taco ES2.",
  'OUT1 decides when to circulate, 60 s after at least one zone requests opening. Once enabled, the local ES2 dial alone sets the head-control curve.',
  '至少一个分区请求开启后，OUT1 延迟 60 秒启泵。启用后的扬程控制仅取决于 ES2 本地旋钮所选曲线。'
));
drop('pompa_taco.logic.1');
set('pompa_taco.config.0.1', L('OUT1 (morsetti NO1/CO1)', 'OUT1 (NO1/CO1 terminals)', 'OUT1（NO1/CO1 端子）'));

set('valvola_tech.subtitle', L(
  'Intercettazione elettrotermica della dorsale acqua refrigerata diretta ai 2 deumidificatori RDZ RNW 411',
  'Thermal shut-off on the direct chilled-water main for the 2 RDZ RNW 411 dehumidifiers',
  '2 台 RDZ RNW 411 直供冷水主管的电热切断阀'
));
set('valvola_tech.modes.0.summary', L(
  "Senza tensione (0 V su Valvola Cool), la cera interna è contratta e la molla mantiene serrato l'otturatore: nessuna portata d'acqua attraversa le batterie dei due deumidificatori.",
  'With zero voltage the wax contracts and the spring holds the valve shut. No water flows through the two dehumidifier coils.',
  '冷水阀断电时，蜡收缩、弹簧压紧阀芯，两台除湿机盘管均无水流。'
));
set('valvola_tech.modes.1.label', L('2 · Aperta in Deumidifica (230 V · OUT2)', '2 · Open for dehumidification (230 V · OUT2)', '2 · 除湿时开启（230 V · OUT2）'));
set('valvola_tech.modes.1.summary', L(
  "Quando parte una richiesta estiva dei deumidificatori, i 230 V scaldano l'elemento PTC (2,5 W): in ~2–3 minuti lo stelo libera il passaggio dell'acqua condominiale a ~14–15 °C verso i due RNW.",
  'On a summer request, 230 V heats the 2.5 W PTC element. After about 2–3 minutes the stem admits ~14–15 °C building water to the two RNW units.',
  '夏季有请求时，230 V 使 2.5 W PTC 元件升温。约 2–3 分钟后阀杆开启，向两台 RNW 供应约 14–15 °C 的楼栋冷水。'
));
set('valvola_tech.parts.3.name', L('Consenso comune dei due deumidificatori (OUT2)', 'Shared request of the two dehumidifiers (OUT2)', '两台除湿机的共用请求（OUT2）'));
set('valvola_tech.parts.3.desc', L(
  "L'uscita 2 del PLC è configurata come «Valvola Cool»: si apre quando almeno uno dei due RNW chiede deumidificazione o integrazione.",
  'PLC output 2 is configured as the “Cool valve”: it opens when at least one of the two RNW units calls for dehumidification or boost.',
  'PLC 第 2 路输出配置为“冷水阀”：两台 RNW 中至少一台请求除湿或补充时开启。'
));
set('valvola_tech.logic.0.title', L('Perché c\'è una sola Valvola Cool per due deumidificatori', 'Why one Cool valve serves two dehumidifiers', '为什么两台除湿机共用一个冷水阀'));
set('valvola_tech.logic.0.body', L(
  "Dal cavedio parte un'unica dorsale «Mandata deumidificatore» che si dirama verso le due macchine nel controsoffitto del disimpegno. Il PLC apre OUT2 quando almeno una delle due richiede acqua fredda e lo richiude quando entrambe sono ferme.",
  'One dehumidifier supply main leaves the shaft and branches to the two units in the hallway false ceiling. The PLC opens OUT2 when at least one unit needs chilled water and closes it when both are idle.',
  '管井引出一根除湿供水主管，分至走廊吊顶内的两台机组。至少一台需要冷水时 PLC 打开 OUT2，两台都停止时关闭。'
));
drop('valvola_tech.logic.1');
set('valvola_tech.config.1.1', L('RNW 1 e RNW 2 = OUT2 (uscita comune)', 'RNW 1 and RNW 2 = OUT2 (shared output)', 'RNW 1 与 RNW 2 = OUT2（共用输出）'));
drop('valvola_tech.config.2');

set('contatore_elf2.modes.1.summary', L(
  "Con mandata refrigerata a ~14 °C e ritorno a ~19–22 °C (ΔT negativo), il calcolatore commuta sul registro energia frigorifera, sommando l'assorbimento sia dei pavimenti sia dei 2 deumidificatori.",
  'With ~14 °C supply and ~19–22 °C return, ΔT is negative. The calculator records the cooling used by the floors and both dehumidifiers.',
  '供水约 14 °C、回水约 19–22 °C 时温差为负，仪表切换到冷量寄存器，累计地板与两台除湿机的用冷量。'
));
set('contatore_elf2.logic.1.body', L(
  "Trovandosi sul ritorno comune dopo la riunione di «Ritorno pannelli» e «Ritorno deumidificatore», l'ELF 2 misura il bilancio totale dell'alloggio senza suddividerlo per singola stanza; l'acqua sanitaria ha invece il proprio contatore volumetrico separato a ghiera blu.",
  'After the floor and RNW returns merge, ELF 2 meters the whole apartment, not individual rooms. Domestic water has a separate blue-ring volume meter.',
  '地板与除湿回水汇合后，ELF 2 计量整套公寓的总能量，不区分房间。生活用水另设蓝环水表。'
));

set('collettore_rbm.title', L('Collettore Polimerico RBM e Testine Elettrotermiche Serie 306', 'RBM polymer manifold and 306 series thermoelectric actuators', 'RBM 聚合物分水器与 306 系列电热执行器'));
set('collettore_rbm.shortTitle', L('6 · Collettore e Testine RBM', '6 · RBM manifold and actuators', '6 · RBM 分水器与执行器'));
set('collettore_rbm.subtitle', L(
  'Ripartizione idraulica ed equilibratura dei 7 anelli a pavimento',
  'Distribution and balancing of the 7 floor loops',
  '7 个地板回路的分配与平衡'
));
set('collettore_rbm.whereInHome', L(
  '📍 Una cassetta metallica zincata incassata a muro nel disimpegno: in BASSO barra di mandata con valvola ROSSA e flussometri trasparenti; in ALTO barra di ritorno con valvola BLU e testine bianche «△rbm»; tubi blu verso il pavimento.',
  '📍 One galvanised metal box recessed in the hallway wall: supply bar at the BOTTOM with a RED valve and clear flow meters; return bar at the TOP with a BLUE valve and white «△rbm» actuators; blue pipes run to the floor.',
  '📍 走廊墙内嵌一个镀锌金属箱：下方为带红色阀和透明流量计的供水集管；上方为带蓝色阀和白色「△rbm」执行器的回水集管；蓝管通往地板。'
));
set('collettore_rbm.modes.0.label', L('1 · Apertura Zona (es. Sala OUT8 → 4 testine)', '1 · Zone opening (living room: OUT8 → four heads)', '1 · 分区开启（客厅：OUT8 → 四个阀头）'));
set('collettore_rbm.modes.1.label', L('2 · Estate con Blocco Bagno (OUT9 OFF)', '2 · Summer bathroom lockout (OUT9 off)', '2 · 卫生间夏季闭锁（OUT9 断开）'));
set('collettore_rbm.modes.1.summary', L(
  "In raffrescamento estivo Domo inibisce l'uscita del Bagno (OUT9): la relativa testina resta fredda e chiusa (0 L/min), mentre aprono solo Sala e Camera.",
  'Domo disables the bathroom output OUT9 in cooling. Its head stays cold and closed (0 L/min); only the living room and bedroom may open.',
  '制冷时 Domo 禁用卫生间输出 OUT9；其阀头不发热并关闭（0 L/min）。仅客厅和卧室可开启。'
));
set('collettore_rbm.parts.0.desc', L(
  "La MANDATA è la barra INFERIORE, al contrario di molti schemi didattici: l'acqua spinta dalla pompa attraversa i misuratori trasparenti trascinando verso il basso l'indicatore rosso contro una molla tarata; ruotando la ghiera bianca si bilancia la portata di ciascun anello.",
  'Supply is the lower rail. Flow through the clear meters pushes the red indicator down against a calibrated spring. A white ring balances each loop.',
  '供水为下排集管。水流克服标定弹簧，使透明管内红色指示片下移；白色调节环用于各路平衡。'
));
set('collettore_rbm.parts.4.name', L('Ripartizione dei 7 circuiti sulle 3 uscite', 'Allocation of the 7 loops to the 3 outputs', '7 个回路在 3 路输出上的分配'));
set('collettore_rbm.parts.4.desc', L(
  'Le scritte sulle testine identificano da sinistra a destra: S, S, S, S (4 anelli Sala → OUT8), B.1 (1 anello Bagno → OUT9), C.1, C.1 (2 anelli Camera → OUT11).',
  'Labels left to right: S/S/S/S living room OUT8; B.1 bathroom OUT9; C.1/C.1 bedroom OUT11.',
  '执行器标签从左至右：S/S/S/S 客厅 OUT8，B.1 卫生间 OUT9，C.1/C.1 卧室 OUT11。'
));
set('collettore_rbm.config.0.0', L('Collettore (attacchi a sinistra)', 'Manifold (connections on the left)', '分集水器（左侧连接）'));
set('collettore_rbm.config.0.1', L(
  '7 vie: 4×Sala (OUT8) · 1×Bagno (OUT9) · 2×Camera (OUT11) (Verificato da etichette)',
  'Seven ways: four living room OUT8, one bathroom OUT9, two bedroom OUT11 (labels verified)',
  '七路：客厅四路 OUT8，卫生间一路 OUT9，卧室两路 OUT11（标签核实）'
));
drop('collettore_rbm.config.1');

set('pavimento_radiante.whereInHome', L(
  '📍 Sotto il pavimento di tutti i locali: i tubi blu che lasciano il collettore corrono a spirale sopra il pannello isolante Kilma Super Strong dentro il massetto.',
  '📍 Beneath every room: blue pipes spiral from the manifold over Kilma Super Strong insulation and are embedded in the screed.',
  '📍 各房间地板下：蓝管从分集水器引出，在 Kilma Super Strong 保温板上螺旋铺设，埋入填充层。'
));
set('pavimento_radiante.logic.0.title', L('Isteresi di 1,0 °C su tutte le 3 zone', '1 °C hysteresis in all three zones', '三个分区均有 1 °C 回差'));
set('pavimento_radiante.logic.1.title', L('Perché il Bagno ha «Attiva in Estate = No»', 'Why the bathroom is disabled in summer', '为什么卫生间夏季停用地板制冷'));
set('pavimento_radiante.config.0.0', L('Setpoint (Inverno / Estate)', 'Targets (winter / summer)', '设定（冬／夏）'));
set('pavimento_radiante.config.0.1', L(
  'Sala: 21,5 / 23,5 °C · Camera: 21,5 / 25,0 °C · Bagno: 21,5 °C (Estate No)',
  'Living room 21.5/23.5 °C · bedroom 21.5/25 °C · bathroom 21.5 °C (summer off)',
  '客厅 21.5／23.5 °C · 卧室 21.5／25 °C · 卫生间 21.5 °C（夏季关）'
));
drop('pavimento_radiante.config.1');

set('deumidificatore_rnw.title', L('Deumidificatore Isotermico Canalizzato RDZ RNW 411 (2 Unità)', 'RDZ RNW 411 ducted isothermal dehumidifier (2 units)', 'RDZ RNW 411 风管式等温除湿机（2 台）'));
set('deumidificatore_rnw.whereInHome', L(
  "📍 Nel controsoffitto del disimpegno, dietro due botole d'ispezione: casse orizzontali zincate collegate alle griglie di ripresa e alle bocchette di mandata di Sala e Camera.",
  '📍 In the hallway false ceiling, behind two inspection hatches: horizontal galvanised units connected to the return grilles and to the living-room and bedroom supply outlets.',
  '📍 走廊吊顶内两个检修口后：卧式镀锌机组，连接回风格栅以及客厅和卧室的送风口。'
));
set('deumidificatore_rnw.logic.0.title', L('Due macchine, due zone: giorno e notte', 'Two units, two zones: day and night', '两台机组，两个分区：日间与夜间'));
set('deumidificatore_rnw.logic.0.body', L(
  "RNW 1 segue la zona giorno (display EPJgraph in Sala) e RNW 2 la zona notte (sonda 503 della Camera). Entrambe hanno setpoint 59% UR / 27 °C (riaccensione >61% UR o >28 °C): ogni macchina parte solo quando la propria zona lo richiede, mentre la valvola Cool nel cavedio si apre per entrambe.",
  'RNW 1 follows the day zone (EPJgraph display in the living room) and RNW 2 the night zone (bedroom 503 sensor). Both are set to 59% RH / 27 °C (restart >61% RH or >28 °C): each unit starts only when its own zone calls, while the Cool valve in the shaft opens for both.',
  'RNW 1 跟随日间区（客厅 EPJgraph 显示屏），RNW 2 跟随夜间区（卧室 503 传感器）。两台均设 59% RH / 27 °C（>61% RH 或 >28 °C 重启）：每台仅在本区请求时启动，管井中的 Cool 阀为两台共用。'
));
set('deumidificatore_rnw.logic.1.body', L(
  "Sotto 185 l/h d'acqua il condensatore/batterie non smaltiscono il calore del compressore facendo intervenire l'alta pressione (HP). I canali degli RNW lavorano in ricircolo interno agli ambienti e sono completamente separati dalle bocchette di estrazione VMC e dalla cappa cucina.",
  'Below 185 L/h the water circuit cannot remove compressor heat adequately and high-pressure protection trips. RNW ducts recirculate indoor air, independently of the bathroom extract and the kitchen hood.',
  '流量低于 185 L/h 时，水路无法充分带走压缩机热量，高压保护动作。RNW 风管循环室内空气，与卫生间排风和厨房油烟机相互独立。'
));
set('deumidificatore_rnw.config.0', [
  L('RNW 1 (Zona Giorno · Sala)', 'RNW 1 (day zone · living room)', 'RNW 1（日间区 · 客厅）'),
  L('Deum OUT3 (59% UR, diff. 2%) · Int OUT10 (27 °C, diff. 1 °C) · Valvola Cool OUT2 · Ritardo 60 s', 'Dehum OUT3 (59% RH, diff. 2%) · Boost OUT10 (27 °C, diff. 1 °C) · Cool valve OUT2 · 60 s delay', '除湿 OUT3（59% RH，回差 2%）· 补充 OUT10（27 °C，回差 1 °C）· 冷水阀 OUT2 · 延时 60 秒')
]);
set('deumidificatore_rnw.config.1', [
  L('RNW 2 (Zona Notte · Camera)', 'RNW 2 (night zone · bedroom)', 'RNW 2（夜间区 · 卧室）'),
  L('Deum OUT4 (59% UR, diff. 2%) · Int OUT5 (27 °C, diff. 1 °C) · Valvola Cool OUT2 · Ritardo 60 s', 'Dehum OUT4 (59% RH, diff. 2%) · Boost OUT5 (27 °C, diff. 1 °C) · Cool valve OUT2 · 60 s delay', '除湿 OUT4（59% RH，回差 2%）· 补充 OUT5（27 °C，回差 1 °C）· 冷水阀 OUT2 · 延时 60 秒')
]);
drop('deumidificatore_rnw.config.2');

set('plc_evco.title', L('Controllore PLC EVCO c-pro 3 giga con Logica Ulteria Domo', 'EVCO c-pro 3 giga PLC with Ulteria Domo logic', '运行 Ulteria Domo 逻辑的 EVCO c-pro 3 giga PLC'));
set('plc_evco.shortTitle', L('10 · PLC EVCO Domo', '10 · EVCO Domo PLC', '10 · EVCO Domo PLC'));
set('plc_evco.subtitle', L(
  'Unità DIN programmabile PLUS AO 43 I/O collegata in CANbus al display EPJgraph e alimentata a 230 VAC',
  'Programmable DIN unit PLUS AO, 43 I/O, linked to the EPJgraph display over CAN and powered at 230 V AC.',
  '可编程 DIN 控制器 PLUS AO 43 点，经 CAN 连接 EPJgraph 显示屏，供电 230 V AC。'
));
set('plc_evco.whereInHome', L(
  '📍 Dentro una scatola da incasso a parete: modulo bianco largo 10 unità DIN con fascia frontale nera «EVCO c-pro 3», 5 LED a sinistra, morsetti neri a vite sopra e connettore verde CAN/RS485 in basso a sinistra.',
  '📍 In a recessed wall box: white 10-module DIN unit, black EVCO c-pro 3 fascia, five LEDs on the left, black screw terminals above and green CAN/RS-485 plug at lower left.',
  '📍 墙内暗装盒中：白色 10 模位 DIN 设备，黑色 EVCO c-pro 3 面板，左侧五灯，上部黑色螺钉端子，左下绿色 CAN／RS-485 插头。'
));
set('plc_evco.modes.0.label', L('1 · Mappa Uscite (PLUS AO · 43 punti)', '1 · Output map (PLUS AO · 43 points)', '1 · 输出分配（PLUS AO · 43 点）'));
set('plc_evco.modes.0.summary', L(
  'Doppia fila superiore NO1..NO14: cablate OUT1 (Pompa, 60 s), OUT2 (Valvola Cool), OUT3 (RNW1 Deum), OUT4 (RNW2 Deum), OUT5 (RNW2 Int), OUT8 (Sala, 4 testine), OUT9 (Bagno, 1 testina), OUT10 (RNW1 Int), OUT11 (Camera, 2 testine) + porta A1/B1 Slave 62.',
  'Upper double row NO1–NO14: OUT1 pump (60 s), 2 Cool valve, 3 RNW1 dry, 4 RNW2 dry, 5 RNW2 boost, 8 living room (4 heads), 9 bathroom (1 head), 10 RNW1 boost, 11 bedroom (2 heads). A1/B1 is slave 62.',
  '上部双排 NO1–NO14：OUT1 水泵（60 秒）、2 冷水阀、3 RNW1 除湿、4 RNW2 除湿、5 RNW2 补充、8 客厅四阀头、9 卫生间一阀头、10 RNW1 补充、11 卧室两阀头。A1/B1 为从站 62。'
));
drop('plc_evco.modes.1');
set('plc_evco.modes.2.label', L('2 · Algoritmi Firmware Domo (Inverno vs Estate)', '2 · Domo firmware logic (winter / summer)', '2 · Domo 固件逻辑（冬／夏）'));
set('plc_evco.modes.2.summary', L(
  'Combina fasce orarie dei gruppi (Giorno/Notte/Ferie), isteresi 1 °C sulle stanze, curva climatica invernale 42→30 °C, taglio estivo del bagno, limite anticondensa da rugiada e doppio consenso indipendente (UR + Temp) verso i 2 RNW.',
  'Combines day/night/holiday schedules, 1 °C zone hysteresis, a 42→30 °C winter curve, summer bathroom lockout, dew-point protection and independent RH/temperature requests for the two RNW units.',
  '结合日间／夜间／假期时段、分区 1 °C 回差、冬季 42→30 °C 曲线、夏季卫生间闭锁、露点保护及两台 RNW 独立的湿度／温度请求。'
));
set('plc_evco.parts.0.desc', L(
  'Il controllore riceve direttamente 230 VAC dal fusibile F3.3 (ramo Q3), senza passare dal trasformatore 24 V. I LED a sinistra indicano alimentazione (ON), programma in esecuzione (RUN), anomalie (⚠) e traffico CAN.',
  'The controller takes 230 V AC directly from fuse F3.3 (Q3 branch), bypassing the 24 V transformer. The LEDs on the left show power (ON), program running (RUN), faults (⚠) and CAN traffic.',
  '控制器直接从 F3.3 保险丝（Q3 支路）取 230 V AC，不经 24 V 变压器。左侧 LED 显示电源（ON）、程序运行（RUN）、故障（⚠）和 CAN 通信。'
));
set('plc_evco.parts.1.desc', L(
  'È il cuore informatico del controllore: 1) CAN+/CAN- collega il PLC al pannello EPJgraph (con micro-switch terminazione CANLT); 2) A1/B1 è la porta Modbus Slave (indirizzo 62, 9600 8N2 verso il centralizzato); 3) A2/B2 è la porta Modbus Master che interroga a 19200 8N1 le 2 sonde 503.',
  'The communication core: CAN links the PLC and the EPJgraph (CANLT termination switch). A1/B1 is the building slave port 62, 9600 8N2. A2/B2 is the 19200 8N1 master that polls the 2 503 sensors.',
  '通信核心：CAN 连接 PLC 与 EPJgraph（CANLT 终端开关）。A1/B1 为楼栋从站端口 62，9600 8N2。A2/B2 为 19200 8N1 主站，轮询 2 个 503 探头。'
));
set('plc_evco.parts.3.name', L('Relè elettromeccanici superiori (14 uscite)', 'Upper electromechanical relays (14 outputs)', '上部机电继电器（14 路）'));
set('plc_evco.parts.3.desc', L(
  'Contatti puliti NA/NC isolati fino a 250 VAC: ogni uscita ha un compito fisso, per esempio OUT8 apre le 4 testine della Sala e OUT4 avvia la deumidificazione di RNW 2.',
  'Isolated potential-free NO/NC contacts rated up to 250 V AC. Each output has a fixed job: OUT8 opens the four living-room heads and OUT4 starts RNW 2 dehumidification.',
  '隔离的无源常开／常闭接点，最高 250 V AC。每路输出任务固定：OUT8 打开客厅四个阀头，OUT4 启动 RNW 2 除湿。'
));
set('plc_evco.logic.0.title', L('Corrispondenza tra morsetti cablati e configurazione display', 'Wired terminals match the display configuration', '已接线端子与显示屏配置一致'));
set('plc_evco.logic.0.body', L(
  'In questo esempio hanno fili i morsetti 1, 2, 3, 4, 5, 8, 9, 10 e 11; restano liberi 6, 7 e 12–14. Ogni uscita configurata sul display corrisponde a un morsetto cablato.',
  'In this example terminals 1, 2, 3, 4, 5, 8, 9, 10 and 11 are wired; 6, 7 and 12–14 are spare. Every output configured on the display matches a wired terminal.',
  '本例中端子 1、2、3、4、5、8、9、10、11 已接线；6、7 及 12–14 为备用。显示屏上配置的每路输出都对应一个已接线端子。'
));
set('plc_evco.logic.1.title', L('Distinzione tra i due bus RS-485 (Slave 62 vs Master sonde)', 'Two separate RS-485 buses: slave 62 and sensor master', '两条独立 RS-485：从站 62 与探头主站'));
set('plc_evco.config.0', [
  L('PLC («DOMO 43»)', 'PLC (“DOMO 43”)', 'PLC（“DOMO 43”）'),
  L('EVCO c-pro 3 giga PLUS AO (EPG9BXP, 43 I/O) · Uscite: 1,2,3,4,5,8,9,10,11 · Slave 62 su A1/B1', 'EVCO c-pro 3 giga PLUS AO (EPG9BXP, 43 I/O) · Outputs: 1,2,3,4,5,8,9,10,11 · Slave 62 on A1/B1', 'EVCO c-pro 3 giga PLUS AO（EPG9BXP，43 I/O）· 输出：1,2,3,4,5,8,9,10,11 · A1/B1 从站 62')
]);
drop('plc_evco.config.1');
set('plc_evco.config.2', [
  L('Rete CAN', 'CAN network', 'CAN 网络'),
  L('Doppino CAN+ / CAN- tra PLC e pannello grafico EPJgraph', 'CAN+ / CAN- pair between the PLC and the EPJgraph display', 'PLC 与 EPJgraph 图形面板之间的 CAN+ / CAN- 双绞线')
]);

set('pannello_epj_sonde.subtitle', L(
  "Acquisizione di temperatura, umidità relativa e punto di rugiada nelle 3 zone e interfaccia unica dell'impianto",
  'Temperature, relative humidity and dew point for the three zones; one interface for the whole system',
  '三个分区的温度、相对湿度与露点；全系统共用一个界面'
));
set('pannello_epj_sonde.whereInHome', L(
  '📍 In Sala a parete trovi lo schermo grafico blu retroilluminato (EPJgraph); in Camera e in Bagno trovi un modulo nero con feritoie dentro la placca BTicino Living Now.',
  '📍 The living room has the blue-backlit EPJgraph on the wall. The bedroom and bathroom have a vented black module in a BTicino Living Now plate.',
  '📍 客厅墙上为蓝色背光 EPJgraph。卧室和卫生间在 BTicino Living Now 面板内装有带通风孔的黑色模块。'
));
set('pannello_epj_sonde.modes.0.label', L('1 · Pannello EPJgraph su CANbus', '1 · EPJgraph on CAN', '1 · CAN 上的 EPJgraph'));
set('pannello_epj_sonde.modes.0.summary', L(
  "Il display grafico in Sala (nodo CAN 99) si collega via CAN+/CAN- al PLC: mostra l'interfaccia completa dell'impianto e invia sempre T e UR della Sala.",
  'The living-room display (CAN node 99) links to the PLC via CAN+/CAN−. It shows the full system interface and keeps reporting living-room temperature/RH.',
  '客厅显示屏为 CAN 节点 99，经 CAN+/CAN− 连接 PLC。显示完整的系统界面，并持续上报客厅温湿度。'
));
set('pannello_epj_sonde.parts.1.desc', L(
  'Evita una sonda separata in soggiorno: i trasduttori interni misurano temperatura e umidità della Sala e le pubblicano direttamente sulla rete CANbus per comandare OUT8 (4 anelli S,S,S,S).',
  'No separate living-room probe is needed. The display publishes its temperature and humidity on CAN to control the four S loops via OUT8.',
  '客厅无需单独探头。显示屏将温湿度发布到 CAN，经 OUT8 控制四个 S 回路。'
));
set('pannello_epj_sonde.logic.0.body', L(
  "Più l'aria è calda e carica di umidità, più alta è la temperatura di rugiada (con la formula di Magnus: a 26 °C e 65% UR la rugiada sale a ~18,9 °C; se gli RNW 411 asciugano al 59% UR scende a ~17,4 °C). Domo tiene conto della rugiada delle zone attive nel regolare l'apporto di primaria fredda alla mandata pannelli.",
  'The warmer and more humid the air, the higher the dew point (Magnus formula: at 26 °C and 65% RH it reaches ~18.9 °C; if the RNW 411 units dry the air to 59% RH it falls to ~17.4 °C). Domo uses the dew point of the active zones when it adjusts the cold primary water to the floor supply.',
  '空气越热越潮湿，露点越高（Magnus 公式：26 °C、65% RH 时约 18.9 °C；RNW 411 除湿至 59% RH 时降至约 17.4 °C）。Domo 在调节地板供水的一次冷水时会考虑活动分区的露点。'
));
set('pannello_epj_sonde.logic.1.title', L('Indirizzi logici delle 2 sonde Modbus', 'Addresses of the two Modbus sensors', '两个 Modbus 探头的地址'));
set('pannello_epj_sonde.logic.1.body', L(
  'Il PLC interroga le sonde dalla porta Master A2/B2: Modbus 1 = Camera e Modbus 2 = Bagno. Ogni sonda ha un indirizzo unico impostato con i 4 DIP-switch.',
  'The PLC polls the sensors from its A2/B2 master port: Modbus 1 = bedroom, Modbus 2 = bathroom. Each sensor has a unique address set with its 4 DIP switches.',
  'PLC 通过 A2/B2 主站端口轮询探头：Modbus 1 = 卧室，Modbus 2 = 卫生间。每个探头通过 4 位拨码开关设置唯一地址。'
));
set('pannello_epj_sonde.config.0', [
  L('Zona 1 (Sala)', 'Zone 1 (living room)', '分区 1（客厅）'),
  L('Sensore integrato display EPJgraph su CANbus · Gruppo Giorno · Uscita OUT8', 'EPJgraph built-in sensor via CAN · day group · OUT8', 'EPJgraph 内置探头，经 CAN · 日间组 · OUT8')
]);
set('pannello_epj_sonde.config.1', [
  L('Sonde su RS-485 A2/B2 (19200 8N1)', 'Sensors on RS-485 A2/B2 (19200 8N1)', 'RS-485 A2/B2 探头（19200 8N1）'),
  L('Indirizzo 1: Camera (Notte, OUT11) · Indirizzo 2: Bagno (Giorno, OUT9)', 'Address 1: bedroom (night, OUT11) · address 2: bathroom (day, OUT9)', '地址 1：卧室（夜间，OUT11）· 地址 2：卫生间（日间，OUT9）')
]);
drop('pannello_epj_sonde.config.2');

set('quadro_qea.modes.0.summary', L(
  'Q3 (10 A, 30 mA Tipo A) alimenta due sottorami protetti da fusibili: F3.3 (2A gG) porta 230 V al PLC EVCO e agli attuatori 230 V; F3.1 (4A gG) alimenta il trasformatore TR3 (100 VA) che tramite F3.2 genera i 24 V sicuri per le sonde 503.',
  'Q3 (10 A, 30 mA type A) feeds two fused sub-branches: F3.3 (2 A gG) supplies 230 V to the EVCO PLC and the 230 V actuators; F3.1 (4 A gG) feeds the TR3 transformer (100 VA), which through F3.2 provides safe 24 V for the 503 sensors.',
  'Q3（10 A，30 mA A 型）为两条带熔断器的支路供电：F3.3（2 A gG）向 EVCO PLC 和 230 V 执行器供 230 V；F3.1（4 A gG）为 TR3 变压器（100 VA）供电，经 F3.2 为 503 探头提供安全 24 V。'
));
set('quadro_qea.logic.0.body', L(
  'Sia la testina nel cavedio sia le testine fotografate sul collettore RBM riportano esplicitamente la marcatura «230 V, 2,5 W». I relè meccanici del PLC EVCO hanno contatti liberi da potenziale (fino a 250 VAC): possono quindi commutare una fase a 230 V per le testine mentre le sonde ambiente usano i 24 V di TR3.',
  'Both the actuator in the shaft and those photographed on the RBM manifold are clearly marked "230 V, 2.5 W". The mechanical relays of the EVCO PLC have volt-free contacts (up to 250 VAC), so they can switch a 230 V phase for the actuators while the room sensors use the 24 V from TR3.',
  '管井中的执行器和 RBM 分水器上拍到的执行器均明确标有“230 V, 2.5 W”。EVCO PLC 的机械继电器为无源触点（最高 250 VAC），因此可为执行器切换 230 V 相线，而房间探头使用 TR3 的 24 V。'
));
set('quadro_qea.modes.1.summary', L(
  'Q4 (10 A, 30 mA Tipo A, cavi 2,5 mm²) fornisce la potenza 230 V a compressori e ventilatori degli RNW 411, completamente distinta dai fili di consenso a contatto pulito che arrivano dai relè del PLC.',
  'Q4 (10 A, 30 mA type A, 2.5 mm² cable) supplies 230 V to the RNW 411 fans and compressors. This is separate from the dry-contact signal wiring from the PLC relays.',
  'Q4（10 A，30 mA A 型，2.5 mm² 电缆）向 RNW 411 风机和压缩机供 230 V，与 PLC 继电器的干接点信号线路分开。'
));
set('quadro_qea.logic.1.body', L(
  "Lo schema unifilare del quadro certifica l'unica partenza protetta Q4 («Deumidificatore», linea 2,5 mm² LSZH), senza dettagliare la scatola di ripartizione verso le due unità RNW.",
  'The single-line diagram confirms one protected Q4 dehumidifier feeder (2.5 mm² LSZH) but does not detail the junction box splitting it to the two RNW units.',
  '单线图确认 Q4 仅引出一条受保护的除湿机馈线（2.5 mm² 低烟无卤），未详示如何在接线盒分至两台 RNW。'
));

const TAG_MAP = { COL13: 'COL', COL14: 'COL', Z13: 'Z', Z14: 'Z', PLC13: 'PLC', PLC14: 'PLC', RNW13: 'RNW1', 'RNW14-1': 'RNW1', 'RNW14-2': 'RNW2' };
for (const m of Object.values(machines)) {
  if (Array.isArray(m.tags)) m.tags = [...new Set(m.tags.map(t => TAG_MAP[t] ?? t))];
}
for (const path of drops.sort((a, b) => Number(b.split('.').at(-1)) - Number(a.split('.').at(-1)))) {
  const [o, k] = at(path);
  o.splice(Number(k), 1);
}
machines.deumidificatore_rnw.tags = [...new Set([...machines.deumidificatore_rnw.tags, 'RNW2'])];

const guide = {
  intro: L(
    "Questa guida interattiva ricostruisce il funzionamento fisico, idraulico, aeraulico, elettrico e informatico dell'impianto di climatizzazione di un appartamento tipo su un solo piano, con un collettore, un PLC e due deumidificatori. L'esempio deriva dal rilievo di un appartamento reale del condominio (morsettiere, schermate del PLC, tavole meccaniche/elettriche e manuali costruttori).",
    'This interactive guide reconstructs the physical, hydraulic, air, electrical and digital operation of the HVAC system of a typical single-floor apartment, with one manifold, one PLC and two dehumidifiers. The example is derived from the survey of a real apartment in the building (terminal blocks, PLC screens, mechanical/electrical drawings and manufacturer manuals).',
    '本交互指南重建了典型单层公寓暖通系统的物理、水力、风路、电气和数字运行方式，该公寓配有一个分水器、一台 PLC 和两台除湿机。示例源自对楼内一套真实公寓的勘测（端子排、PLC 屏幕、暖通/电气图纸和厂家手册）。'
  ),
  levels: [
    [
      L('Rilevato su un appartamento reale', 'Surveyed on a real apartment', '在真实公寓中勘测'),
      L(
        'Ingresso idraulico dal modulo d\'utenza; 4 attacchi inferiori nel cavedio; contatore ELF 2 sul ritorno; 7 anelli (4×Sala OUT8, 1×Bagno OUT9, 2×Camera OUT11); esclusione estiva del bagno; soglie e uscite di RNW 1 (OUT3/OUT10); CANbus tra EPJgraph e PLC; porta Slave 62 (A1/B1) e porta Master 19200 (A2/B2).',
        'Water supply from the apartment module; 4 lower connections in the shaft; ELF 2 meter on the return; 7 loops (4×Living OUT8, 1×Bathroom OUT9, 2×Bedroom OUT11); summer bathroom exclusion; thresholds and outputs of RNW 1 (OUT3/OUT10); CANbus between EPJgraph and PLC; Slave 62 port (A1/B1) and 19200 Master port (A2/B2).',
        '户用模块供水；管井下部 4 个接口；回水上的 ELF 2 热量表；7 个回路（4×客厅 OUT8、1×卫生间 OUT9、2×卧室 OUT11）；夏季卫生间排除；RNW 1 的阈值与输出（OUT3/OUT10）；EPJgraph 与 PLC 之间的 CAN 总线；从站 62 端口（A1/B1）与 19200 主站端口（A2/B2）。'
      )
    ],
    [
      'Documentato dai manuali costruttori',
      "Ciclo interno a 4 fluidi e soglie acqua ≤23 / >24 °C dell'RDZ RNW 411; autotrasformatore 200/300 m³/h; funzionamento a cera PTC delle testine RBM 306.00.02 e SAUTER AXT; misura induttiva + Pt500 dell'Apator ELF 2; registri 1000–1047 delle sonde NewtOhm SND-mTH."
    ],
    [
      L('Ipotesi dell\'esempio da verificare caso per caso', 'Example assumptions to check case by case', '需逐户核实的示例假设'),
      L(
        "1) Le uscite di RNW 2 (OUT4 Deumidifica, OUT5 Integrazione) sono illustrative: ogni appartamento può usare morsetti diversi; 2) La divisione RNW 1 zona giorno / RNW 2 zona notte e le soglie 59% UR / 27 °C vanno lette sul display di ciascun impianto; 3) Negli appartamenti con un solo deumidificatore RNW 2 e le uscite OUT4/OUT5 non sono presenti.",
        '1) The RNW 2 outputs (OUT4 Dehumidify, OUT5 Boost) are illustrative: each apartment may use different terminals; 2) The RNW 1 day zone / RNW 2 night zone split and the 59% RH / 27 °C thresholds must be read on each system display; 3) In apartments with a single dehumidifier, RNW 2 and outputs OUT4/OUT5 are absent.',
        '1) RNW 2 的输出（OUT4 除湿、OUT5 补充）仅为示意：各户可能使用不同端子；2) RNW 1 日间区 / RNW 2 夜间区的划分及 59% RH / 27 °C 阈值需在各户显示屏上读取；3) 只有一台除湿机的公寓没有 RNW 2 及 OUT4/OUT5。'
      )
    ]
  ]
};

const simulatorPresets = [
  { ...base.simulatorPresets.find(p => p.id === 'winter_cold') },
  { id: 'summer_iso', label: '☀ Estate umida (Deumidifica isotermica)', season: 'summer', tExt: 29.0, tWaterIn: 14.5, p13Temp: 24.8, p13Rh: 63, p14Temp: 24.2, p14Rh: 54 },
  { id: 'summer_notte_only', label: L('🔍 Caso studio: umido solo in Camera (62% UR)', '🔍 Case study: humid bedroom only (62% RH)', '🔍 案例：仅卧室潮湿（62% RH）'), season: 'summer', tExt: 27.0, tWaterIn: 15.0, p13Temp: 23.0, p13Rh: 52, p14Temp: 23.6, p14Rh: 62 },
  { id: 'summer_peak', label: L('☀+ Picco afoso estivo (2 RNW + Integrazione)', '☀+ Sultry summer peak (2 RNW + boost)', '☀+ 夏季闷热高峰（2 台 RNW + 补充）'), season: 'summer', tExt: 34.0, tWaterIn: 14.0, p13Temp: 28.4, p13Rh: 65, p14Temp: 28.0, p14Rh: 66 },
  { ...base.simulatorPresets.find(p => p.id === 'water_warm_fault') }
];

export const SINGLE_CONTENT = {
  ...base,
  title: L(
    'Impianto Appartamento tipo · Piano singolo — Architettura a Blocchi e Drill-Down',
    'Typical apartment system · Single floor — Block architecture and drill-down',
    '典型公寓系统 · 单层 — 模块架构与逐级深入'
  ),
  ui,
  steps,
  tags,
  machines,
  guide,
  simulatorPresets
};
