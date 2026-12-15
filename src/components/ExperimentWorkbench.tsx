import {useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  getAllowedReagents,
  getExperimentRuleSteps,
  type Experiment,
} from '../data/experiments';
import {VIRTUAL_REAGENTS, type VirtualReagent} from '../data/reagents';
import {getDynamicScientificExplanation} from '../data/scientificExplanations';

interface ExperimentWorkbenchProps {
  experiment: Experiment;
  isSaved: boolean;
  isCompleted?: boolean;
  onToggleSave: (id: string) => void;
  onCompleteExperiment?: (id: string) => void;
  onClose: () => void;
}

export function ExperimentWorkbench({
  experiment,
  isSaved,
  isCompleted = false,
  onToggleSave,
  onCompleteExperiment,
  onClose,
}: ExperimentWorkbenchProps) {
  const [checkedEquipment, setCheckedEquipment] = useState<Record<string, boolean>>({});
  const [isRunning, setIsRunning] = useState(true);
  const [tick, setTick] = useState(0);

  // Domain simulation state
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(6);

  const [pendulumLength, setPendulumLength] = useState(1.2);
  const [gravity, setGravity] = useState(9.81);

  const [incidenceAngle, setIncidenceAngle] = useState(45);
  const [refractiveIndex, setRefractiveIndex] = useState(1.52);

  const [naohVolume, setNaohVolume] = useState(15);
  const [temperatureC, setTemperatureC] = useState(35);
  const [concentration, setConcentration] = useState(1.0);

  const [elecCurrent, setElecCurrent] = useState(4.5);
  const [elecMinutes, setElecMinutes] = useState(10);

  const [magnification, setMagnification] = useState<40 | 100 | 400>(100);
  const [focusOffset, setFocusOffset] = useState(0);
  const [saltPercent, setSaltPercent] = useState(2);

  const [bloodPh, setBloodPh] = useState(7.4);
  const [pCo2, setPCo2] = useState(40);

  const [lightFlux, setLightFlux] = useState(450);
  const [co2Level, setCo2Level] = useState(0.06);

  const [semiMajorAxis, setSemiMajorAxis] = useState(1.5);
  const [eccentricity, setEccentricity] = useState(0.35);

  const [radialVelocity, setRadialVelocity] = useState(420);
  const [starTemp, setStarTemp] = useState(5800);

  const [objFocal, setObjFocal] = useState(800);
  const [eyeFocal, setEyeFocal] = useState(12);

  const [soluteMassG, setSoluteMassG] = useState(25);
  const [mixtureTempC, setMixtureTempC] = useState(25);
  const [stirSpeed, setStirSpeed] = useState(40);

  const explanationRef = useRef<HTMLDivElement>(null);

  const allowedReagents = useMemo(
    () => getAllowedReagents(experiment),
    [experiment]
  );
  const restrictedReagents = useMemo(
    () =>
      VIRTUAL_REAGENTS.filter(
        (r) => !experiment.allowedReagentIds.includes(r.id)
      ),
    [experiment]
  );
  const ruleSteps = useMemo(
    () => getExperimentRuleSteps(experiment),
    [experiment]
  );

  const [selectedReagentIds, setSelectedReagentIds] = useState<string[]>([]);
  const [activeReagentId, setActiveReagentId] = useState<string | null>(null);
  const [showRestrictedReagents, setShowRestrictedReagents] = useState(false);
  const [reagentGuardNotice, setReagentGuardNotice] = useState<string | null>(
    null
  );
  const [parameterStepCompleted, setParameterStepCompleted] = useState(false);
  const [recordedResult, setRecordedResult] = useState<string | null>(null);
  const [ruleFeedback, setRuleFeedback] = useState<{
    type: 'error' | 'info' | 'success';
    message: string;
  } | null>(null);

  const preparedCount = useMemo(
    () => experiment.equipment.filter((eq) => checkedEquipment[eq]).length,
    [experiment.equipment, checkedEquipment]
  );

  const equipmentReady = preparedCount === experiment.equipment.length;
  const reagentReady = selectedReagentIds.length > 0;
  const parameterReady = parameterStepCompleted;
  const observationReady = recordedResult !== null;

  const unlockedStepIndex = !equipmentReady
    ? 0
    : !reagentReady
      ? 1
      : !parameterReady
        ? 2
        : !observationReady
          ? 3
          : 4;

  // Reset checklist, sequential rule state, and simulation when switching experiments
  useEffect(() => {
    setCheckedEquipment({});
    setSelectedReagentIds([]);
    setActiveReagentId(null);
    setShowRestrictedReagents(false);
    setReagentGuardNotice(null);
    setParameterStepCompleted(false);
    setRecordedResult(null);
    setRuleFeedback(null);
    setSoluteMassG(25);
    setMixtureTempC(25);
    setStirSpeed(40);
    setIsRunning(true);
    setTick(0);
  }, [experiment]);

  const handleToggleEquipment = (eq: string) => {
    const next = {
      ...checkedEquipment,
      [eq]: !checkedEquipment[eq],
    };
    setCheckedEquipment(next);
    const nextCount = experiment.equipment.filter((item) => next[item]).length;
    if (nextCount === experiment.equipment.length && !equipmentReady) {
      setRuleFeedback({
        type: 'success',
        message:
          "01-bosqich bajarildi! Keyingi bosqich ochildi: ruxsat etilgan moddani tanlang.",
      });
    } else if (nextCount < experiment.equipment.length && equipmentReady) {
      setRuleFeedback({
        type: 'info',
        message:
          "Jihozlar to'liq ulanmagan. Davom etish uchun barcha virtual jihozlarni ulang.",
      });
    }
  };

  const handleConnectAllEquipment = () => {
    const all: Record<string, boolean> = {};
    experiment.equipment.forEach((item) => {
      all[item] = true;
    });
    setCheckedEquipment(all);
    setRuleFeedback({
      type: 'success',
      message:
        "01-bosqich bajarildi! Keyingi bosqich ochildi: ruxsat etilgan moddani tanlang.",
    });
  };

  const handleSelectReagent = (reagent: VirtualReagent) => {
    // Sequence Rule Guard: Step 1 (Equipment) must be completed first
    if (!equipmentReady) {
      setRuleFeedback({
        type: 'error',
        message: ruleSteps[1].wrongOrderExplanation,
      });
      return;
    }

    // Enforce allow-list: user may ONLY select permitted substances for this experiment
    if (!experiment.allowedReagentIds.includes(reagent.id)) {
      const msg = `"${reagent.name}" ushbu tajriba uchun ruxsat etilmagan. Faqat ruxsat etilgan moddalar ro'yxatidan tanlang.`;
      setReagentGuardNotice(msg);
      setRuleFeedback({type: 'error', message: msg});
      return;
    }

    const wasEmpty = selectedReagentIds.length === 0;
    setReagentGuardNotice(null);
    setActiveReagentId(reagent.id);
    setSelectedReagentIds((prev) =>
      prev.includes(reagent.id) ? prev : [...prev, reagent.id]
    );

    if (reagent.presetValues) {
      const p = reagent.presetValues;
      if (p.naohVolume !== undefined) setNaohVolume(p.naohVolume);
      if (p.refractiveIndex !== undefined) setRefractiveIndex(p.refractiveIndex);
      if (p.saltPercent !== undefined) setSaltPercent(p.saltPercent);
      if (p.concentration !== undefined) setConcentration(p.concentration);
      if (p.elecCurrent !== undefined) setElecCurrent(p.elecCurrent);
      if (p.bloodPh !== undefined) setBloodPh(p.bloodPh);
      if (p.co2Level !== undefined) setCo2Level(p.co2Level);
      if (p.resistance !== undefined) setResistance(p.resistance);
      if (p.soluteMassG !== undefined) setSoluteMassG(p.soluteMassG);
    }

    if (wasEmpty) {
      setRuleFeedback({
        type: 'success',
        message:
          "02-bosqich bajarildi! Endi 03-bosqich ochildi: tajriba parametrlarini sozlang.",
      });
    }
  };

  const toggleReagentSelection = (reagent: VirtualReagent) => {
    if (!equipmentReady) {
      setRuleFeedback({
        type: 'error',
        message: ruleSteps[1].wrongOrderExplanation,
      });
      return;
    }

    if (!experiment.allowedReagentIds.includes(reagent.id)) {
      setReagentGuardNotice(
        `"${reagent.name}" ushbu tajriba uchun ruxsat etilmagan.`
      );
      return;
    }

    setReagentGuardNotice(null);
    if (selectedReagentIds.includes(reagent.id)) {
      const next = selectedReagentIds.filter((id) => id !== reagent.id);
      setSelectedReagentIds(next);
      if (activeReagentId === reagent.id) {
        setActiveReagentId(next[0] ?? null);
      }
      if (next.length === 0) {
        setRuleFeedback({
          type: 'info',
          message: "Davom etish uchun kamida bitta ruxsat etilgan modda tanlanishi kerak.",
        });
      }
    } else {
      handleSelectReagent(reagent);
    }
  };

  const activeReagent = useMemo(
    () => allowedReagents.find((r) => r.id === activeReagentId) ?? null,
    [allowedReagents, activeReagentId]
  );

  const handleParameterAction = (
    applyChange: () => void,
    validateStep?: () => {ok: boolean; hint?: string}
  ) => {
    if (!equipmentReady || !reagentReady) {
      setRuleFeedback({
        type: 'error',
        message: ruleSteps[2].wrongOrderExplanation,
      });
      return;
    }

    applyChange();

    if (validateStep) {
      const res = validateStep();
      if (!res.ok) {
        if (res.hint) {
          setRuleFeedback({type: 'info', message: res.hint});
        }
        return;
      }
    }

    if (!parameterStepCompleted) {
      setParameterStepCompleted(true);
      setRuleFeedback({
        type: 'success',
        message:
          "03-bosqich bajarildi! Endi 04-bosqich ochildi: o'lchov natijasini qayd eting.",
      });
    }
  };

  // Escape key closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Animation loop for dynamic simulations
  useEffect(() => {
    if (!isRunning) return;
    let rafId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setTick((prev) => prev + dt);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning]);

  const handleReset = () => {
    setTick(0);
    setCheckedEquipment({});
    setSelectedReagentIds([]);
    setActiveReagentId(null);
    setReagentGuardNotice(null);
    setParameterStepCompleted(false);
    setRecordedResult(null);
    setRuleFeedback(null);
    setVoltage(12);
    setResistance(6);
    setPendulumLength(1.2);
    setGravity(9.81);
    setIncidenceAngle(45);
    setRefractiveIndex(1.52);
    setNaohVolume(15);
    setTemperatureC(35);
    setConcentration(1.0);
    setElecCurrent(4.5);
    setElecMinutes(10);
    setMagnification(100);
    setFocusOffset(0);
    setSaltPercent(2);
    setBloodPh(7.4);
    setPCo2(40);
    setLightFlux(450);
    setCo2Level(0.06);
    setSemiMajorAxis(1.5);
    setEccentricity(0.35);
    setRadialVelocity(420);
    setStarTemp(5800);
    setObjFocal(800);
    setEyeFocal(12);
    setSoluteMassG(25);
    setMixtureTempC(25);
    setStirSpeed(40);
  };

  // Calculations for each domain
  const currentAmps = voltage / resistance;
  const powerWatts = voltage * currentAmps;

  const pendulumPeriod = 2 * Math.PI * Math.sqrt(pendulumLength / gravity);
  const pendulumAngleRad =
    0.42 * Math.cos(((2 * Math.PI) / pendulumPeriod) * tick);

  // Titration pH (25 ml of 0.1 M HCl + naohVolume ml of 0.1 M NaOH)
  const calcPh = (volNaoh: number) => {
    const totalVol = 25 + volNaoh;
    const molesH = 25 * 0.1;
    const molesOH = volNaoh * 0.1;
    if (Math.abs(molesH - molesOH) < 0.005) return 7.0;
    if (molesH > molesOH) {
      const concH = (molesH - molesOH) / totalVol;
      return Math.max(0.7, Math.min(6.9, -Math.log10(concH)));
    }
    const concOH = (molesOH - molesH) / totalVol;
    const pOH = -Math.log10(concOH);
    return Math.min(13.3, Math.max(7.1, 14 - pOH));
  };
  const currentPh = calcPh(naohVolume);

  // Reaction rate (arbitrary calibrated units based on Arrhenius + conc)
  const reactionRateVal =
    concentration * Math.exp((temperatureC - 25) * 0.055) * 1.4;

  // Electrolysis Faraday (moles of e- = I * t / F)
  const chargeCoulombs = elecCurrent * elecMinutes * 60;
  const molesH2 = chargeCoulombs / (2 * 96485);
  const volH2Liters = molesH2 * 22.4;
  const volO2Liters = volH2Liters / 2;

  // Bohr Effect P50
  const p50 = 26.8 * Math.pow(10, 0.48 * (7.4 - bloodPh)) * (1 + (pCo2 - 40) * 0.003);

  // Photosynthesis rate
  const photoMaxByLight = (100 * lightFlux) / (lightFlux + 220);
  const photoMaxByCo2 = (100 * co2Level) / (co2Level + 0.035);
  const photoRate = Math.min(photoMaxByLight, photoMaxByCo2);

  // Kepler Orbit
  const orbitalPeriodYears = Math.pow(semiMajorAxis, 1.5);
  const orbitMeanMotion = (2 * Math.PI) / Math.max(0.4, orbitalPeriodYears);
  const orbitTheta = tick * orbitMeanMotion * 0.65;
  const bAxisRatio = Math.sqrt(1 - eccentricity * eccentricity);
  const rOrbit =
    (semiMajorAxis * (1 - eccentricity * eccentricity)) /
    (1 + eccentricity * Math.cos(orbitTheta));
  const orbitalSpeedKms =
    29.78 * Math.sqrt(2 / rOrbit - 1 / semiMajorAxis);

  // Spectroscopy Doppler shift around H-alpha 656.3 nm
  const hAlphaBase = 656.3;
  const deltaLambda = hAlphaBase * (radialVelocity / 299792.458);
  const observedLambda = hAlphaBase + deltaLambda;

  // Telescope magnification
  const telescopeMag = objFocal / eyeFocal;
  const fieldOfViewDeg = 52 / telescopeMag;

  // Mixture solubility & immiscible density layering (100 ml H2O)
  const solubilityLimitG = 35.7 + 0.035 * mixtureTempC;
  const isOilMixture =
    activeReagentId === 'vegetable-oil' ||
    (selectedReagentIds.includes('vegetable-oil') &&
      !selectedReagentIds.includes('nacl-crystals'));
  const dissolvedSaltG = Math.min(soluteMassG, solubilityLimitG);
  const precipitateSaltG = Math.max(0, soluteMassG - solubilityLimitG);
  const saturationPercent = Math.min(
    100,
    (dissolvedSaltG / solubilityLimitG) * 100
  );

  const scientificExplanation = useMemo(
    () =>
      getDynamicScientificExplanation(experiment, {
        activeReagentId,
        selectedReagentIds,
        voltage,
        resistance,
        currentAmps,
        pendulumLength,
        gravity,
        pendulumPeriod,
        incidenceAngle,
        refractiveIndex,
        naohVolume,
        currentPh,
        temperatureC,
        concentration,
        reactionRateVal,
        elecCurrent,
        elecMinutes,
        volH2Liters,
        volO2Liters,
        magnification,
        saltPercent,
        bloodPh,
        pCo2,
        p50,
        lightFlux,
        co2Level,
        photoRate,
        semiMajorAxis,
        eccentricity,
        orbitalPeriodYears,
        radialVelocity,
        observedLambda,
        objFocal,
        eyeFocal,
        telescopeMag,
        soluteMassG,
        mixtureTempC,
        stirSpeed,
        solubilityLimitG,
      }),
    [
      experiment,
      activeReagentId,
      selectedReagentIds,
      voltage,
      resistance,
      currentAmps,
      pendulumLength,
      gravity,
      pendulumPeriod,
      incidenceAngle,
      refractiveIndex,
      naohVolume,
      currentPh,
      temperatureC,
      concentration,
      reactionRateVal,
      elecCurrent,
      elecMinutes,
      volH2Liters,
      volO2Liters,
      magnification,
      saltPercent,
      bloodPh,
      pCo2,
      p50,
      lightFlux,
      co2Level,
      photoRate,
      semiMajorAxis,
      eccentricity,
      orbitalPeriodYears,
      radialVelocity,
      observedLambda,
      objFocal,
      eyeFocal,
      telescopeMag,
      soluteMassG,
      mixtureTempC,
      stirSpeed,
      solubilityLimitG,
    ]
  );

  const buildObservationSummary = (): string => {
    switch (experiment.simulationKind) {
      case 'mixture':
        return isOilMixture
          ? `Moy = ${soluteMassG.toFixed(0)} ml, ρ_moy = 0.91 g/sm³, ρ_suv = 1.00 g/sm³ → 2 qatlam`
          : `T = ${mixtureTempC} °C, m_NaCl = ${soluteMassG.toFixed(0)} g → Erigan: ${dissolvedSaltG.toFixed(1)} g, Cho‘kma: ${precipitateSaltG.toFixed(1)} g`;
      case 'circuit':
        return `U = ${voltage.toFixed(1)} V, R = ${resistance.toFixed(1)} Ω → I = ${currentAmps.toFixed(2)} A`;
      case 'pendulum':
        return `L = ${pendulumLength.toFixed(2)} m, g = ${gravity.toFixed(2)} m/s² → T = ${pendulumPeriod.toFixed(2)} s`;
      case 'prism':
        return `α₁ = ${incidenceAngle}°, n = ${refractiveIndex.toFixed(2)}`;
      case 'titration':
        return `V_NaOH = ${naohVolume.toFixed(1)} ml → pH = ${currentPh.toFixed(2)}`;
      case 'reactionRate':
        return `T = ${temperatureC} °C, [A] = ${concentration.toFixed(1)} mol/L → v = ${reactionRateVal.toFixed(2)} mol/L·s`;
      case 'electrolysis':
        return `I = ${elecCurrent.toFixed(1)} A, t = ${elecMinutes} daq → H₂: ${volH2Liters.toFixed(2)} L, O₂: ${volO2Liters.toFixed(2)} L`;
      case 'microscopy':
        return `Kattalashtirish ${magnification}×, NaCl = ${saltPercent}%`;
      case 'bohrEffect':
        return `pH = ${bloodPh.toFixed(2)}, pCO₂ = ${pCo2} mmHg → P₅₀ = ${p50.toFixed(1)} mmHg`;
      case 'photosynthesis':
        return `Yorug'lik = ${lightFlux} µmol, CO₂ = ${co2Level.toFixed(2)}% → ${Math.round(photoRate)} O₂/daq`;
      case 'keplerOrbit':
        return `a = ${semiMajorAxis.toFixed(1)} AU, e = ${eccentricity.toFixed(2)} → T = ${orbitalPeriodYears.toFixed(2)} yil`;
      case 'spectroscopy':
        return `v = ${radialVelocity} km/s → λ(H-α) = ${observedLambda.toFixed(2)} nm`;
      case 'telescope':
        return `F = ${objFocal} mm, f = ${eyeFocal} mm → Γ = ${telescopeMag.toFixed(1)}×`;
    }
  };

  const handleRecordObservation = () => {
    if (!equipmentReady || !reagentReady || !parameterReady) {
      setRuleFeedback({
        type: 'error',
        message: ruleSteps[3].wrongOrderExplanation,
      });
      return;
    }
    const summary = buildObservationSummary();
    setRecordedResult(summary);
    setRuleFeedback({
      type: 'success',
      message:
        "04-bosqich bajarildi! Barcha tajriba qoidalari yakunlandi va ilmiy izoh ochildi.",
    });
    onCompleteExperiment?.(experiment.id);
    requestAnimationFrame(() => {
      explanationRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };

  const handleStepCardClick = (stepIdx: number) => {
    if (stepIdx > unlockedStepIndex) {
      setRuleFeedback({
        type: 'error',
        message: ruleSteps[stepIdx].wrongOrderExplanation,
      });
      return;
    }
    if (stepIdx === unlockedStepIndex) {
      setRuleFeedback({
        type: 'info',
        message: `Faol bosqich (0${stepIdx + 1}): ${ruleSteps[stepIdx].instruction}`,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workbench-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Workbench Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono tabular-nums">{experiment.code}</span>
              <span aria-hidden="true">·</span>
              <span>{experiment.discipline}</span>
              <span aria-hidden="true">·</span>
              <span>{experiment.subtopic}</span>
              <span aria-hidden="true">·</span>
              <span>{experiment.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {experiment.durationMinutes} daqiqa
              </span>
            </div>
            <h2
              id="workbench-title"
              className="mt-0.5 truncate text-lg font-semibold text-slate-900 sm:text-xl"
            >
              {experiment.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(experiment.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSaved
                  ? 'border-sky-600 bg-sky-50 text-sky-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-sky-600 text-sky-600' : ''}`} />
              {isSaved ? 'Saqlangan' : 'Saqlash'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Oynani yopish"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Two-Zone Sandbox Body */}
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
          {/* Left Zone: Interactive Simulation Stage (60-65%) */}
          <div className="flex flex-col border-b border-slate-200 bg-[#F8FAFC] p-5 lg:col-span-7 lg:overflow-y-auto lg:border-b-0 lg:border-r">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <div>
                <span className="text-xs font-medium text-slate-500">
                  Asosiy formula
                </span>
                <p className="font-mono text-sm font-semibold text-slate-900">
                  {experiment.formula}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      To&apos;xtatish
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Boshlash
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Qayta o&apos;rnatish
                </button>
              </div>
            </div>

            {/* Interactive SVG Viewport */}
            <div className="relative flex-1 min-h-[310px] overflow-hidden rounded-lg border border-slate-200 bg-white p-4">
              {experiment.simulationKind === 'circuit' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Kuchlanish (U)</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {voltage.toFixed(1)} V
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Tok kuchi (I)</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {currentAmps.toFixed(2)} A
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Quvvat (P)</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {powerWatts.toFixed(1)} W
                      </p>
                    </div>
                  </div>
                  <svg viewBox="0 0 460 220" className="w-full flex-1" fill="none">
                    <rect x="44" y="34" width="372" height="148" rx="6" stroke="#334155" strokeWidth="2.5" />
                    {/* Battery */}
                    <rect x="28" y="88" width="32" height="40" fill="#FFFFFF" />
                    <line x1="34" y1="96" x2="54" y2="96" stroke="#0F172A" strokeWidth="3" />
                    <line x1="39" y1="112" x2="49" y2="112" stroke="#0F172A" strokeWidth="2" />
                    <text x="16" y="84" className="fill-slate-700 text-[11px] font-mono">+{voltage}V</text>
                    {/* Ammeter */}
                    <circle cx="230" cy="34" r="22" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
                    <text x="225" y="38" className="fill-sky-700 text-[13px] font-mono font-bold">A</text>
                    <text x="206" y="69" className="fill-sky-700 text-[11px] font-mono">
                      {currentAmps.toFixed(2)} A
                    </text>
                    {/* Resistor / Rheostat */}
                    <rect x="176" y="168" width="108" height="28" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
                    <text x="206" y="186" className="fill-slate-800 text-[11px] font-mono">
                      R = {resistance} Ω
                    </text>
                    {/* Voltmeter parallel */}
                    <path d="M 140 182 L 140 120 L 320 120 L 320 182" stroke="#64748B" strokeWidth="1.6" strokeDasharray="4 3" />
                    <circle cx="230" cy="120" r="19" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
                    <text x="225" y="124" className="fill-slate-900 text-[12px] font-mono font-bold">V</text>
                    {/* Animated electron flow dots */}
                    {[0, 0.25, 0.5, 0.75].map((offset) => {
                      const phase = ((tick * currentAmps * 0.14 + offset) % 1);
                      const cx = 60 + phase * 340;
                      return (
                        <circle key={offset} cx={cx} cy="34" r="3.5" fill="#0284C7" />
                      );
                    })}
                  </svg>
                </div>
              )}

              {experiment.simulationKind === 'pendulum' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Ip uzunligi (L)</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {pendulumLength.toFixed(2)} m
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Tebranish davri (T)</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {pendulumPeriod.toFixed(2)} s
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Chastota (ν)</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {(1 / pendulumPeriod).toFixed(2)} Hz
                      </p>
                    </div>
                  </div>
                  <svg viewBox="0 0 420 240" className="w-full flex-1" fill="none">
                    <line x1="90" y1="24" x2="330" y2="24" stroke="#0F172A" strokeWidth="3" />
                    <line x1="210" y1="24" x2="210" y2="220" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.5" />
                    {(() => {
                      const pxLen = 65 + pendulumLength * 55;
                      const bx = 210 + Math.sin(pendulumAngleRad) * pxLen;
                      const by = 24 + Math.cos(pendulumAngleRad) * pxLen;
                      return (
                        <g>
                          <line x1="210" y1="24" x2={bx} y2={by} stroke="#334155" strokeWidth="2.2" />
                          <circle cx={bx} cy={by} r="15" fill="#0284C7" fillOpacity="0.2" stroke="#0284C7" strokeWidth="2.2" />
                          <circle cx={bx} cy={by} r="4.5" fill="#0284C7" />
                        </g>
                      );
                    })()}
                  </svg>
                </div>
              )}

              {experiment.simulationKind === 'prism' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Tushish burchagi</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {incidenceAngle}°
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Sindirish ko&apos;rsatkichi</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        n = {refractiveIndex.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Sinish burchagi</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {(
                          (Math.asin(
                            Math.sin((incidenceAngle * Math.PI) / 180) / refractiveIndex
                          ) *
                            180) /
                          Math.PI
                        ).toFixed(1)}
                        °
                      </p>
                    </div>
                  </div>
                  <svg viewBox="0 0 460 220" className="w-full flex-1" fill="none">
                    <polygon
                      points="230,28 148,186 312,186"
                      fill="#E0F2FE"
                      fillOpacity="0.45"
                      stroke="#0F172A"
                      strokeWidth="2"
                    />
                    {(() => {
                      const entryX = 189;
                      const entryY = 107;
                      const inRad = (incidenceAngle * Math.PI) / 180;
                      const startX = entryX - Math.cos(inRad * 0.55) * 145;
                      const startY = entryY + Math.sin(inRad * 0.55) * 60;
                      const spread = (refractiveIndex - 1.2) * 58;
                      return (
                        <g>
                          <line x1={startX} y1={startY} x2={entryX} y2={entryY} stroke="#0F172A" strokeWidth="2.5" />
                          <line x1={entryX} y1={entryY} x2="271" y2={108 + spread * 0.15} stroke="#0284C7" strokeWidth="2" />
                          <line x1="271" y1={108 + spread * 0.15} x2="430" y2={95 + spread * 0.5} stroke="#DC2626" strokeWidth="2" />
                          <line x1="271" y1={108 + spread * 0.15} x2="430" y2={114 + spread * 0.9} stroke="#D97706" strokeWidth="2" />
                          <line x1="271" y1={108 + spread * 0.15} x2="430" y2={133 + spread * 1.3} stroke="#059669" strokeWidth="2" />
                          <line x1="271" y1={108 + spread * 0.15} x2="430" y2={152 + spread * 1.7} stroke="#4F46E5" strokeWidth="2" />
                        </g>
                      );
                    })()}
                  </svg>
                </div>
              )}

              {experiment.simulationKind === 'titration' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Qo&apos;shilgan NaOH</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {naohVolume.toFixed(1)} ml
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Joriy pH</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {currentPh.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Muhit holati</span>
                      <p
                        className={`text-xs font-semibold mt-1 ${
                          currentPh < 6.5
                            ? 'text-sky-700'
                            : currentPh <= 8.2
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                        }`}
                      >
                        {currentPh < 6.5
                          ? '● Kislotali muhit'
                          : currentPh <= 8.2
                            ? '● Ekvivalent nuqta'
                            : '▲ Ishqoriy muhit'}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center gap-4 flex-1">
                    {/* Burette & Flask */}
                    <svg viewBox="0 0 180 210" className="col-span-5 h-48 w-full" fill="none">
                      <rect x="78" y="10" width="24" height="86" stroke="#334155" strokeWidth="1.8" />
                      <rect
                        x="80"
                        y={14 + (naohVolume / 50) * 76}
                        width="20"
                        height={80 - (naohVolume / 50) * 76}
                        fill="#BAE6FD"
                      />
                      <line x1="90" y1="96" x2="90" y2="112" stroke="#334155" strokeWidth="2" />
                      <polygon
                        points="76,120 104,120 134,188 46,188"
                        fill={
                          currentPh < 7.8
                            ? '#E0F2FE'
                            : currentPh < 9.2
                              ? '#FCE7F3'
                              : '#F472B6'
                        }
                        fillOpacity="0.65"
                        stroke="#0F172A"
                        strokeWidth="2"
                      />
                    </svg>
                    {/* Live Titration Curve */}
                    <svg viewBox="0 0 260 190" className="col-span-7 h-48 w-full" fill="none">
                      <line x1="34" y1="162" x2="245" y2="162" stroke="#64748B" strokeWidth="1.5" />
                      <line x1="34" y1="18" x2="34" y2="162" stroke="#64748B" strokeWidth="1.5" />
                      <line x1="34" y1="90" x2="245" y2="90" stroke="#E2E8F0" strokeDasharray="3 3" />
                      <path
                        d={Array.from({length: 51}, (_, v) => {
                          const x = 34 + (v / 50) * 206;
                          const y = 162 - (calcPh(v) / 14) * 140;
                          return `${v === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                        }).join(' ')}
                        stroke="#0284C7"
                        strokeWidth="2.2"
                      />
                      <circle
                        cx={34 + (naohVolume / 50) * 206}
                        cy={162 - (currentPh / 14) * 140}
                        r="5"
                        fill="#0F172A"
                      />
                      <text x="6" y="94" className="fill-slate-500 text-[10px] font-mono">pH 7</text>
                      <text x="122" y="178" className="fill-slate-500 text-[10px] font-mono">V_NaOH (ml)</text>
                    </svg>
                  </div>
                </div>
              )}

              {experiment.simulationKind === 'reactionRate' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Harorat</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {temperatureC} °C
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Konsentratsiya</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {concentration.toFixed(1)} mol/L
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Reaksiya tezligi</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {reactionRateVal.toFixed(2)} mol/L·s
                      </p>
                    </div>
                  </div>
                  <svg viewBox="0 0 420 200" className="w-full flex-1" fill="none">
                    <rect x="26" y="24" width="150" height="150" rx="6" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
                    {Array.from({length: Math.round(concentration * 10)}).map((_, idx) => {
                      const speed = 0.6 + (temperatureC - 20) * 0.04;
                      const x = 42 + ((Math.sin(tick * speed + idx * 1.7) + 1) * 0.5) * 118;
                      const y = 40 + ((Math.cos(tick * speed * 1.2 + idx * 2.3) + 1) * 0.5) * 118;
                      return (
                        <circle
                          key={idx}
                          cx={x}
                          cy={y}
                          r="4.5"
                          fill={idx % 2 === 0 ? '#0284C7' : '#D97706'}
                        />
                      );
                    })}
                    {/* Kinetic Curve */}
                    <line x1="215" y1="165" x2="395" y2="165" stroke="#64748B" strokeWidth="1.5" />
                    <line x1="215" y1="25" x2="215" y2="165" stroke="#64748B" strokeWidth="1.5" />
                    <path
                      d={Array.from({length: 25}, (_, i) => {
                        const t = i / 24;
                        const x = 215 + t * 175;
                        const y = 165 - (1 - Math.exp(-reactionRateVal * 0.28 * t * 3)) * 130;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      }).join(' ')}
                      stroke="#0284C7"
                      strokeWidth="2.4"
                    />
                    <text x="270" y="184" className="fill-slate-500 text-[10px] font-mono">Vaqt (s)</text>
                  </svg>
                </div>
              )}

              {experiment.simulationKind === 'electrolysis' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Zaryad (Q = I·t)</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {chargeCoulombs.toFixed(0)} C
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Vodorod (H₂)</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {volH2Liters.toFixed(2)} L
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Kislorod (O₂)</span>
                      <p className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                        {volO2Liters.toFixed(2)} L
                      </p>
                    </div>
                  </div>
                  <svg viewBox="0 0 420 200" className="w-full flex-1" fill="none">
                    {/* Hofmann Columns */}
                    <rect x="115" y="24" width="44" height="145" stroke="#0F172A" strokeWidth="2" />
                    <rect x="261" y="24" width="44" height="145" stroke="#0F172A" strokeWidth="2" />
                    <line x1="159" y1="145" x2="261" y2="145" stroke="#0F172A" strokeWidth="2" />
                    {(() => {
                      const h2Height = Math.min(115, volH2Liters * 42);
                      const o2Height = h2Height / 2;
                      return (
                        <g>
                          <rect x="117" y={26 + h2Height} width="40" height={141 - h2Height} fill="#E0F2FE" />
                          <rect x="263" y={26 + o2Height} width="40" height={141 - o2Height} fill="#E0F2FE" />
                          <text x="118" y="186" className="fill-slate-700 text-[11px] font-mono">H₂ (2 hajm)</text>
                          <text x="264" y="186" className="fill-slate-700 text-[11px] font-mono">O₂ (1 hajm)</text>
                        </g>
                      );
                    })()}
                  </svg>
                </div>
              )}

              {experiment.simulationKind === 'microscopy' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Kattalashtirish</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {magnification}×
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">NaCl eritmasi</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {saltPercent}%
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Hujayra holati</span>
                      <p className="text-xs font-semibold text-slate-800 mt-1">
                        {saltPercent <= 1 ? '● Turgor holati' : '▲ Plazmoliz'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-1 items-center justify-center">
                    <div
                      className="relative flex h-52 w-52 items-center justify-center rounded-full border-4 border-slate-800 bg-emerald-50/40 overflow-hidden"
                      style={{
                        filter: `blur(${Math.abs(focusOffset) * 0.14}px)`,
                      }}
                    >
                      <svg
                        viewBox="0 0 200 200"
                        className="h-full w-full transition-transform duration-200"
                        style={{
                          transform: `scale(${magnification === 40 ? 0.72 : magnification === 100 ? 1 : 1.38})`,
                        }}
                      >
                        <rect x="28" y="42" width="144" height="116" rx="12" fill="none" stroke="#065F46" strokeWidth="4" />
                        {(() => {
                          const shrink = saltPercent * 2.4;
                          return (
                            <g>
                              <rect
                                x={34 + shrink}
                                y={48 + shrink * 0.8}
                                width={132 - shrink * 2}
                                height={104 - shrink * 1.6}
                                rx={10 + shrink}
                                fill="#A7F3D0"
                                fillOpacity="0.45"
                                stroke="#059669"
                                strokeWidth="2"
                              />
                              <circle cx="100" cy="100" r={16 - shrink * 0.25} fill="#047857" fillOpacity="0.35" />
                            </g>
                          );
                        })()}
                      </svg>
                    </div>
                  </div>
                </div>
              )}

              {experiment.simulationKind === 'bohrEffect' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Qon pH darajasi</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {bloodPh.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">P₅₀ nuqtasi</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {p50.toFixed(1)} mmHg
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Moyillik holati</span>
                      <p className="text-xs font-semibold text-slate-800 mt-1">
                        {bloodPh < 7.35 ? '▲ O‘ngga siljish' : '● Normal egri chiziq'}
                      </p>
                    </div>
                  </div>
                  <svg viewBox="0 0 420 200" className="w-full flex-1" fill="none">
                    <line x1="42" y1="170" x2="395" y2="170" stroke="#64748B" strokeWidth="1.5" />
                    <line x1="42" y1="20" x2="42" y2="170" stroke="#64748B" strokeWidth="1.5" />
                    {/* Reference pH 7.4 curve */}
                    <path
                      d={Array.from({length: 41}, (_, i) => {
                        const po2 = i * 2.5;
                        const sat = Math.pow(po2, 2.7) / (Math.pow(po2, 2.7) + Math.pow(26.8, 2.7));
                        const x = 42 + (po2 / 100) * 345;
                        const y = 170 - sat * 140;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      }).join(' ')}
                      stroke="#94A3B8"
                      strokeDasharray="4 3"
                      strokeWidth="1.8"
                    />
                    {/* Dynamic shifted curve */}
                    <path
                      d={Array.from({length: 41}, (_, i) => {
                        const po2 = i * 2.5;
                        const sat = Math.pow(po2, 2.7) / (Math.pow(po2, 2.7) + Math.pow(p50, 2.7));
                        const x = 42 + (po2 / 100) * 345;
                        const y = 170 - sat * 140;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      }).join(' ')}
                      stroke="#0284C7"
                      strokeWidth="2.5"
                    />
                    <text x="12" y="96" className="fill-slate-500 text-[10px] font-mono">50%</text>
                    <text x="320" y="186" className="fill-slate-500 text-[10px] font-mono">pO₂ (mmHg)</text>
                  </svg>
                </div>
              )}

              {experiment.simulationKind === 'photosynthesis' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Yorug&apos;lik oqimi</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {lightFlux} µmol
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">CO₂ miqdori</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {co2Level.toFixed(2)}%
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">O₂ ajralishi</span>
                      <p className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                        {Math.round(photoRate)} pufakcha/daq
                      </p>
                    </div>
                  </div>
                  <svg viewBox="0 0 420 200" className="w-full flex-1" fill="none">
                    <rect x="44" y="28" width="110" height="145" rx="6" fill="#ECFEFF" stroke="#0F172A" strokeWidth="2" />
                    <path d="M 99 162 L 99 95" stroke="#059669" strokeWidth="4" />
                    <ellipse cx="86" cy="122" rx="14" ry="6" fill="#10B981" />
                    <ellipse cx="112" cy="112" rx="14" ry="6" fill="#10B981" />
                    {Array.from({length: Math.max(2, Math.round(photoRate / 12))}).map((_, idx) => {
                      const y = 100 - ((tick * (18 + photoRate * 0.4) + idx * 19) % 68);
                      return (
                        <circle key={idx} cx={95 + (idx % 3) * 5} cy={y} r="3" fill="#0284C7" fillOpacity="0.7" />
                      );
                    })}
                    {/* Saturation Curve */}
                    <line x1="196" y1="168" x2="395" y2="168" stroke="#64748B" strokeWidth="1.5" />
                    <line x1="196" y1="24" x2="196" y2="168" stroke="#64748B" strokeWidth="1.5" />
                    <path
                      d={Array.from({length: 30}, (_, i) => {
                        const lux = (i / 29) * 1000;
                        const r = Math.min((100 * lux) / (lux + 220), photoMaxByCo2);
                        const x = 196 + (lux / 1000) * 192;
                        const y = 168 - (r / 100) * 135;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      }).join(' ')}
                      stroke="#059669"
                      strokeWidth="2.4"
                    />
                    <circle
                      cx={196 + (lightFlux / 1000) * 192}
                      cy={168 - (photoRate / 100) * 135}
                      r="5"
                      fill="#0F172A"
                    />
                  </svg>
                </div>
              )}

              {experiment.simulationKind === 'keplerOrbit' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Orbita davri (T)</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {orbitalPeriodYears.toFixed(2)} yil
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Masofa (r)</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {rOrbit.toFixed(2)} AU
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Orbital tezlik</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {orbitalSpeedKms.toFixed(1)} km/s
                      </p>
                    </div>
                  </div>
                  <svg viewBox="0 0 420 210" className="w-full flex-1" fill="none">
                    {(() => {
                      const cx = 210;
                      const cy = 105;
                      const rx = 50 + semiMajorAxis * 26;
                      const ry = rx * bAxisRatio;
                      const focusOffset = rx * eccentricity;
                      const sunX = cx - focusOffset;
                      const px = cx + rx * Math.cos(orbitTheta);
                      const py = cy + ry * Math.sin(orbitTheta);
                      return (
                        <g>
                          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="4 3" />
                          <line x1={sunX} y1={cy} x2={px} y2={py} stroke="#0284C7" strokeWidth="1.5" />
                          <circle cx={sunX} cy={cy} r="12" fill="#F59E0B" />
                          <circle cx={px} cy={py} r="7" fill="#0284C7" />
                        </g>
                      );
                    })()}
                  </svg>
                </div>
              )}

              {experiment.simulationKind === 'spectroscopy' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Radial tezlik (v)</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {radialVelocity > 0 ? `+${radialVelocity}` : radialVelocity} km/s
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">H-α to&apos;lqin uzunligi</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {observedLambda.toFixed(2)} nm
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Dopler siljishi</span>
                      <p className="text-xs font-semibold text-slate-800 mt-1">
                        {radialVelocity > 50
                          ? '▲ Qizil siljish'
                          : radialVelocity < -50
                            ? '● Binafsha siljish'
                            : '● Tinch etalon'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-center gap-4">
                    <div>
                      <span className="text-xs text-slate-500">Etalon spektr (656.3 nm)</span>
                      <div className="relative mt-1 h-12 w-full rounded bg-gradient-to-r from-indigo-600 via-emerald-500 via-amber-400 to-red-600">
                        <div
                          className="absolute top-0 bottom-0 w-1 bg-slate-950"
                          style={{left: '82%'}}
                        />
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">
                        Kuzatilayotgan yulduz spektri ({starTemp} K)
                      </span>
                      <div className="relative mt-1 h-14 w-full rounded bg-gradient-to-r from-indigo-600 via-emerald-500 via-amber-400 to-red-600">
                        <div
                          className="absolute top-0 bottom-0 w-1.5 bg-slate-950 transition-all"
                          style={{
                            left: `${Math.min(96, Math.max(66, 82 + deltaLambda * 4.5))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {experiment.simulationKind === 'telescope' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-500">Kattalashtirish (Γ)</span>
                      <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                        {telescopeMag.toFixed(1)}×
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Ko&apos;rish maydoni</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {fieldOfViewDeg.toFixed(2)}°
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Obyektiv / Okulyar</span>
                      <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {objFocal}/{eyeFocal} mm
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-1 items-center justify-center">
                    <div className="relative flex h-52 w-52 items-center justify-center rounded-full border-4 border-slate-900 bg-slate-950 overflow-hidden">
                      <svg
                        viewBox="0 0 200 200"
                        className="h-full w-full transition-transform duration-200"
                        style={{
                          transform: `scale(${Math.min(2.6, Math.max(0.65, telescopeMag / 65))})`,
                        }}
                      >
                        <circle cx="100" cy="100" r="48" fill="#CBD5E1" />
                        <circle cx="84" cy="86" r="10" fill="#94A3B8" />
                        <circle cx="118" cy="108" r="14" fill="#94A3B8" />
                        <circle cx="96" cy="122" r="7" fill="#64748B" />
                      </svg>
                    </div>
                  </div>
                </div>
              )}
              {experiment.simulationKind === 'mixture' && (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="grid grid-cols-3 gap-3 border-b border-slate-100 pb-3">
                    {isOilMixture ? (
                      <>
                        <div>
                          <span className="text-xs text-slate-500">Moy / Suv hajmi</span>
                          <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                            {soluteMassG.toFixed(0)} / 100 ml
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500">Zichlik farqi (Δρ)</span>
                          <p className="font-mono text-lg font-semibold text-amber-700 tabular-nums">
                            0.91 vs 1.00 g/sm³
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500">Aralashma holati</span>
                          <p className="mt-1 text-xs font-semibold text-amber-700">
                            {stirSpeed > 65
                              ? '▲ Vaqtincha emulsiya'
                              : '● 2 aniq qatlam'}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <span className="text-xs text-slate-500">Erigan tuz</span>
                          <p className="font-mono text-lg font-semibold text-sky-700 tabular-nums">
                            {dissolvedSaltG.toFixed(1)} g
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500">Cho&apos;kma (ortiqcha)</span>
                          <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                            {precipitateSaltG.toFixed(1)} g
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500">Eritma holati</span>
                          <p
                            className={`mt-1 text-xs font-semibold ${
                              precipitateSaltG > 0.2
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {precipitateSaltG > 0.2
                              ? "▲ To‘yingan + cho‘kma"
                              : `● Gomogen (${saturationPercent.toFixed(0)}%)`}
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Quick comparison switch between Salt+Water and Oil+Water */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">
                      Kuzatilayotgan tizim:
                    </span>
                    <div className="inline-flex rounded-lg bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (!equipmentReady) {
                            setRuleFeedback({
                              type: 'error',
                              message: ruleSteps[1].wrongOrderExplanation,
                            });
                            return;
                          }
                          const saltReagent = allowedReagents.find(
                            (r) => r.id === 'nacl-crystals'
                          );
                          if (saltReagent) handleSelectReagent(saltReagent);
                        }}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          !isOilMixture
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Suv + Tuz (erish)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!equipmentReady) {
                            setRuleFeedback({
                              type: 'error',
                              message: ruleSteps[1].wrongOrderExplanation,
                            });
                            return;
                          }
                          const oilReagent = allowedReagents.find(
                            (r) => r.id === 'vegetable-oil'
                          );
                          if (oilReagent) handleSelectReagent(oilReagent);
                        }}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          isOilMixture
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Suv + Moy (qatlam)
                      </button>
                    </div>
                  </div>

                  <svg viewBox="0 0 440 205" className="w-full flex-1" fill="none">
                    {/* Beaker body */}
                    <path
                      d="M 74 22 L 74 176 Q 74 186 84 186 L 236 186 Q 246 186 246 176 L 246 22"
                      stroke="#0F172A"
                      strokeWidth="2.2"
                    />
                    <line x1="68" y1="22" x2="252" y2="22" stroke="#0F172A" strokeWidth="2.2" />

                    {isOilMixture ? (
                      (() => {
                        const oilHeight = Math.max(20, Math.min(56, soluteMassG * 0.9));
                        const waterTop = 104;
                        const oilTop = waterTop - oilHeight;
                        const waveOffset = Math.sin(tick * (1.2 + stirSpeed * 0.05)) * (stirSpeed * 0.03);
                        return (
                          <g>
                            {/* Lower water layer (rho = 1.00 g/cm3) */}
                            <rect
                              x="76"
                              y={waterTop}
                              width="168"
                              height={184 - waterTop}
                              fill="#BAE6FD"
                              fillOpacity="0.65"
                            />
                            {/* Upper oil layer (rho = 0.91 g/cm3) */}
                            <rect
                              x="76"
                              y={oilTop}
                              width="168"
                              height={oilHeight}
                              fill="#FACC15"
                              fillOpacity="0.72"
                            />
                            {/* Distinct meniscus / phase boundary */}
                            <path
                              d={`M 76 ${waterTop} Q 160 ${waterTop + waveOffset} 244 ${waterTop}`}
                              stroke="#B45309"
                              strokeWidth="2"
                            />
                            {/* Temporary emulsion droplets when stirring fast */}
                            {stirSpeed > 25 &&
                              Array.from({
                                length: Math.min(12, Math.round(stirSpeed / 9)),
                              }).map((_, i) => {
                                const dx = 90 + ((i * 29 + tick * stirSpeed * 0.4) % 140);
                                const dy =
                                  waterTop +
                                  8 +
                                  Math.abs(Math.sin(tick * 2.2 + i)) *
                                    Math.min(44, stirSpeed * 0.45);
                                return (
                                  <circle
                                    key={i}
                                    cx={dx}
                                    cy={dy}
                                    r="3.2"
                                    fill="#EAB308"
                                    fillOpacity="0.85"
                                  />
                                );
                              })}
                            <text x="112" y={oilTop + oilHeight * 0.58} className="fill-amber-950 text-[10px] font-mono font-semibold">
                              MOY (0.91 g/sm³)
                            </text>
                            <text x="110" y="148" className="fill-sky-950 text-[10px] font-mono font-semibold">
                              SUV (1.00 g/sm³)
                            </text>
                          </g>
                        );
                      })()
                    ) : (
                      (() => {
                        const ionCount = Math.max(
                          4,
                          Math.round((dissolvedSaltG / 45) * 26)
                        );
                        const precipCount = Math.min(
                          20,
                          Math.round(precipitateSaltG * 0.7)
                        );
                        const motionFactor = 0.7 + (mixtureTempC - 15) * 0.03 + stirSpeed * 0.025;
                        return (
                          <g>
                            {/* Homogeneous NaCl aqueous solution */}
                            <rect
                              x="76"
                              y="66"
                              width="168"
                              height="118"
                              fill="#E0F2FE"
                              fillOpacity={0.55 + (saturationPercent / 100) * 0.25}
                            />
                            <line x1="76" y1="66" x2="244" y2="66" stroke="#0284C7" strokeWidth="1.8" />
                            {/* Hydrated Na+ and Cl- ions */}
                            {Array.from({length: ionCount}).map((_, idx) => {
                              const cx =
                                88 +
                                ((Math.sin(tick * motionFactor + idx * 1.9) + 1) * 0.5) * 144;
                              const cy =
                                78 +
                                ((Math.cos(tick * motionFactor * 1.15 + idx * 2.4) + 1) * 0.5) *
                                  90;
                              return (
                                <circle
                                  key={idx}
                                  cx={cx}
                                  cy={cy}
                                  r="3.2"
                                  fill={idx % 2 === 0 ? '#0284C7' : '#0EA5E9'}
                                  fillOpacity="0.82"
                                />
                              );
                            })}
                            {/* Bottom precipitate crystals if exceeding solubility limit */}
                            {Array.from({length: precipCount}).map((_, idx) => {
                              const px = 88 + ((idx * 17) % 140);
                              const py = 176 - Math.floor(idx / 8) * 6;
                              return (
                                <rect
                                  key={`p-${idx}`}
                                  x={px}
                                  y={py}
                                  width="6"
                                  height="6"
                                  rx="1"
                                  fill="#FFFFFF"
                                  stroke="#475569"
                                  strokeWidth="1"
                                />
                              );
                            })}
                            <text x="86" y="54" className="fill-slate-600 text-[10px] font-mono">
                              Chegara ({mixtureTempC}°C): {solubilityLimitG.toFixed(1)} g / 100 ml
                            </text>
                          </g>
                        );
                      })()
                    )}

                    {/* Right-side reference scale / model breakdown */}
                    <g transform="translate(274, 28)">
                      <rect x="0" y="0" width="150" height="156" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
                      <text x="12" y="22" className="fill-slate-900 text-[11px] font-semibold">
                        {isOilMixture ? 'Zichlik ko‘rsatkichi' : 'Erish balansi (100 ml)'}
                      </text>
                      {isOilMixture ? (
                        <>
                          <text x="12" y="50" className="fill-amber-700 text-[10px] font-mono">
                            Moy: 0.91 g/sm³ (yuqori)
                          </text>
                          <rect x="12" y="58" width="91" height="8" rx="2" fill="#FACC15" stroke="#B45309" strokeWidth="0.8" />
                          <text x="12" y="88" className="fill-sky-800 text-[10px] font-mono">
                            Suv: 1.00 g/sm³ (quyi)
                          </text>
                          <rect x="12" y="96" width="100" height="8" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="0.8" />
                          <text x="12" y="130" className="fill-slate-600 text-[10px]">
                            Qutbsiz moy suvda erimaydi
                          </text>
                        </>
                      ) : (
                        <>
                          <text x="12" y="50" className="fill-sky-800 text-[10px] font-mono">
                            Erigan: {dissolvedSaltG.toFixed(1)} g
                          </text>
                          <rect
                            x="12"
                            y="58"
                            width={Math.max(4, Math.min(124, (dissolvedSaltG / 60) * 124))}
                            height="8"
                            rx="2"
                            fill="#0284C7"
                          />
                          <text x="12" y="88" className="fill-slate-700 text-[10px] font-mono">
                            Cho‘kma: {precipitateSaltG.toFixed(1)} g
                          </text>
                          <rect
                            x="12"
                            y="96"
                            width={precipitateSaltG > 0 ? Math.max(4, Math.min(124, (precipitateSaltG / 60) * 124)) : 0}
                            height="8"
                            rx="2"
                            fill="#94A3B8"
                          />
                          <text x="12" y="130" className="fill-slate-600 text-[10px]">
                            Max: {solubilityLimitG.toFixed(1)} g ({mixtureTempC} °C)
                          </text>
                        </>
                      )}
                    </g>
                  </svg>
                </div>
              )}
            </div>

            {/* Active Permitted Reagent Safety & State Readout Strip */}
            {activeReagent ? (
              <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-[3px] border border-slate-300"
                      style={{backgroundColor: activeReagent.colorHex}}
                      aria-hidden="true"
                    />
                    <span className="truncate text-xs font-semibold text-slate-900">
                      Faol modda: {activeReagent.name}
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      ({activeReagent.formula})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 shrink-0">
                    <span>{activeReagent.colorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeReagent.state}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        activeReagent.safetyLevel === 'Xavfsiz'
                          ? 'font-medium text-emerald-700'
                          : activeReagent.safetyLevel === 'Korroziy' ||
                              activeReagent.safetyLevel === 'Yonuvchan'
                            ? 'font-medium text-rose-700'
                            : 'font-medium text-amber-700'
                      }
                    >
                      {activeReagent.safetyLevel === 'Xavfsiz'
                        ? '● Xavfsiz'
                        : `▲ ${activeReagent.safetyLevel}`}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  <span className="font-medium text-slate-800">
                    Xavfsizlik izohi:{' '}
                  </span>
                  {activeReagent.safetyNote}
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-500">
                Faol modda tanlanmagan · 01-bosqichda jihozlarni ulang, so&apos;ng 02-bosqichda ruxsat etilgan moddani tanlang.
              </div>
            )}

            {/* 6. Scientific Explanation Card (Unlocked upon Experiment Completion) */}
            <div
              ref={explanationRef}
              className={`mt-4 rounded-lg border p-4 transition-colors ${
                recordedResult !== null
                  ? 'border-emerald-200 bg-white'
                  : 'border-slate-200 bg-white/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <BookOpen
                    className={`h-4 w-4 ${
                      recordedResult !== null ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  />
                  <h3 className="text-sm font-semibold text-slate-900">
                    Ilmiy izoh va asosiy atamalar
                  </h3>
                </div>
                <span
                  className={`font-mono text-[11px] font-medium ${
                    recordedResult !== null ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {recordedResult !== null
                    ? '✓ Tayyor'
                    : '04-bosqichdan keyin ochiladi'}
                </span>
              </div>

              {recordedResult !== null ? (
                <div className="mt-3 space-y-3.5 text-xs leading-relaxed text-slate-700">
                  <div>
                    <h4 className="font-semibold text-slate-900">
                      1. Nima kuzatildi?
                    </h4>
                    <p className="mt-1 text-slate-700">
                      {scientificExplanation.observed}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <h4 className="font-semibold text-slate-900">
                      2. Nima sababdan yuz berdi?
                    </h4>
                    <p className="mt-1 text-slate-700">
                      {scientificExplanation.mechanism}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <h4 className="font-semibold text-slate-900">
                      3. Asosiy atamalar
                    </h4>
                    <dl className="mt-2 divide-y divide-slate-100">
                      {scientificExplanation.terms.map((item) => (
                        <div
                          key={item.term}
                          className="grid gap-1 py-2 sm:grid-cols-12 sm:gap-3"
                        >
                          <dt className="font-semibold text-slate-900 sm:col-span-4">
                            {item.term}
                          </dt>
                          <dd className="text-slate-600 sm:col-span-8">
                            {item.definition}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              ) : (
                <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                  Tajribani barcha bosqichlar bo&apos;yicha yakunlab, 04-bosqichda o&apos;lchov natijasini qayd etganingizdan so&apos;ng bu yerda nima kuzatilgani, ilmiy sababi va asosiy atamalar izohi chiqadi.
                </p>
              )}
            </div>
          </div>

          {/* Right Zone: Tajriba qoidalari, Equipment, Reagents & Parameters */}
          <div className="flex flex-col gap-5 bg-white p-5 lg:col-span-5 lg:overflow-y-auto">
            {/* 4. Sequential Experiment Rules Engine */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Tajriba qoidalari va bosqichlar
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Har bir bosqich mos amal bajarilgandan keyin ochiladi.
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                  {Math.min(unlockedStepIndex, 4)}/4 bosqich
                </span>
              </div>

              {ruleFeedback && (
                <div
                  role={ruleFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs leading-relaxed ${
                    ruleFeedback.type === 'error'
                      ? 'border-rose-200 bg-rose-50 text-rose-900'
                      : ruleFeedback.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-sky-200 bg-sky-50 text-sky-900'
                  }`}
                >
                  {ruleFeedback.type === 'error' ? (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                  ) : (
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        ruleFeedback.type === 'success'
                          ? 'text-emerald-700'
                          : 'text-sky-700'
                      }`}
                    />
                  )}
                  <span>{ruleFeedback.message}</span>
                </div>
              )}

              <ol className="mt-3 space-y-2">
                {ruleSteps.map((step, index) => {
                  const isDone = index < unlockedStepIndex;
                  const isActive = index === unlockedStepIndex;
                  const isLocked = index > unlockedStepIndex;
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        aria-disabled={isLocked}
                        onClick={() => handleStepCardClick(index)}
                        className={`w-full rounded-lg border p-3 text-left transition-colors ${
                          isDone
                            ? 'border-emerald-200 bg-emerald-50/40 cursor-pointer'
                            : isActive
                              ? 'border-sky-600 bg-sky-50/50 cursor-pointer'
                              : 'border-slate-200 bg-slate-50/70 opacity-75 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            <span className="mr-1.5 font-mono tabular-nums">
                              0{index + 1}.
                            </span>
                            {step.title}
                          </span>
                          <span
                            className={`text-[11px] font-medium shrink-0 ${
                              isDone
                                ? 'text-emerald-700'
                                : isActive
                                  ? 'text-sky-700'
                                  : 'text-slate-500'
                            }`}
                          >
                            {isDone
                              ? '✓ Bajarildi'
                              : isActive
                                ? '● Faol bosqich'
                                : '✖ Qulflangan'}
                          </span>
                        </div>
                        {(isActive || isDone) && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {step.instruction}
                          </p>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* Step 4 Recording Action */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleRecordObservation}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    unlockedStepIndex === 3
                      ? 'bg-sky-700 text-white hover:bg-sky-800'
                      : unlockedStepIndex === 4
                        ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {recordedResult
                    ? 'Natija qayd etildi'
                    : "O'lchov natijasini qayd etish"}
                </button>

                {(recordedResult || isCompleted) && (
                  <span className="font-mono text-[11px] text-emerald-700">
                    {recordedResult ?? '✓ Avval yakunlangan'}
                  </span>
                )}
              </div>
            </div>

            {/* Step 1: Required Virtual Equipment Checklist */}
            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  01. Kerakli virtual jihozlar
                </h3>
                <div className="flex items-center gap-3 shrink-0">
                  {!equipmentReady && (
                    <button
                      type="button"
                      onClick={handleConnectAllEquipment}
                      className="text-xs font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap cursor-pointer"
                    >
                      Barchasini ulash
                    </button>
                  )}
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {preparedCount}/{experiment.equipment.length} tayyor
                  </span>
                </div>
              </div>
              <ul className="mt-2.5 divide-y divide-slate-100">
                {experiment.equipment.map((eq) => {
                  const checked = Boolean(checkedEquipment[eq]);
                  return (
                    <li key={eq}>
                      <button
                        type="button"
                        onClick={() => handleToggleEquipment(eq)}
                        className="flex w-full items-center justify-between gap-3 py-2 text-left text-xs text-slate-700 hover:text-slate-950 cursor-pointer"
                      >
                        <span className={checked ? 'text-slate-900' : 'text-slate-500'}>
                          {eq}
                        </span>
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? 'border-sky-600 bg-sky-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Step 2: Permitted Virtual Reagents & Substances */}
            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    02. Moddalar va reagentlar
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Faqat ushbu tajriba uchun ruxsat etilgan moddalarni tanlash mumkin.
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                  {selectedReagentIds.length}/{allowedReagents.length} tanlangan
                </span>
              </div>

              {reagentGuardNotice && (
                <div
                  role="alert"
                  className="mt-2.5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                >
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{reagentGuardNotice}</span>
                </div>
              )}

              <ul className="mt-3 space-y-2">
                {allowedReagents.map((reagent) => {
                  const isSelected = selectedReagentIds.includes(reagent.id);
                  const isFocused = activeReagent?.id === reagent.id;
                  return (
                    <li
                      key={reagent.id}
                      className={`rounded-lg border p-3 transition-colors ${
                        isFocused
                          ? 'border-sky-600 bg-sky-50/40'
                          : isSelected
                            ? 'border-slate-300 bg-white'
                            : 'border-slate-200 bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectReagent(reagent)}
                          className="flex flex-1 items-start gap-2.5 text-left cursor-pointer"
                        >
                          <span
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[3px] border border-slate-300"
                            style={{backgroundColor: reagent.colorHex}}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900">
                              {reagent.name}{' '}
                              <span className="font-mono font-normal text-slate-500">
                                ({reagent.formula})
                              </span>
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">
                              {reagent.colorName} · {reagent.state} ·{' '}
                              <span
                                className={
                                  reagent.safetyLevel === 'Xavfsiz'
                                    ? 'text-emerald-700'
                                    : reagent.safetyLevel === 'Korroziy' ||
                                        reagent.safetyLevel === 'Yonuvchan'
                                      ? 'text-rose-700'
                                      : 'text-amber-700'
                                }
                              >
                                {reagent.safetyLevel}
                              </span>
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleReagentSelection(reagent)}
                          aria-label={
                            isSelected
                              ? `${reagent.name} tanlovdan olib tashlash`
                              : `${reagent.name} tanlash`
                          }
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border cursor-pointer ${
                            isSelected
                              ? 'border-sky-600 bg-sky-600 text-white'
                              : 'border-slate-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </button>
                      </div>

                      <p className="mt-2 border-t border-slate-100 pt-2 text-[11px] leading-relaxed text-slate-600">
                        {reagent.safetyNote}
                      </p>
                    </li>
                  );
                })}
              </ul>

              {/* Restricted Reagents Verification Toggle */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowRestrictedReagents((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {showRestrictedReagents
                    ? 'Ruxsat etilmagan moddalarni yashirish'
                    : `Boshqa moddalar (${restrictedReagents.length} ta — ruxsat etilmagan)`}
                </button>

                {showRestrictedReagents && (
                  <ul className="mt-2 max-h-44 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 px-3">
                    {restrictedReagents.map((reagent) => (
                      <li key={reagent.id}>
                        <button
                          type="button"
                          aria-disabled="true"
                          onClick={() => handleSelectReagent(reagent)}
                          className="flex w-full items-center justify-between gap-2 py-2 text-left text-xs text-slate-400 hover:text-slate-600 cursor-not-allowed"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-slate-300 opacity-60"
                              style={{backgroundColor: reagent.colorHex}}
                              aria-hidden="true"
                            />
                            <span className="truncate">{reagent.name}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-rose-700">
                            ✖ Ruxsat etilmagan
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Step 3: Parameter Sliders (Sequence-Guarded) */}
            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  03. Tajriba parametrlari
                </h3>
                <span className="font-mono text-xs text-slate-500">
                  {unlockedStepIndex < 2
                    ? 'Qulflangan'
                    : parameterReady
                      ? '✓ Sozlandi'
                      : 'Faol'}
                </span>
              </div>
              <div className="mt-3 space-y-3.5">
                {experiment.simulationKind === 'circuit' && (
                  <>
                    <ParamSlider
                      label="Manba kuchlanishi (U)"
                      value={`${voltage.toFixed(1)} V`}
                      min={1}
                      max={24}
                      step={0.5}
                      current={voltage}
                      onChange={(val) =>
                        handleParameterAction(() => setVoltage(val))
                      }
                    />
                    <ParamSlider
                      label="Reostat qarshiligi (R)"
                      value={`${resistance.toFixed(1)} Ω`}
                      min={2}
                      max={20}
                      step={0.5}
                      current={resistance}
                      onChange={(val) =>
                        handleParameterAction(() => setResistance(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'pendulum' && (
                  <>
                    <ParamSlider
                      label="Ip uzunligi (L)"
                      value={`${pendulumLength.toFixed(2)} m`}
                      min={0.4}
                      max={2.4}
                      step={0.05}
                      current={pendulumLength}
                      onChange={(val) =>
                        handleParameterAction(() => setPendulumLength(val))
                      }
                    />
                    <ParamSlider
                      label="Erkin tushish tezlanishi (g)"
                      value={`${gravity.toFixed(2)} m/s²`}
                      min={1.6}
                      max={24.8}
                      step={0.2}
                      current={gravity}
                      onChange={(val) =>
                        handleParameterAction(() => setGravity(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'prism' && (
                  <>
                    <ParamSlider
                      label="Tushish burchagi (α₁)"
                      value={`${incidenceAngle}°`}
                      min={20}
                      max={75}
                      step={1}
                      current={incidenceAngle}
                      onChange={(val) =>
                        handleParameterAction(() => setIncidenceAngle(val))
                      }
                    />
                    <ParamSlider
                      label="Sindirish ko'rsatkichi (n)"
                      value={refractiveIndex.toFixed(2)}
                      min={1.33}
                      max={1.75}
                      step={0.01}
                      current={refractiveIndex}
                      onChange={(val) =>
                        handleParameterAction(() => setRefractiveIndex(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'titration' && (
                  <>
                    <ParamSlider
                      label="Qo'shilgan NaOH hajmi"
                      value={`${naohVolume.toFixed(1)} ml`}
                      min={0}
                      max={50}
                      step={0.5}
                      current={naohVolume}
                      onChange={(val) =>
                        handleParameterAction(
                          () => setNaohVolume(val),
                          () =>
                            val >= 20
                              ? {ok: true}
                              : {
                                  ok: false,
                                  hint: `Titrlashni davom ettiring: NaOH hajmini kamida 20.0 ml ga yetkazing (hozir: ${val.toFixed(1)} ml).`,
                                }
                        )
                      }
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextVal = Math.min(50, naohVolume + 1);
                        handleParameterAction(
                          () => setNaohVolume(nextVal),
                          () =>
                            nextVal >= 20
                              ? {ok: true}
                              : {
                                  ok: false,
                                  hint: `Titrlashni davom ettiring: NaOH hajmini kamida 20.0 ml ga yetkazing (hozir: ${nextVal.toFixed(1)} ml).`,
                                }
                        );
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      +1.0 ml tomchilatish
                    </button>
                  </>
                )}

                {experiment.simulationKind === 'reactionRate' && (
                  <>
                    <ParamSlider
                      label="Reaksiya harorati (T)"
                      value={`${temperatureC} °C`}
                      min={20}
                      max={80}
                      step={1}
                      current={temperatureC}
                      onChange={(val) =>
                        handleParameterAction(() => setTemperatureC(val))
                      }
                    />
                    <ParamSlider
                      label="Modda konsentratsiyasi"
                      value={`${concentration.toFixed(1)} mol/L`}
                      min={0.2}
                      max={2.0}
                      step={0.1}
                      current={concentration}
                      onChange={(val) =>
                        handleParameterAction(() => setConcentration(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'electrolysis' && (
                  <>
                    <ParamSlider
                      label="Tok kuchi (I)"
                      value={`${elecCurrent.toFixed(1)} A`}
                      min={1}
                      max={10}
                      step={0.5}
                      current={elecCurrent}
                      onChange={(val) =>
                        handleParameterAction(() => setElecCurrent(val))
                      }
                    />
                    <ParamSlider
                      label="Elektroliz vaqti (t)"
                      value={`${elecMinutes} daqiqa`}
                      min={1}
                      max={30}
                      step={1}
                      current={elecMinutes}
                      onChange={(val) =>
                        handleParameterAction(() => setElecMinutes(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'microscopy' && (
                  <>
                    <div>
                      <span className="block text-xs font-medium text-slate-700 mb-1.5">
                        Obyektiv kattalashtirishi
                      </span>
                      <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                        {([40, 100, 400] as const).map((mag) => (
                          <button
                            key={mag}
                            type="button"
                            onClick={() =>
                              handleParameterAction(
                                () => setMagnification(mag),
                                () =>
                                  mag >= 100
                                    ? {ok: true}
                                    : {
                                        ok: false,
                                        hint: "Hujayra tuzilishini aniq ko'rish uchun 100× yoki 400× obyektivni tanlang.",
                                      }
                              )
                            }
                            className={`rounded-md py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
                              magnification === mag
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {mag}×
                          </button>
                        ))}
                      </div>
                    </div>
                    <ParamSlider
                      label="Mikrovint fokus siljishi"
                      value={`${focusOffset}`}
                      min={-15}
                      max={15}
                      step={1}
                      current={focusOffset}
                      onChange={(val) =>
                        handleParameterAction(() => setFocusOffset(val))
                      }
                    />
                    <ParamSlider
                      label="NaCl eritmasi konsentratsiyasi"
                      value={`${saltPercent}%`}
                      min={0}
                      max={10}
                      step={1}
                      current={saltPercent}
                      onChange={(val) =>
                        handleParameterAction(() => setSaltPercent(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'bohrEffect' && (
                  <>
                    <ParamSlider
                      label="Qon pH darajasi"
                      value={bloodPh.toFixed(2)}
                      min={6.8}
                      max={7.6}
                      step={0.02}
                      current={bloodPh}
                      onChange={(val) =>
                        handleParameterAction(() => setBloodPh(val))
                      }
                    />
                    <ParamSlider
                      label="pCO₂ bosimi"
                      value={`${pCo2} mmHg`}
                      min={20}
                      max={70}
                      step={1}
                      current={pCo2}
                      onChange={(val) =>
                        handleParameterAction(() => setPCo2(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'photosynthesis' && (
                  <>
                    <ParamSlider
                      label="Yorug'lik intensivligi"
                      value={`${lightFlux} µmol/m²s`}
                      min={0}
                      max={1000}
                      step={25}
                      current={lightFlux}
                      onChange={(val) =>
                        handleParameterAction(() => setLightFlux(val))
                      }
                    />
                    <ParamSlider
                      label="CO₂ konsentratsiyasi"
                      value={`${co2Level.toFixed(2)}%`}
                      min={0.02}
                      max={0.12}
                      step={0.01}
                      current={co2Level}
                      onChange={(val) =>
                        handleParameterAction(() => setCo2Level(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'keplerOrbit' && (
                  <>
                    <ParamSlider
                      label="Katta yarim o'q (a)"
                      value={`${semiMajorAxis.toFixed(1)} AU`}
                      min={0.5}
                      max={5.2}
                      step={0.1}
                      current={semiMajorAxis}
                      onChange={(val) =>
                        handleParameterAction(() => setSemiMajorAxis(val))
                      }
                    />
                    <ParamSlider
                      label="Ekssentrisitet (e)"
                      value={eccentricity.toFixed(2)}
                      min={0}
                      max={0.75}
                      step={0.05}
                      current={eccentricity}
                      onChange={(val) =>
                        handleParameterAction(() => setEccentricity(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'spectroscopy' && (
                  <>
                    <ParamSlider
                      label="Radial tezlik (v)"
                      value={`${radialVelocity} km/s`}
                      min={-1500}
                      max={1500}
                      step={30}
                      current={radialVelocity}
                      onChange={(val) =>
                        handleParameterAction(() => setRadialVelocity(val))
                      }
                    />
                    <ParamSlider
                      label="Yulduz sirt harorati"
                      value={`${starTemp} K`}
                      min={3000}
                      max={12000}
                      step={200}
                      current={starTemp}
                      onChange={(val) =>
                        handleParameterAction(() => setStarTemp(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'telescope' && (
                  <>
                    <ParamSlider
                      label="Obyektiv fokus masofasi (F)"
                      value={`${objFocal} mm`}
                      min={400}
                      max={1200}
                      step={50}
                      current={objFocal}
                      onChange={(val) =>
                        handleParameterAction(() => setObjFocal(val))
                      }
                    />
                    <ParamSlider
                      label="Okulyar fokus masofasi (f)"
                      value={`${eyeFocal} mm`}
                      min={5}
                      max={25}
                      step={1}
                      current={eyeFocal}
                      onChange={(val) =>
                        handleParameterAction(() => setEyeFocal(val))
                      }
                    />
                  </>
                )}

                {experiment.simulationKind === 'mixture' && (
                  <>
                    <ParamSlider
                      label={
                        isOilMixture
                          ? "Qo'shilgan o‘simlik moyi hajmi"
                          : "Qo'shilgan osh tuzi massasi (m)"
                      }
                      value={
                        isOilMixture
                          ? `${soluteMassG.toFixed(0)} ml`
                          : `${soluteMassG.toFixed(0)} g`
                      }
                      min={5}
                      max={60}
                      step={1}
                      current={soluteMassG}
                      onChange={(val) =>
                        handleParameterAction(() => setSoluteMassG(val))
                      }
                    />
                    <ParamSlider
                      label="Suv harorati (T)"
                      value={`${mixtureTempC} °C`}
                      min={15}
                      max={85}
                      step={1}
                      current={mixtureTempC}
                      onChange={(val) =>
                        handleParameterAction(() => setMixtureTempC(val))
                      }
                    />
                    <ParamSlider
                      label="Aralashtirish tezligi"
                      value={`${stirSpeed} ayl/daq`}
                      min={0}
                      max={100}
                      step={5}
                      current={stirSpeed}
                      onChange={(val) =>
                        handleParameterAction(() => setStirSpeed(val))
                      }
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ParamSliderProps {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  current: number;
  onChange: (val: number) => void;
}

function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  current,
  onChange,
}: ParamSliderProps) {
  return (
    <label className="block">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono font-semibold text-slate-900 tabular-nums">
          {value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-600"
      />
    </label>
  );
}
