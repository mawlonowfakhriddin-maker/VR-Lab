import type {Experiment} from './experiments';

export interface ScientificTerm {
  term: string;
  definition: string;
}

export interface ScientificExplanation {
  observed: string;
  mechanism: string;
  terms: ScientificTerm[];
}

export interface SimulationSnapshot {
  activeReagentId: string | null;
  selectedReagentIds: string[];
  voltage: number;
  resistance: number;
  currentAmps: number;
  pendulumLength: number;
  gravity: number;
  pendulumPeriod: number;
  incidenceAngle: number;
  refractiveIndex: number;
  naohVolume: number;
  currentPh: number;
  temperatureC: number;
  concentration: number;
  reactionRateVal: number;
  elecCurrent: number;
  elecMinutes: number;
  volH2Liters: number;
  volO2Liters: number;
  magnification: 40 | 100 | 400;
  saltPercent: number;
  bloodPh: number;
  pCo2: number;
  p50: number;
  lightFlux: number;
  co2Level: number;
  photoRate: number;
  semiMajorAxis: number;
  eccentricity: number;
  orbitalPeriodYears: number;
  radialVelocity: number;
  observedLambda: number;
  objFocal: number;
  eyeFocal: number;
  telescopeMag: number;
  soluteMassG: number;
  mixtureTempC: number;
  stirSpeed: number;
  solubilityLimitG: number;
}

