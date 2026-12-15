import {VIRTUAL_REAGENTS, type VirtualReagent} from './reagents';

export type Discipline = 'Fizika' | 'Kimyo' | 'Biologiya' | 'Astronomiya';

export type Difficulty = "Boshlang'ich" | "O'rta" | 'Murakkab';

export type SimulationKind =
  | 'circuit'
  | 'pendulum'
  | 'prism'
  | 'titration'
  | 'reactionRate'
  | 'electrolysis'
  | 'microscopy'
  | 'bohrEffect'
  | 'photosynthesis'
  | 'keplerOrbit'
  | 'spectroscopy'
  | 'telescope'
  | 'mixture';

export type RuleStepAction =
  | 'prepare_equipment'
  | 'select_reagent'
  | 'adjust_parameter'
  | 'record_observation';

export interface ExperimentRuleStep {
  id: string;
  actionType: RuleStepAction;
  title: string;
  instruction: string;
  wrongOrderExplanation: string;
}

export interface Experiment {
  id: string;
  code: string;
  title: string;
  discipline: Discipline;
  subtopic: string;
  difficulty: Difficulty;
  durationMinutes: number;
  equipment: string[];
  allowedReagentIds: string[];
  summary: string;
  formula: string;
  steps: string[];
  imageUrl?: string;
  simulationKind: SimulationKind;
}

export const HERO_LAB_IMAGE = '/src/assets/images/hero_virtual_lab_1797334298494.jpg';

export const DISCIPLINES: Discipline[] = [
  'Fizika',
  'Kimyo',
  'Biologiya',
  'Astronomiya',
];

export const DIFFICULTIES: Difficulty[] = [
  "Boshlang'ich",
  "O'rta",
  'Murakkab',
];

