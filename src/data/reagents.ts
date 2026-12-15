export type ReagentState =
  | 'Eritma'
  | 'Suyuq'
  | 'Qattiq'
  | 'Gazsimon'
  | 'Biologik namuna';

export type SafetyLevel =
  | 'Xavfsiz'
  | 'Ehtiyotkorlik'
  | 'Korroziy'
  | 'Yonuvchan';

export interface VirtualReagent {
  id: string;
  name: string;
  formula: string;
  colorName: string;
  colorHex: string;
  state: ReagentState;
  safetyLevel: SafetyLevel;
  safetyNote: string;
  /** Optional simulation parameter preset applied when selected */
  presetLabel?: string;
  presetValues?: {
    naohVolume?: number;
    refractiveIndex?: number;
    saltPercent?: number;
    concentration?: number;
    elecCurrent?: number;
    bloodPh?: number;
    co2Level?: number;
    resistance?: number;
    soluteMassG?: number;
  };
}

export const REAGENT_STATES: ReagentState[] = [
  'Eritma',
  'Suyuq',
  'Qattiq',
  'Gazsimon',
  'Biologik namuna',
];

export const VIRTUAL_REAGENTS: VirtualReagent[] = [
  {
    id: 'hcl-01m',
    name: 'Xlorid kislota (0.1 M)',
    formula: 'HCl',
    colorName: 'Rangsiz shaffof',
    colorHex: '#E2E8F0',
    state: 'Eritma',
    safetyLevel: 'Korroziy',
    safetyNote:
      "Kislotali eritma: teri va ko'z shilliq qavatini kuydirishi mumkin. Faqat mo‘rili shkaf va himoya ko'zoynagi bilan foydalaning.",
  },
  {
    id: 'naoh-01m',
    name: 'Natriy gidroksid (0.1 M)',
    formula: 'NaOH',
    colorName: 'Rangsiz shaffof',
    colorHex: '#F1F5F9',
    state: 'Eritma',
    safetyLevel: 'Korroziy',
    safetyNote:
      "O'yuvchi ishqor: shisha byuretkaga ehtiyotkorlik bilan quying, teriga tegsa darhol ko'p suv bilan yuving.",
    presetLabel: 'Ekvivalent nuqta (25.0 ml)',
    presetValues: {naohVolume: 25},
  },
  {
    id: 'phenolphthalein',
    name: 'Fenolftalein indikatori (1%)',
    formula: 'C₂₀H₁₄O₄',
    colorName: 'Rangsiz (ishqorda pushti)',
    colorHex: '#F472B6',
    state: 'Eritma',
    safetyLevel: 'Ehtiyotkorlik',
    safetyNote:
      "Spirtli eritma: ochiq olovdan uzoqda saqlang, kolbaga faqat 2–3 tomchi qo'shing.",
    presetLabel: 'Indikator qo‘shilgan (28.0 ml)',
    presetValues: {naohVolume: 28},
  },
  {
    id: 'h2o-distilled',
    name: 'Distillangan suv',
    formula: 'H₂O',
    colorName: 'Rangsiz tiniq',
    colorHex: '#BAE6FD',
    state: 'Suyuq',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Xavfsiz laboratoriya muhiti: eritmalarni suyultirish va yuvish uchun mo'ljallangan.",
    presetLabel: 'Izotonik (0% NaCl)',
    presetValues: {saltPercent: 0},
  },
  {
    id: 'nacl-10pct',
    name: 'Natriy xlorid eritmasi (10%)',
    formula: 'NaCl',
    colorName: 'Rangsiz shaffof',
    colorHex: '#CBD5E1',
    state: 'Eritma',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Gipertonik tuzli eritma: biologik hujayralarda plazmolizni kuzatish uchun xavfsiz.",
    presetLabel: 'Gipertonik (10% NaCl)',
    presetValues: {saltPercent: 10},
  },
  {
    id: 'nacl-2pct',
    name: 'Natriy xlorid eritmasi (2%)',
    formula: 'NaCl',
    colorName: 'Rangsiz shaffof',
    colorHex: '#E0F2FE',
    state: 'Eritma',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Kuchsiz gipertonik eritma: mikroskopik preparatga pipetka bilan 1 tomchi tomiziladi.",
    presetLabel: 'Kuchsiz gipertonik (2% NaCl)',
    presetValues: {saltPercent: 2},
  },
  {
    id: 'onion-epidermis',
    name: "Piyoz po‘sti hujayra preparati",
    formula: 'Allium cepa',
    colorName: 'Och binafsha / shaffof',
    colorHex: '#C084FC',
    state: 'Biologik namuna',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Qoplagich oynani sindirmaslik uchun obyektivni mikrovint orqali ehtiyotkorlik bilan yaqinlashtiring.",
  },
  {
    id: 'elodea-sample',
    name: 'Elodeya suv o‘ti novdasi',
    formula: 'Elodea canadensis',
    colorName: 'Yorqin yashil',
    colorHex: '#10B981',
    state: 'Biologik namuna',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Tirik biologik namuna: suv haroratini 20–28 °C oralig'ida saqlang, qizib ketishiga yo'l qo'ymang.",
  },
  {
    id: 'co2-gas',
    name: 'Karbonat angidrid gazi',
    formula: 'CO₂',
    colorName: 'Rangsiz gaz',
    colorHex: '#94A3B8',
    state: 'Gazsimon',
    safetyLevel: 'Ehtiyotkorlik',
    safetyNote:
      "Bosim ostidagi gaz balloni: dozator klapanini ruxsat etilgan 0.12% chegaradan oshirmang.",
    presetLabel: 'Yuqori CO₂ (0.10%)',
    presetValues: {co2Level: 0.1},
  },
  {
    id: 'hb-buffer',
    name: 'Gemoglobin bufer eritmasi (pH 7.4)',
    formula: 'Hb(O₂)₄',
    colorName: 'To‘q qizil',
    colorHex: '#DC2626',
    state: 'Biologik namuna',
    safetyLevel: 'Ehtiyotkorlik',
    safetyNote:
      "Biologik namuna: harorat va pH barqarorligini saqlang, steril kapillyar kamerada tahlil qiling.",
    presetLabel: 'Normal qon muhiti (pH 7.4)',
    presetValues: {bloodPh: 7.4},
  },
  {
    id: 'lactic-acid-buffer',
    name: 'Sut kislotali bufer (pH 7.0)',
    formula: 'C₃H₆O₃',
    colorName: 'Och qizg‘ish',
    colorHex: '#F87171',
    state: 'Eritma',
    safetyLevel: 'Ehtiyotkorlik',
    safetyNote:
      "Yuklama sharoitini modellashtiruvchi kuchsiz kislotali bufer; pH datchigini har o'lchovdan keyin yuving.",
    presetLabel: 'Kislotali muhit (pH 7.0)',
    presetValues: {bloodPh: 7.0},
  },
  {
    id: 'na2s2o3',
    name: 'Natriy tiosulfat eritmasi (1.0 M)',
    formula: 'Na₂S₂O₃',
    colorName: 'Rangsiz tiniq',
    colorHex: '#E2E8F0',
    state: 'Eritma',
    safetyLevel: 'Ehtiyotkorlik',
    safetyNote:
      "Kislota bilan reaksiyada oltingugurt cho'kmasi va SO₂ gazi ajralishi mumkin; mo‘rili shkafda ishlang.",
    presetLabel: 'Konsentratsiya 1.2 mol/L',
    presetValues: {concentration: 1.2},
  },
  {
    id: 'h2so4-05m',
    name: 'Sulfat kislota eritmasi (0.5 M)',
    formula: 'H₂SO₄',
    colorName: 'Rangsiz moyli',
    colorHex: '#CBD5E1',
    state: 'Eritma',
    safetyLevel: 'Korroziy',
    safetyNote:
      "Kuchli mineral kislota: doimo kislotani suvga quying, aksincha emas! Himoya qo'lqopi majburiy.",
    presetLabel: 'Yuqori elektrolit tok (6.0 A)',
    presetValues: {elecCurrent: 6.0},
  },
  {
    id: 'cuso4-sol',
    name: 'Mis (II) sulfat eritmasi (0.5 M)',
    formula: 'CuSO₄',
    colorName: 'Yorqin moviy',
    colorHex: '#0EA5E9',
    state: 'Eritma',
    safetyLevel: 'Ehtiyotkorlik',
    safetyNote:
      "Og'ir metal tuzi eritmasi: ichga tushishidan saqlaning va tajribadan so'ng maxsus idishga to'king.",
    presetLabel: 'Standart elektrolit (4.5 A)',
    presetValues: {elecCurrent: 4.5},
  },
  {
    id: 'copper-wire',
    name: 'Mis o‘tkazgich namunasi (99.9% Cu)',
    formula: 'Cu',
    colorName: 'Qizg‘ish-oltinrang',
    colorHex: '#D97706',
    state: 'Qattiq',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Elektr o'tkazgich: tok kuchi 5 A dan oshganda qizib ketishini nazorat qiling.",
    presetLabel: 'Past qarshilik (4.0 Ω)',
    presetValues: {resistance: 4.0},
  },
  {
    id: 'nichrome-wire',
    name: 'Nixrom qarshilik simi (Ni-Cr)',
    formula: 'Ni80Cr20',
    colorName: 'Kumushsimon kulrang',
    colorHex: '#64748B',
    state: 'Qattiq',
    safetyLevel: 'Ehtiyotkorlik',
    safetyNote:
      "Yuqori solishtirma qarshilikka ega qotishma: qizigan holatda qo'l bilan ushlamang.",
    presetLabel: 'Yuqori qarshilik (12.0 Ω)',
    presetValues: {resistance: 12.0},
  },
  {
    id: 'steel-bob',
    name: 'Po‘lat sharcha (diametri 22 mm)',
    formula: 'Fe-C',
    colorName: 'Metall kulrang',
    colorHex: '#475569',
    state: 'Qattiq',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Mexanik mayatnik yuki: tebranish burchagini 15° dan oshirmang va ip mahkamligini tekshiring.",
  },
  {
    id: 'crown-glass',
    name: 'Kron shisha prizma materiali',
    formula: 'SiO₂-Na₂O',
    colorName: 'Shaffof tiniq',
    colorHex: '#E0F2FE',
    state: 'Qattiq',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Optik shisha: burchak qirralariga tegmang va sirtini maxsus mikrofiber mato bilan arting.",
    presetLabel: 'Kron shisha (n = 1.52)',
    presetValues: {refractiveIndex: 1.52},
  },
  {
    id: 'flint-glass',
    name: 'Og‘ir flint shisha materiali',
    formula: 'SiO₂-PbO',
    colorName: 'Och sarg‘ish shaffof',
    colorHex: '#FEF3C7',
    state: 'Qattiq',
    safetyLevel: 'Ehtiyotkorlik',
    safetyNote:
      "Tarkibida qo'rg'oshin oksidi bor optik shisha: tushirib yubormang va qo'llarni yuving.",
    presetLabel: 'Flint shisha (n = 1.68)',
    presetValues: {refractiveIndex: 1.68},
  },
  {
    id: 'hydrogen-lamp',
    name: 'Vodorod gazli spektral lampa',
    formula: 'H₂',
    colorName: 'Pushti-qizil nurlanish',
    colorHex: '#EC4899',
    state: 'Gazsimon',
    safetyLevel: 'Yonuvchan',
    safetyNote:
      "Yuqori kuchlanishli gaz razryad nayi: qizigan lampa korpusiga tegmang va ventilyatsiyani yoqing.",
  },
  {
    id: 'optical-lens-glass',
    name: 'Akromatik optik linza shishasi',
    formula: 'BaK4 / BK7',
    colorName: 'Moviy qoplamali shaffof',
    colorHex: '#7DD3FC',
    state: 'Qattiq',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Yoritilishga qarshi qoplamali linza: Quyoshga to'g'ridan-to'g'ri qaratish qat'iyan man etiladi!",
  },
  {
    id: 'planetary-silicate',
    name: 'Silikat sayyora jinsi namunasi',
    formula: 'MgFeSiO₄',
    colorName: 'To‘q kulrang-yashil',
    colorHex: '#64748B',
    state: 'Qattiq',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Zichlik va orbital massa hisoblari uchun standart virtual namuna; qo'shimcha himoya talab etilmaydi.",
  },
  {
    id: 'nacl-crystals',
    name: 'Osh tuzi kristallari',
    formula: 'NaCl',
    colorName: 'Oq kristall',
    colorHex: '#F8FAFC',
    state: 'Qattiq',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Erish tajribasi uchun toza kristall modda; ko'p miqdorda to'yingan eritma hosil qilishi mumkin.",
    presetLabel: '25 g tuz eritish',
    presetValues: {soluteMassG: 25},
  },
  {
    id: 'vegetable-oil',
    name: 'O‘simlik moyi',
    formula: 'C₅₅H₉₈O₆',
    colorName: 'Oltinrang sariq',
    colorHex: '#FACC15',
    state: 'Suyuq',
    safetyLevel: 'Xavfsiz',
    safetyNote:
      "Qutbsiz organik suyuqlik (zichligi 0.91 g/sm³); to'kilsa sirtni salfetka bilan tozalang.",
    presetLabel: '30 ml moy qo‘shish',
    presetValues: {soluteMassG: 30},
  },
];