export function getDynamicScientificExplanation(
  experiment: Experiment,
  snap: SimulationSnapshot
): ScientificExplanation {
  switch (experiment.simulationKind) {
    case 'mixture': {
      const isOil =
        snap.activeReagentId === 'vegetable-oil' ||
        (snap.selectedReagentIds.includes('vegetable-oil') &&
          !snap.selectedReagentIds.includes('nacl-crystals'));

      if (isOil) {
        return {
          observed: `${snap.soluteMassG.toFixed(0)} ml o‘simlik moyi 100 ml suv bilan aralashtirilganda qisqa muddatli mayda tomchilar (emulsiya) hosil bo‘ldi, biroq aralashtirish susaygach moy to‘liq yuqori qatlamga ko‘tarilib, suv bilan aniq chegara (menisk) hosil qildi.`,
          mechanism:
            "Suv molekulalari qutbli (polyar), o‘simlik moyi molekulalari esa qutbsiz (gidrofob) bo‘lgani uchun ular bir-biri bilan vodorod bog‘lari hosil qila olmaydi va aralashmaydi. Moyning zichligi (0.91 g/sm³) suv zichligidan (1.00 g/sm³) kichik bo‘lgani sababli Arximed kuchi ta'sirida moy doimo yuqori qatlamda qoladi.",
          terms: [
            {
              term: 'Gidrofob modda',
              definition:
                "Suv molekulalari bilan tortishmaydigan va suvda erimaydigan qutbsiz modda (masalan, moy).",
            },
            {
              term: 'Zichlik (ρ)',
              definition:
                "Modda massasining uning hajmiga nisbati; yengil suyuqlik og‘irroq suyuqlik ustida suzib yuradi.",
            },
            {
              term: 'Emulsiya',
              definition:
                "Bir suyuqlikning ikkinchi aralashmaydigan suyuqlik ichida mayda tomchilar ko‘rinishida vaqtincha tarqalishi.",
            },
          ],
        };
      }

      const undissolved = Math.max(0, snap.soluteMassG - snap.solubilityLimitG);
      return {
        observed:
          undissolved > 0.2
            ? `${snap.mixtureTempC} °C haroratda 100 ml suvga ${snap.soluteMassG.toFixed(0)} g osh tuzi solinganda ${snap.solubilityLimitG.toFixed(1)} g tuz to‘liq eridi, ortiqcha ${undissolved.toFixed(1)} g kristall esa idish tubiga cho‘kdi.`
            : `${snap.mixtureTempC} °C haroratda 100 ml suvga qo‘shilgan ${snap.soluteMassG.toFixed(0)} g osh tuzi to‘liq erib, shaffof bir jinsli (gomogen) eritma hosil qildi (to‘yinish chegarasi: ${snap.solubilityLimitG.toFixed(1)} g).`,
        mechanism:
          "Qutbli suv molekulalari qattiq NaCl kristall panjarasini o‘rab olib (gidratatsiya), musbat Na⁺ va manfiy Cl⁻ ionlarini bir-biridan ajratadi. Harorat va aralashtirish tezligi oshgani sari molekulalarning issiqlik harakati tezlashadi va ionlar suv hajmi bo‘ylab tekis tarqaladi; eruvchanlik chegarasidan oshganda esa eritma to‘yinadi.",
        terms: [
          {
            term: 'Erish jarayoni',
            definition:
              "Eruvchi modda zarralarining erituvchi molekulalari orasiga bir tekis tarqalib, bir jinsli aralashma hosil qilishi.",
          },
          {
            term: 'To‘yingan eritma',
            definition:
              "Berilgan haroratda ortiqcha modda erita olmaydigan va qo‘shimcha kristallar cho‘kmaga tushadigan chegara holati.",
          },
          {
            term: 'Gidratatsiya',
            definition:
              "Suv molekulalarining erigan ionlar atrofida barqaror qobiq hosil qilib, ularni eritmada ushlab turishi.",
          },
        ],
      };
    }

    case 'circuit':
      return {
        observed: `Kuchlanish U = ${snap.voltage.toFixed(1)} V va qarshilik R = ${snap.resistance.toFixed(1)} Ω bo‘lganda zanjirdan I = ${snap.currentAmps.toFixed(2)} A tok o‘tdi.`,
        mechanism:
          "Zanjirning bir qismi uchun Om qonuniga ko‘ra, tok kuchi kuchlanishga to‘g‘ri proporsional va o‘tkazgich qarshiligiga teskari proporsionaldir. Nixrom kabi solishtirma qarshiligi yuqori sim tanlanganda elektronlar harakatiga to‘siq ortadi va tok kuchi kamayadi.",
        terms: [
          {
            term: 'Tok kuchi (I)',
            definition:
              "O‘tkazgich ko‘ndalang kesimidan 1 sekundda o‘tadigan elektr zaryadi miqdori (Amper).",
          },
          {
            term: 'Elektr qarshiligi (R)',
            definition:
              "O‘tkazgichning o‘zidan o‘tayotgan elektr tokiga ko‘rsatadigan qarshilik darajasi (Om).",
          },
          {
            term: 'Kuchlanish (U)',
            definition:
              "Zanjirning ikki nuqtasi orasidagi potentsiallar farqi, zaryadlarni harakatga keltiruvchi kuch (Volt).",
          },
        ],
      };

    case 'titration':
      return {
        observed: `25.0 ml 0.1 M HCl eritmasiga ${snap.naohVolume.toFixed(1)} ml NaOH qo‘shilganda eritma pH ko‘rsatkichi ${snap.currentPh.toFixed(2)} ga yetdi.`,
        mechanism:
          "Kuchli kislota (H⁺) va kuchli asos (OH⁻) o‘zaro ta'sirlashib, suv (H₂O) va neytral tuz (NaCl) hosil qiladi. Ekvivalent nuqtada (25.0 ml) barcha kislota ionlari neytrallanadi, shuning uchun qo‘shilgan keyingi tomchi ishqor pH ni keskin oshiradi va fenolftalein rangini pushtiga o‘zgartiradi.",
        terms: [
          {
            term: 'Neytrallanish reaksiyasi',
            definition:
              "Kislota va asosning o‘zaro ta'sirlashib, tuz hamda suv hosil qilish jarayoni.",
          },
          {
            term: 'Ekvivalent nuqta',
            definition:
              "Titrant (NaOH) va aniqlanayotgan modda (HCl) molyar miqdorlari tenglashgan aniq lahza.",
          },
          {
            term: 'pH shkalasi',
            definition:
              "Eritmaning kislotalilik (pH < 7) yoki ishqoriylik (pH > 7) darajasini ko‘rsatuvchi logarifmik ko‘rsatkich.",
          },
        ],
      };

    case 'microscopy':
      return {
        observed: `${snap.magnification}× kattalashtirishda piyoz po‘sti hujayralari va ${snap.saltPercent}% NaCl eritmasi ta'siri kuzatildi (${snap.saltPercent > 1 ? 'plazmoliz yuz berdi' : 'hujayra turgor holatda qoldi'}).`,
        mechanism:
          "Hujayra atrofidagi tuz konsentratsiyasi ichki muhitnikidan yuqori bo‘lsa (gipertonik eritma), osmos qonuni bo‘yicha suv vakuoladan tashqariga chiqadi. Natijada sitoplazma qisqarib qattiq sellyuloza qobig‘idan ajraladi (plazmoliz).",
        terms: [
          {
            term: 'Osmos',
            definition:
              "Suv molekulalarining yarim o‘tkazuvchan membrana orqali kam konsentratsiyali muhitdan ko‘p konsentratsiyali muhitga o‘tishi.",
          },
          {
            term: 'Plazmoliz',
            definition:
              "Suv yo‘qotilishi tufayli o‘simlik hujayrasi sitoplazmasining qobiqdan ajralib qisqarishi.",
          },
          {
            term: 'Turgor',
            definition:
              "Suv bilan to‘lgan vakuolaning hujayra devoriga ko‘rsatadigan ichki taranglik bosimi.",
          },
        ],
      };

    case 'keplerOrbit':
      return {
        observed: `Katta yarim o‘q a = ${snap.semiMajorAxis.toFixed(1)} AU va ekssentrisitet e = ${snap.eccentricity.toFixed(2)} bo‘lganda sayyoraning aylanish davri T = ${snap.orbitalPeriodYears.toFixed(2)} yilni tashkil etdi.`,
        mechanism:
          "Gravitatsiya kuchi Quyoshga yaqinlashganda (perigeliyda) kuchayadi va impuls momenti saqlangani uchun sayyora tezligi ortadi; uzoqlashganda (afeliyda) esa sekinlashadi. Shu sababli teng vaqtda radius-vektor teng yuzalarni chizadi.",
        terms: [
          {
            term: 'Ekssentrisitet (e)',
            definition:
              "Ellips orbitaning aylanadan qanchalik cho‘zilganlik darajasi (0 = aylana, 0 < e < 1 = ellips).",
          },
          {
            term: 'Perigeliy va Afeliy',
            definition:
              "Orbitaning Quyoshga eng yaqin (perigeliy) va eng uzoq (afeliy) nuqtalari.",
          },
          {
            term: 'Katta yarim o‘q (a)',
            definition:
              "Elliptik orbitaning o‘rtacha radiusini belgilovchi asosiy geometrik o‘lcham.",
          },
        ],
      };

    case 'pendulum':
      return {
        observed: `Ip uzunligi L = ${snap.pendulumLength.toFixed(2)} m va g = ${snap.gravity.toFixed(2)} m/s² da mayatnikning tebranish davri T = ${snap.pendulumPeriod.toFixed(2)} s ga teng bo‘ldi.`,
        mechanism:
          "Mayatnikni muvozanatdan og‘dirganda og‘irlik kuchining tashkil etuvchisi uni markazga qaytaradi. Ip qanchalik uzun bo‘lsa, sharcha bosib o‘tadigan yoy shuncha kattalashadi va tebranish davri L ning kvadrat ildiziga proporsional ravishda ortadi.",
        terms: [
          {
            term: 'Tebranish davri (T)',
            definition:
              "Mayatnikning bitta to‘liq borib-qaytish tebranishini bajarishi uchun ketadigan vaqt (sekund).",
          },
          {
            term: 'Chastota (ν)',
            definition:
              "1 sekund ichida bajarilgan to‘liq tebranishlar soni (Gerts, Hz = 1/T).",
          },
          {
            term: 'Erkin tushish tezlanishi (g)',
            definition:
              "Sayyoraning tortishish maydoni tufayli jismlarga beriladigan tezlanish (Yerda ≈ 9.81 m/s²).",
          },
        ],
      };

    case 'prism':
      return {
        observed: `Tushish burchagi ${snap.incidenceAngle}° va sindirish ko‘rsatkichi n = ${snap.refractiveIndex.toFixed(2)} bo‘lganda oq nur prizmadan o‘tib rangli spektrga ajraldi.`,
        mechanism:
          "Yorug‘lik havodan zichroq shishaga o‘tganda tezligi kamayadi va yo‘nalishi sinadi. Turli to‘lqin uzunliklari uchun shishaning sindirish ko‘rsatkichi turlicha bo‘lgani (binafsha nur qizildan ko‘proq sinishi) sababli oq nur kamalak spektriga ajraladi.",
        terms: [
          {
            term: 'Dispersiya',
            definition:
              "Yorug‘lik sindirish ko‘rsatkichining to‘lqin uzunligiga (rangiga) bog‘liqligi va oq nurning spektrga ajralishi.",
          },
          {
            term: 'Sindirish ko‘rsatkichi (n)',
            definition:
              "Vakuumdagi yorug‘lik tezligining muhitdagi tezligiga nisbati.",
          },
          {
            term: 'Sinish qonuni',
            definition:
              "Tushish va sinish burchaklari sinuslarining nisbati muhitlarning nisbiy sindirish ko‘rsatkichiga tengligi.",
          },
        ],
      };

    case 'reactionRate':
      return {
        observed: `Harorat ${snap.temperatureC} °C va konsentratsiya ${snap.concentration.toFixed(1)} mol/L sharoitida reaksiya tezligi ${snap.reactionRateVal.toFixed(2)} mol/L·s ga yetdi.`,
        mechanism:
          "Harorat ko‘tarilganda molekulalarning kinetik energiyasi ortib, faollanish to‘sig‘ini yengib o‘tuvchi faol to‘qnashuvlar soni keskin ko‘payadi. Konsentratsiya oshishi esa hajm birligidagi zarralar sonini ko‘paytirib to‘qnashuv ehtimolini oshiradi.",
        terms: [
          {
            term: 'Reaksiya tezligi (v)',
            definition:
              "Vaqt birligida reaksiyaga kirishuvchi yoki hosil bo‘luvchi modda konsentratsiyasining o‘zgarishi.",
          },
          {
            term: 'Faollanish energiyasi (Eₐ)',
            definition:
              "Reaksiya sodir bo‘lishi uchun molekulalar to‘qnashganda ega bo‘lishi zarur bo‘lgan eng kam energiya.",
          },
          {
            term: 'Vant-Goff qoidasi',
            definition:
              "Harorat har 10 °C ga ko‘tarilganda ko‘pchilik kimyoviy reaksiyalar tezligi 2–4 marta ortishi.",
          },
        ],
      };

    case 'electrolysis':
      return {
        observed: `I = ${snap.elecCurrent.toFixed(1)} A tok ${snap.elecMinutes} daqiqa o‘tkazilganda katodda ${snap.volH2Liters.toFixed(2)} L vodorod (H₂) va anodda ${snap.volO2Liters.toFixed(2)} L kislorod (O₂) ajraldi.`,
        mechanism:
          "Doimiy elektr toki ta'sirida manfiy katodda suv/kislota kationlari elektron qabul qilib qaytariladi (H₂), musbat anodda esa elektron berib oksidlanadi (O₂). Suv formulasi H₂O bo‘lgani uchun har 1 hajm kislorodga 2 hajm vodorod to‘g‘ri keladi.",
        terms: [
          {
            term: 'Elektroliz',
            definition:
              "Elektrolit eritmasi orqali o‘zgarmas elektr toki o‘tkazilganda elektrodlarda sodir bo‘ladigan oksidlanish-qaytarilish jarayoni.",
          },
          {
            term: 'Faradey qonuni',
            definition:
              "Elektrodda ajralgan modda massasi eritmadan o‘tgan elektr zaryadi miqdoriga to‘g‘ri proporsional ekanligi.",
          },
          {
            term: 'Katod va Anod',
            definition:
              "Qaytarilish sodir bo‘ladigan manfiy elektrod (katod) va oksidlanish boradigan musbat elektrod (anod).",
          },
        ],
      };

    case 'bohrEffect':
      return {
        observed: `Qon muhiti pH = ${snap.bloodPh.toFixed(2)} va pCO₂ = ${snap.pCo2} mmHg bo‘lganda yarim to‘yinish bosimi P₅₀ = ${snap.p50.toFixed(1)} mmHg ni ko‘rsatdi.`,
        mechanism:
          "Faol ishlayotgan to‘qimalarda CO₂ va sut kislotasi to‘planib pH ni pasaytiradi. Vodorod ionlari (H⁺) gemoglobin oqsiliga bog‘lanib uning fazoviy shaklini o‘zgartiradi, natijada gemoglobin kislorodni osonroq qo‘yib yuboradi (egri chiziq o‘ngga siljiydi).",
        terms: [
          {
            term: 'Bor effekti',
            definition:
              "Kislotalilik (pH pasayishi) va CO₂ ortganda gemoglobinning kislorodga moyilligi kamayishi hodisasi.",
          },
          {
            term: 'P₅₀ qiymati',
            definition:
              "Gemoglobinning 50% kislorod bilan to‘yinishi uchun zarur bo‘lgan kislorod parsial bosimi.",
          },
          {
            term: 'Oksigemoglobin',
            definition:
              "Kislorod molekulalarini to‘qimalarga tashuvchi gemoglobinning birikkan shakli Hb(O₂)₄.",
          },
        ],
      };

    case 'photosynthesis':
      return {
        observed: `${snap.lightFlux} µmol yorug‘lik oqimi va ${snap.co2Level.toFixed(2)}% CO₂ darajasida daqiqasiga ${Math.round(snap.photoRate)} ta kislorod pufakchasi ajraldi.`,
        mechanism:
          "Xloroplastlardagi xlorofill pigmenti yorug‘lik energiyasini yutib, suvni parchalaydi (kislorod ajraladi) va CO₂ dan glyukoza sintezlaydi. Yorug‘lik juda kuchayganda ham CO₂ yetishmasa, jarayon tezligi cheklovchi omil tufayli to‘yinish platosiga chiqadi.",
        terms: [
          {
            term: 'Cheklovchi omil',
            definition:
              "Bir nechta omil ta'sir etganda jarayon tezligini eng kam miqdorda bo‘lgan omil belgilab turishi.",
          },
          {
            term: 'Fotoliz',
            definition:
              "Yorug‘lik energiyasi ta'sirida suv molekulalarining parchalanib kislorod gazini ajratishi.",
          },
          {
            term: 'To‘yinish nuqtasi',
            definition:
              "Yorug‘lik intensivligi oshishiga qaramay fotosintez tezligi ortmay qoladigan chegara.",
          },
        ],
      };

    case 'spectroscopy':
      return {
        observed: `Radial tezlik v = ${snap.radialVelocity} km/s bo‘lganda vodorodning H-α chizig‘i 656.30 nm dan ${snap.observedLambda.toFixed(2)} nm ga siljidi.`,
        mechanism:
          "Yulduz kuzatuvchidan uzoqlashganda (+v) yorug‘lik to‘lqinlari cho‘zilib qizil tomonga (katta λ ga), yaqinlashganda (-v) esa siqilib binafsha tomonga siljiydi. Bu Dopler effekti astronomlarga uzoq yulduzlar tezligini o‘lchash imkonini beradi.",
        terms: [
          {
            term: 'Dopler siljishi',
            definition:
              "Nurlanish manbai va kuzatuvchining nisbiy harakati tufayli spektr chiziqlari to‘lqin uzunligining o‘zgarishi.",
          },
          {
            term: 'Qizil siljish',
            definition:
              "Manba uzoqlashayotganda spektr chiziqlarining uzunroq (qizil) to‘lqinlar sohasiga surilishi.",
          },
          {
            term: 'Yutilish spektri',
            definition:
              "Yulduz atmosferasidagi atomlar ma'lum to‘lqin uzunliklarini yutishi natijasida hosil bo‘ladigan qora chiziqlar.",
          },
        ],
      };

    case 'telescope':
      return {
        observed: `Obyektiv F = ${snap.objFocal} mm va okulyar f = ${snap.eyeFocal} mm kombinatsiyasida burchakli kattalashtirish Γ = ${snap.telescopeMag.toFixed(1)}× ga yetdi.`,
        mechanism:
          "Uzoq jismdan kelayotgan parallel nurlar uzun fokusli obyektiv linzada fokuslanib tasvir hosil qiladi, qisqa fokusli okulyar esa bu tasvirni lupa kabi kattalashtiradi. Kattalashtirish ortgani sari ko‘rish maydoni torayadi.",
        terms: [
          {
            term: 'Fokus masofasi (F)',
            definition:
              "Linza markazidan parallel nurlar yig‘iladigan nuqtagacha bo‘lgan masofa (mm).",
          },
          {
            term: 'Burchakli kattalashtirish (Γ)',
            definition:
              "Teleskop orqali ko‘rilgan burchak o‘lchamining qurolsiz ko‘z bilan ko‘rilgan burchakka nisbati (F / f).",
          },
          {
            term: 'Ko‘rish maydoni',
            definition:
              "Teleskop okulyari orqali bir vaqtning o‘zida kuzatish mumkin bo‘lgan osmon qismining burchak kengligi.",
          },
        ],
      };
  }
}