export const EXPERIMENTS: Experiment[] = [
  {
    id: 'ohm-qonuni',
    code: '01',
    title: 'Zanjirning bir qismi uchun Om qonunini tekshirish',
    discipline: 'Fizika',
    subtopic: 'Elektrodinamika',
    difficulty: "Boshlang'ich",
    durationMinutes: 20,
    equipment: [
      'Raqamli voltmetr (0–30 V)',
      'Analog ampermetr (0–10 A)',
      'Siljuvchi reostat (15 Ω)',
      "O'zgarmas tok manbai",
      "Mis g'altak va ulash simlari",
    ],
    allowedReagentIds: ['copper-wire', 'nichrome-wire'],
    summary:
      "Kuchlanish va qarshilik o'zgarganda tok kuchining chiziqli bog'lanishini virtual o'lchov asboblari yordamida aniqlash.",
    formula: 'I = U / R',
    steps: [
      "Tok manbai, ampermetr, reostat va rezistorni ketma-ket ulang, voltmetrni esa parallel tutashtiring.",
      "Reostat qarshiligini o'zgartirib, kamida 5 xil kuchlanish qiymatida tok kuchini qayd eting.",
      "Olingan I(U) grafikning og'ish burchagidan o'tkazgich qarshiligini hisoblang.",
    ],
    imageUrl: '/src/assets/images/exp_physics_circuit_1797334298864.jpg',
    simulationKind: 'circuit',
  },
  {
    id: 'kislota-asos-titrlash',
    code: '02',
    title: 'Kislota-asosli titrlash va ekvivalent nuqtani aniqlash',
    discipline: 'Kimyo',
    subtopic: 'Analitik kimyo',
    difficulty: "O'rta",
    durationMinutes: 30,
    equipment: [
      'Shisha byuretka (50 ml)',
      'Erlenmeyer kolbasi (250 ml)',
      'Raqamli pH-metr va elektrod',
      'Magnitli aralashtirgich',
      'NaOH (0.1 M) va fenolftalein',
    ],
    allowedReagentIds: ['hcl-01m', 'naoh-01m', 'phenolphthalein', 'h2o-distilled'],
    summary:
      "Noma'lum konsentratsiyali xlorid kislota eritmasini ishqor bilan titrlab, pH egri chizig'i orqali neytrallanish nuqtasini topish.",
    formula: 'C₁ · V₁ = C₂ · V₂',
    steps: [
      "Kolbaga 25 ml HCl eritmasi quying va 2 tomchi indikator qo'shing.",
      "Byuretkadan 0.1 M NaOH eritmasini asta-sekin tomchilatib, pH ko'rsatkichini kuzating.",
      "pH keskin sakrash bergan ekvivalent hajmni aniqlab, kislota konsentratsiyasini hisoblang.",
    ],
    imageUrl: '/src/assets/images/exp_chemistry_titration_1797334296935.jpg',
    simulationKind: 'titration',
  },
  {
    id: 'osimlik-hujayrasi-mikroskopiya',
    code: '03',
    title: "O'simlik hujayrasi tuzilishi va plazmoliz hodisasi",
    discipline: 'Biologiya',
    subtopic: 'Sitologiya',
    difficulty: "Boshlang'ich",
    durationMinutes: 25,
    equipment: [
      'Optik mikroskop (40×–400×)',
      'Buyum va qoplagich oynalar',
      'Piyoz po‘sti namunasi',
      'NaCl eritmasi (10%) va pipetka',
      'Yoritish diafragmasi',
    ],
    allowedReagentIds: ['onion-epidermis', 'h2o-distilled', 'nacl-2pct', 'nacl-10pct'],
    summary:
      "Turli kattalashtirish darajalarida hujayra qobig'i, vakuola va yadroni kuzatish hamda osmotik bosim ta'sirini o'rganish.",
    formula: 'Π = i · M · R · T',
    steps: [
      "Preparatni predmet stolchasiga o'rnatib, 40× obyektivda umumiy ko'rinishni fokuslang.",
      "100× va 400× kattalashtirishga o'tib, mikrovint yordamida hujayra chegaralarini aniqlashtiring.",
      "Tuz eritmasi qo'shilganda sitoplazmaning qobiqdan ajralish jarayonini solishtiring.",
    ],
    imageUrl: '/src/assets/images/exp_biology_microscopy_1797334298960.jpg',
    simulationKind: 'microscopy',
  },
  {
    id: 'kepler-orbital-qonunlari',
    code: '04',
    title: "Kepler qonunlari va sayyoralarning ellipssimon harakati",
    discipline: 'Astronomiya',
    subtopic: 'Osmon mexanikasi',
    difficulty: 'Murakkab',
    durationMinutes: 40,
    equipment: [
      'Virtual orbital simulyator',
      'Sekundomer va sektor o‘lchagich',
      'Vektor tezlik datchigi',
      'Ekssentrisitet kalibratori',
    ],
    allowedReagentIds: ['planetary-silicate', 'hydrogen-lamp'],
    summary:
      "Elliptik orbitaning ekssentrisiteti va katta yarim o'qi o'zgarganda sayyora tezligi hamda aylanish davrining bog'liqligini modellashtirish.",
    formula: 'T² = a³  (Quyosh tizimida)',
    steps: [
      "Katta yarim o'q (a) va ekssentrisitet (e) parametrlarini tanlang.",
      "Perigeliy va afeliy nuqtalaridagi chiziqli tezliklarni taqqoslang.",
      "Teng vaqt oraliqlarida radius-vektor chizadigan yuzalar tengligini tekshiring.",
    ],
    imageUrl: '/src/assets/images/exp_astronomy_optics_1797334297939.jpg',
    simulationKind: 'keplerOrbit',
  },
  {
    id: 'matematik-mayatnik',
    code: '05',
    title: 'Matematik mayatnik yordamida erkin tushish tezlanishini topish',
    discipline: 'Fizika',
    subtopic: 'Mexanik tebranishlar',
    difficulty: "Boshlang'ich",
    durationMinutes: 15,
    equipment: [
      'Shtativ va cho‘zilmas ip',
      'Kichik metall sharcha',
      'Millimetrli chizg‘ich',
      'Elektron sekundomer',
    ],
    allowedReagentIds: ['steel-bob', 'copper-wire'],
    summary:
      "Ip uzunligi va og'ish burchagiga bog'liq holda mayatnikning tebranish davrini o'lchab, mahalliy g qiymatini hisoblash.",
    formula: 'T = 2π √(L / g)',
    steps: [
      "Ip uzunligini 0.5 m dan 2.0 m gacha bosqichma-bosqich sozlang.",
      "Sharchani kichik burchakka og'dirib, 10 ta to'liq tebranish vaqtini o'lchang.",
      "T² ning L ga bog'liqlik grafigi orqali g = 4π²L / T² qiymatini aniqlang.",
    ],
    simulationKind: 'pendulum',
  },
  {
    id: 'yoruglik-dispersiyasi',
    code: '06',
    title: "Uchburchakli shisha prizmada yorug'lik sinishi va dispersiya",
    discipline: 'Fizika',
    subtopic: 'Geometrik optika',
    difficulty: "O'rta",
    durationMinutes: 25,
    equipment: [
      'Kvarz va flint shisha prizma',
      'Kollimatsiyalangan nur manbai',
      'Goniometr (burchak o‘lchagich)',
      'Spektral ekran',
    ],
    allowedReagentIds: ['crown-glass', 'flint-glass'],
    summary:
      "Tushish burchagi va prizma sindirish ko'rsatkichi o'zgarganda oq nurning spektrga ajralishi hamda og'ish burchagini o'rganish.",
    formula: 'n₁ · sin(α₁) = n₂ · sin(α₂)',
    steps: [
      "Prizma materialining sindirish ko'rsatkichini (n) tanlang.",
      "Tushish burchagini 20° dan 75° gacha o'zgartirib, minimal og'ish burchagini toping.",
      "Qizil (700 nm) va binafsha (400 nm) nurlarning chiqish burchaklari farqini qayd eting.",
    ],
    simulationKind: 'prism',
  },
  {
    id: 'reaksiya-tezligi',
    code: '07',
    title: 'Harorat va konsentratsiyaning kimyoviy reaksiya tezligiga ta’siri',
    discipline: 'Kimyo',
    subtopic: 'Kimyoviy kinetika',
    difficulty: "O'rta",
    durationMinutes: 25,
    equipment: [
      'Termostatli reaktor idish',
      'Konsentratsiya dozatori',
      'Harorat datchigi (20–90 °C)',
      'Raqamli taymer va gaz byuretkasi',
    ],
    allowedReagentIds: ['na2s2o3', 'hcl-01m', 'h2o-distilled'],
    summary:
      "Arrenius tenglamasi asosida harorat va boshlang'ich modda konsentratsiyasi oshganda mahsulot hosil bo'lish tezligini o'lchash.",
    formula: 'v = k · [A]ⁿ · e^(-Eₐ / RT)',
    steps: [
      "Boshlang'ich reaksiya haroratini 25 °C da belgilab, vaqt birligida ajralgan gaz hajmini o'lchang.",
      "Haroratni 10 °C ga oshirib, Vant-Goff qoidasiga ko'ra tezlik ortishini tekshiring.",
      "Konsentratsiyani ikki barobar oshirib, kinetik egri chiziqlarni solishtiring.",
    ],
    simulationKind: 'reactionRate',
  },
  {
    id: 'suv-elektrolizi',
    code: '08',
    title: 'Suv va tuz eritmalarining elektrolizi: Faradey qonunlari',
    discipline: 'Kimyo',
    subtopic: 'Elektrokimyo',
    difficulty: 'Murakkab',
    durationMinutes: 35,
    equipment: [
      'Gofman elektrolizyori',
      'Platina elektrodlar juftligi',
      'Doimiy tok manbai (0–12 A)',
      'Kulonometr va gaz o‘lchagichlar',
    ],
    allowedReagentIds: ['h2o-distilled', 'h2so4-05m', 'cuso4-sol'],
    summary:
      "Elektrodlarda ajralib chiqayotgan vodorod va kislorod gazlari hajmini tok kuchi hamda vaqtga bog'liq holda aniqlash.",
    formula: 'm = (M · I · t) / (n · F)',
    steps: [
      "Elektrolit muhitini sozlab, tok kuchini 2 A dan 8 A gacha o'rnating.",
      "Katod va anod ustunlarida yig'ilayotgan gaz hajmlari nisbati (2:1) ni kuzating.",
      "O'tgan zaryad miqdori (Q = I·t) bo'yicha ajralgan modda massasini hisoblang.",
    ],
    simulationKind: 'electrolysis',
  },
  {
    id: 'gemoglobin-bor-effekti',
    code: '09',
    title: 'Gemoglobin kislorod dissotsiatsiyasi va Bor effekti',
    discipline: 'Biologiya',
    subtopic: 'Inson fiziologiyasi',
    difficulty: 'Murakkab',
    durationMinutes: 35,
    equipment: [
      'Oksimetr va gaz analizatori',
      'pH bufer tizimi (6.8–7.6)',
      'CO₂ parsial bosim regulyatori',
      'Mikro-kapillyar kamera',
    ],
    allowedReagentIds: ['hb-buffer', 'lactic-acid-buffer', 'co2-gas'],
    summary:
      "Qon pH darajasi va CO₂ bosimi o'zgarganda gemoglobinning kislorodga moyilligi qanday siljishini dinamik egri chiziqda tahlil qilish.",
    formula: 'Hb(O₂)₄ + H⁺ ⇌ HbH⁺ + 4O₂',
    steps: [
      "Normal tinch holat parametrlarini (pH 7.4, pCO₂ 40 mmHg) o'rnating.",
      "Jismoniy yuklama paytidagi kislotalilik ortishi (pH 7.1) da egri chiziqning o'ngga siljishini kuzating.",
      "To'qimalarga kislorod berish samaradorligi (ΔSO₂) dagi farqni aniqlang.",
    ],
    simulationKind: 'bohrEffect',
  },
  {
    id: 'fotosintez-tezligi',
    code: '10',
    title: "Yorug'lik intensivligi va CO₂ ning fotosintez tezligiga ta'siri",
    discipline: 'Biologiya',
    subtopic: 'O‘simliklar fiziologiyasi',
    difficulty: "O'rta",
    durationMinutes: 20,
    equipment: [
      'Suv o‘ti (Elodea) kamerasi',
      'Spektral LED yoritgich',
      'CO₂ konsentratsiya regulyatori',
      'Kislorod pufakchalari hisoblagichi',
    ],
    allowedReagentIds: ['elodea-sample', 'h2o-distilled', 'co2-gas'],
    summary:
      "Yorug'lik oqimi va karbonat angidrid miqdori oshganda fotosintez tezligining to'yinish nuqtasini aniqlash.",
    formula: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
    steps: [
      "Yoritgich quvvatini bosqichma-bosqich oshirib, 1 daqiqada ajralgan O₂ pufakchalarini sanang.",
      "Yorug'lik bo'yicha to'yinish platosiga yetgandan so'ng CO₂ miqdorini oshiring.",
      "Cheklovchi omil (limiting factor) tushunchasini grafik asosida izohlang.",
    ],
    simulationKind: 'photosynthesis',
  },
  {
    id: 'spektral-tahlil',
    code: '11',
    title: 'Yulduzlar nurlanishining spektral tahlili va Dopler siljishi',
    discipline: 'Astronomiya',
    subtopic: 'Astrofizika',
    difficulty: 'Murakkab',
    durationMinutes: 30,
    equipment: [
      'Difraksion spektrograf',
      'Etalon vodorod lampasi',
      'To‘lqin uzunligi kalibratori (nm)',
      'CCD fotodetektor',
    ],
    allowedReagentIds: ['hydrogen-lamp', 'crown-glass'],
    summary:
      "Yutilish spektr chiziqlarining siljishi bo'yicha uzoq yulduzlarning harorat klassi va radial tezligini aniqlash.",
    formula: 'Δλ / λ₀ = v / c',
    steps: [
      "Laboratoriya vodorod etalonidagi H-alfa (656.3 nm) chizig'ini belgilang.",
      "Kuzatilayotgan yulduz radial tezligini o'zgartirib, qizil va binafsha siljishni o'lchang.",
      "Vin siljish qonuni yordamida yulduz sirt haroratini baholang.",
    ],
    simulationKind: 'spectroscopy',
  },
  {
    id: 'refraktor-teleskop',
    code: '12',
    title: 'Refraktor teleskop optikasi va burchakli kattalashtirish',
    discipline: 'Astronomiya',
    subtopic: 'Amaliy astronomiya',
    difficulty: "O'rta",
    durationMinutes: 20,
    equipment: [
      'Obyektiv linzalar to‘plami (F = 400–1200 mm)',
      'Okulyar linzalar (f = 5–25 mm)',
      'Optik rels va fokuslash mexanizmi',
      'Oy va sayyora test nishoni',
    ],
    allowedReagentIds: ['optical-lens-glass', 'crown-glass'],
    summary:
      "Obyektiv hamda okulyar fokus masofalarini tanlab, teleskopning kattalashtirishi va ko'rish maydoni o'rtasidagi bog'liqlikni o'rganish.",
    formula: 'Γ = F_obyektiv / f_okulyar',
    steps: [
      "Obyektiv fokus masofasini (F) o'rnatib, tasvir tekisligini aniqlang.",
      "Turli okulyarlarni almashtirib, umumiy kattalashtirish (Γ) va ko'rish maydonini solishtiring.",
      "Fokuslash masofasini sozlab, Oy kraterlari tasvirini maksimal aniqlikka keltiring.",
    ],
    simulationKind: 'telescope',
  },
  {
    id: 'aralashma-erish-va-qatlam',
    code: '13',
    title: "Suvda tuzning erishi va suv-moy qatlamlari hosil bo'lishi",
    discipline: 'Kimyo',
    subtopic: 'Eritmalar va aralashmalar',
    difficulty: "Boshlang'ich",
    durationMinutes: 20,
    equipment: [
      'O‘lchov stakani (250 ml)',
      'Magnitli aralashtirgich',
      'Elektron tarozi (0.1 g)',
      'Raqamli termometr (0–100 °C)',
    ],
    allowedReagentIds: ['h2o-distilled', 'nacl-crystals', 'vegetable-oil'],
    summary:
      "Suv va tuz aralashmasida haroratga bog'liq erish hamda to'yinish jarayonini, suv va moy aralashmasida esa zichlik farqi tufayli qatlamlar hosil bo'lishini kuzatish.",
    formula: 'C_max(T) ≈ 35.7 + 0.035·T (g/100 ml)',
    steps: [
      "O‘lchov stakaniga 100 ml distillangan suv quying.",
      "Tuz kristallari (erish) yoki o‘simlik moyi (qatlanish) namunasini tanlang.",
      "Modda miqdori, harorat va aralashtirish tezligini o'zgartirib, natija modelini solishtiring.",
    ],
    simulationKind: 'mixture',
  },
];

export const ALL_EQUIPMENT: string[] = Array.from(
  new Set(EXPERIMENTS.flatMap((exp) => exp.equipment))
).sort((a, b) => a.localeCompare(b, 'uz'));

export function getAllowedReagents(experiment: Experiment): VirtualReagent[] {
  return VIRTUAL_REAGENTS.filter((r) =>
    experiment.allowedReagentIds.includes(r.id)
  );
}

const PARAMETER_RULE_BY_SIM: Record<
  SimulationKind,
  {title: string; instruction: string; wrongOrder: string}
> = {
  circuit: {
    title: "Kuchlanish va qarshilikni sozlash",
    instruction:
      "Manba kuchlanishi (U) yoki reostat qarshiligini (R) o'zgartirib, ampermetr ko'rsatkichini yangilang.",
    wrongOrder:
      "Parametrlarni o'zgartirishdan oldin zanjir jihozlarini ulang (01) va o'tkazgich materialini tanlang (02).",
  },
  pendulum: {
    title: 'Mayatnik uzunligi va gravitatsiyani sozlash',
    instruction:
      "Ip uzunligi (L) yoki erkin tushish tezlanishi (g) slayderini o'zgartirib, tebranish davrini kuzating.",
    wrongOrder:
      "Tebranish parametrini o'zgartirishdan avval shtativ/sekundomerni tayyorlang (01) va yuk namunasini tanlang (02).",
  },
  prism: {
    title: "Tushish burchagini o'lchash",
    instruction:
      "Yorug'lik tushish burchagini (α₁) yoki prizma sindirish ko'rsatkichini sozlab, spektral dispersiyani kuzating.",
    wrongOrder:
      "Nur burchagini sozlashdan oldin optik jihozlarni joylashtiring (01) va prizma materialini tanlang (02).",
  },
  titration: {
    title: 'NaOH eritmasini tomchilatish',
    instruction:
      "Byuretkadan NaOH hajmini kamida 20.0 ml ga yetkazib, pH sakrashi va ekvivalent nuqtani aniqlang.",
    wrongOrder:
      "Titrlashni boshlashdan avval byuretka va pH-metrni tayyorlang (01) hamda ruxsat etilgan reagentni tanlang (02).",
  },
  reactionRate: {
    title: "Harorat va konsentratsiyani o'zgartirish",
    instruction:
      "Reaksiya harorati (T) yoki modda konsentratsiyasini o'zgartirib, kinetik egri chiziq siljishini kuzating.",
    wrongOrder:
      "Kinetik o'lchovni boshlashdan avval termostatli idishni tayyorlang (01) va ruxsat etilgan moddani tanlang (02).",
  },
  electrolysis: {
    title: 'Tok kuchi va elektroliz vaqtini sozlash',
    instruction:
      "Tok kuchi (I) yoki elektroliz vaqtini (t) o'zgartirib, H₂ va O₂ gaz hajmlari nisbatini kuzating.",
    wrongOrder:
      "Tok berishdan oldin elektrolizyorni tayyorlang (01) va ruxsat etilgan elektrolit eritmasini tanlang (02).",
  },
  microscopy: {
    title: "Kattalashtirish va fokusni sozlash",
    instruction:
      "Obyektiv kattalashtirishini 100× yoki 400× ga o'tkazing va mikrovint/NaCl parametrini sozlang.",
    wrongOrder:
      "Mikroskopiya o'lchovidan avval optik asboblarni tekshiring (01) va preparat/eritmali namunani tanlang (02).",
  },
  bohrEffect: {
    title: 'Qon pH va pCO₂ bosimini sozlash',
    instruction:
      "Qon pH darajasini yoki pCO₂ bosimini o'zgartirib, gemoglobin dissotsiatsiya egri chizig'i siljishini kuzating.",
    wrongOrder:
      "Gaz analizidan oldin oksimetr va kamerani tayyorlang (01) hamda bufer namunasini tanlang (02).",
  },
  photosynthesis: {
    title: "Yorug'lik va CO₂ darajasini boshqarish",
    instruction:
      "Yorug'lik intensivligi yoki CO₂ konsentratsiyasini o'zgartirib, ajralayotgan O₂ pufakchalarini o'lchang.",
    wrongOrder:
      "Yoritgich va gaz dozatorini sozlashdan oldin kamerani tayyorlang (01) va suv o'ti namunasini tanlang (02).",
  },
  keplerOrbit: {
    title: "Orbita parametrlarini modellashtirish",
    instruction:
      "Katta yarim o'q (a) yoki ekssentrisitet (e) qiymatini o'zgartirib, sayyora tezligi va davrini tekshiring.",
    wrongOrder:
      "Orbital simulyatsiyani sozlashdan avval datchiklarni tekshiring (01) va jism/spektr namunasini tanlang (02).",
  },
  spectroscopy: {
    title: 'Radial tezlik va Dopler siljishini o‘lchash',
    instruction:
      "Yulduz radial tezligini (v) yoki haroratini o'zgartirib, H-α spektr chizig'i siljishini aniqlang.",
    wrongOrder:
      "Spektral o'lchovdan avval spektrografni kalibrlang (01) va etalon vodorod lampasini tanlang (02).",
  },
  telescope: {
    title: 'Obyektiv va okulyar fokusini tanlash',
    instruction:
      "Obyektiv (F) yoki okulyar (f) fokus masofasini o'zgartirib, teleskop kattalashtirishini sozlang.",
    wrongOrder:
      "Optik kattalashtirishni sozlashdan oldin optik relsni tayyorlang (01) va linza materialini tanlang (02).",
  },
  mixture: {
    title: 'Modda miqdori va haroratni sozlash',
    instruction:
      "Qo'shilayotgan tuz/moy miqdori, suv harorati yoki aralashtirish tezligini sozlab, erish yoki qatlanish jarayonini kuzating.",
    wrongOrder:
      "Aralashma parametrlarini o'zgartirishdan avval stakan va tarozini tayyorlang (01) hamda suv/tuz/moy moddasini tanlang (02).",
  },
};

export function getExperimentRuleSteps(
  experiment: Experiment
): ExperimentRuleStep[] {
  const paramRule = PARAMETER_RULE_BY_SIM[experiment.simulationKind];
  return [
    {
      id: 'step-equipment',
      actionType: 'prepare_equipment',
      title: 'Kerakli virtual jihozlarni ulash',
      instruction: `Barcha ${experiment.equipment.length} ta virtual jihozni tekshirib tayyor holatga keltiring.`,
      wrongOrderExplanation:
        "Noto'g'ri ketma-ketlik: avval 01-bosqichda barcha kerakli virtual jihozlarni tekshirib ulang.",
    },
    {
      id: 'step-reagent',
      actionType: 'select_reagent',
      title: 'Ruxsat etilgan moddani tanlash',
      instruction:
        "Ushbu tajriba uchun ruxsat etilgan virtual moddalar ro'yxatidan kamida bittasini tanlang.",
      wrongOrderExplanation:
        "Noto'g'ri ketma-ketlik: avval 01-bosqichda jihozlarni ulang, keyin 02-bosqichda ruxsat etilgan moddani tanlang.",
    },
    {
      id: 'step-parameter',
      actionType: 'adjust_parameter',
      title: paramRule.title,
      instruction: paramRule.instruction,
      wrongOrderExplanation: `Noto'g'ri ketma-ketlik: ${paramRule.wrongOrder}`,
    },
    {
      id: 'step-record',
      actionType: 'record_observation',
      title: "O'lchov natijasini qayd etish",
      instruction:
        "Joriy ko'rsatkichlarni tekshirib, 'Natijani qayd etish' tugmasi orqali tajribani yakunlang.",
      wrongOrderExplanation:
        "Noto'g'ri ketma-ketlik: natijani qayd etishdan oldin jihozlarni ulash (01), moddani tanlash (02) va parametrni sozlash (03) bosqichlarini yakunlang.",
    },
  ];
}


