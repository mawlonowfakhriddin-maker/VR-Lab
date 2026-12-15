import {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  Bookmark,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ALL_EQUIPMENT,
  DIFFICULTIES,
  DISCIPLINES,
  EXPERIMENTS,
  HERO_LAB_IMAGE,
  getAllowedReagents,
  type Difficulty,
  type Discipline,
  type Experiment,
} from './data/experiments';
import {
  REAGENT_STATES,
  VIRTUAL_REAGENTS,
  type ReagentState,
} from './data/reagents';
import {ExperimentCard} from './components/ExperimentCard';
import {ExperimentWorkbench} from './components/ExperimentWorkbench';

type DurationFilter = 'all' | 'short' | 'medium' | 'long';
type SortOption = 'code' | 'durationAsc' | 'durationDesc' | 'difficulty';

const STORAGE_KEY = 'ilmlab_saved_experiments';
const COMPLETED_STORAGE_KEY = 'ilmlab_completed_experiments';

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  "Boshlang'ich": 1,
  "O'rta": 2,
  Murakkab: 3,
};

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'all'>('all');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [selectedEquipment, setSelectedEquipment] = useState<string>('all');
  const [selectedReagentId, setSelectedReagentId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('code');
  const [onlySaved, setOnlySaved] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COMPLETED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [activeExperiment, setActiveExperiment] = useState<Experiment | null>(null);
  const [heroImageError, setHeroImageError] = useState(false);
  const [showAllEquipment, setShowAllEquipment] = useState(false);
  const [reagentStateFilter, setReagentStateFilter] = useState<ReagentState | 'all'>('all');
  const [reagentSearch, setReagentSearch] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [completedIds]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const markExperimentCompleted = (id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDiscipline('all');
    setSelectedDifficulty('all');
    setDurationFilter('all');
    setSelectedEquipment('all');
    setSelectedReagentId('all');
    setSortBy('code');
    setOnlySaved(false);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedDiscipline !== 'all' ||
    selectedDifficulty !== 'all' ||
    durationFilter !== 'all' ||
    selectedEquipment !== 'all' ||
    selectedReagentId !== 'all' ||
    onlySaved;

  const disciplineCounts = useMemo(() => {
    const counts: Record<Discipline, number> = {
      Fizika: 0,
      Kimyo: 0,
      Biologiya: 0,
      Astronomiya: 0,
    };
    EXPERIMENTS.forEach((exp) => {
      counts[exp.discipline] += 1;
    });
    return counts;
  }, []);

  const filteredExperiments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = EXPERIMENTS.filter((exp) => {
      if (selectedDiscipline !== 'all' && exp.discipline !== selectedDiscipline) {
        return false;
      }
      if (selectedDifficulty !== 'all' && exp.difficulty !== selectedDifficulty) {
        return false;
      }
      if (durationFilter === 'short' && exp.durationMinutes > 20) {
        return false;
      }
      if (
        durationFilter === 'medium' &&
        (exp.durationMinutes <= 20 || exp.durationMinutes > 30)
      ) {
        return false;
      }
      if (durationFilter === 'long' && exp.durationMinutes <= 30) {
        return false;
      }
      if (
        selectedEquipment !== 'all' &&
        !exp.equipment.includes(selectedEquipment)
      ) {
        return false;
      }
      if (
        selectedReagentId !== 'all' &&
        !exp.allowedReagentIds.includes(selectedReagentId)
      ) {
        return false;
      }
      if (onlySaved && !savedIds.includes(exp.id)) {
        return false;
      }
      if (query) {
        const reagentNames = getAllowedReagents(exp).flatMap((r) => [
          r.name,
          r.formula,
        ]);
        const haystack = [
          exp.title,
          exp.discipline,
          exp.subtopic,
          exp.difficulty,
          exp.summary,
          ...exp.equipment,
          ...reagentNames,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'durationAsc') {
        return a.durationMinutes - b.durationMinutes;
      }
      if (sortBy === 'durationDesc') {
        return b.durationMinutes - a.durationMinutes;
      }
      if (sortBy === 'difficulty') {
        return DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
      }
      return a.code.localeCompare(b.code);
    });
  }, [
    searchQuery,
    selectedDiscipline,
    selectedDifficulty,
    durationFilter,
    selectedEquipment,
    selectedReagentId,
    onlySaved,
    savedIds,
    sortBy,
  ]);

  const equipmentUsage = useMemo(() => {
    return ALL_EQUIPMENT.map((item) => {
      const matched = EXPERIMENTS.filter((exp) => exp.equipment.includes(item));
      const disciplines = Array.from(new Set(matched.map((m) => m.discipline)));
      return {
        name: item,
        count: matched.length,
        disciplines,
      };
    });
  }, []);

  const handleFilterByDiscipline = (discipline: Discipline) => {
    setSelectedDiscipline(discipline);
    setOnlySaved(false);
    document.getElementById('katalog')?.scrollIntoView({behavior: 'smooth'});
  };

  const handleFilterByEquipment = (eqName: string) => {
    setSelectedEquipment(eqName);
    setSelectedDiscipline('all');
    setOnlySaved(false);
    document.getElementById('katalog')?.scrollIntoView({behavior: 'smooth'});
  };

  const handleFilterByReagent = (reagentId: string) => {
    setSelectedReagentId(reagentId);
    setSelectedDiscipline('all');
    setOnlySaved(false);
    document.getElementById('katalog')?.scrollIntoView({behavior: 'smooth'});
  };

  const filteredReagents = useMemo(() => {
    const q = reagentSearch.trim().toLowerCase();
    return VIRTUAL_REAGENTS.filter((r) => {
      if (reagentStateFilter !== 'all' && r.state !== reagentStateFilter) {
        return false;
      }
      if (q) {
        const hay = `${r.name} ${r.formula} ${r.colorName} ${r.state} ${r.safetyNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reagentStateFilter, reagentSearch]);

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            IlmLab
          </a>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav
            aria-label="Asosiy navigatsiya"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#katalog"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Katalog
            </a>
            <a
              href="#fan-bolimlari"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Fan bo&apos;limlari
            </a>
            <a
              href="#jihozlar"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Jihozlar
            </a>
            <a
              href="#reagentlar"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Moddalar
            </a>
            <button
              type="button"
              onClick={() => {
                setOnlySaved((prev) => !prev);
                document.getElementById('katalog')?.scrollIntoView({behavior: 'smooth'});
              }}
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Saqlanganlar ({savedIds.length})
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveExperiment(filteredExperiments[0] ?? EXPERIMENTS[0])
              }
              className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tajriba boshlash
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section: 2-column split with items-stretch + 4-column summary strip below */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-medium text-slate-500">
                  Virtual laboratoriya · 4 ta fan yo&apos;nalishi
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15] [text-wrap:balance]">
                  Virtual laboratoriya tajribalari katalogi
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                  Fizika, kimyo, biologiya va astronomiya fanlari bo&apos;yicha tajribalarni
                  qiyinlik darajasi, davomiyligi hamda kerakli virtual jihozlar tarkibi
                  asosida qidiring, saralang va interaktiv stendda sinab ko&apos;ring.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#katalog"
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    Katalogni ko&apos;rish
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#jihozlar"
                    className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    Jihozlar ro&apos;yxati
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[240px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  {!heroImageError ? (
                    <img
                      src={HERO_LAB_IMAGE}
                      alt="Virtual laboratoriya stolidagi optik prizma, tarozi, kolbalar va raqamli multimetr"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImageError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[260px] flex-col items-center justify-center p-8 text-center">
                      <p className="font-mono text-sm font-semibold text-slate-700">
                        IlmLab Laboratoriya Stendi
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        12 ta interaktiv virtual tajriba
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4-column summary strip below hero split */}
            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-slate-200 pt-7 sm:grid-cols-4">
              <div>
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {EXPERIMENTS.length}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Katalogdagi tajribalar
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {DISCIPLINES.length}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Asosiy fan bo&apos;limlari
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {ALL_EQUIPMENT.length}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Virtual jihoz turlari
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  15–40 daq
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Tajriba davomiyligi
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Catalog Section */}
        <section id="katalog" className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Tajribalar katalogi
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Har bir tajribada fan bo&apos;limi, qiyinlik darajasi, davomiyligi va kerakli virtual jihozlar ko&apos;rsatilgan.
              </p>
            </div>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              Ko&apos;rsatilmoqda: {filteredExperiments.length} / {EXPERIMENTS.length}
            </p>
          </div>

          {/* Search & Filter Control Panel */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Instant Search Bar */}
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tajriba nomi, fan bo'limi yoki jihoz nomi bo'yicha qidirish..."
                  aria-label="Tajribalarni qidirish"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-sky-600 focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Qidiruvni tozalash"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Discipline Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Fan bo'limi bo'yicha filtrlash"
                className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedDiscipline === 'all'}
                  onClick={() => setSelectedDiscipline('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedDiscipline === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Barchasi <span className="font-mono tabular-nums ml-1 text-slate-400">{EXPERIMENTS.length}</span>
                </button>
                {DISCIPLINES.map((disc) => (
                  <button
                    key={disc}
                    type="button"
                    role="tab"
                    aria-selected={selectedDiscipline === disc}
                    onClick={() => setSelectedDiscipline(disc)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedDiscipline === disc
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {disc}{' '}
                    <span className="font-mono tabular-nums ml-1 text-slate-400">
                      {disciplineCounts[disc]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Secondary Filter Row */}
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filtrlar:</span>
              </div>

              {/* Difficulty Select */}
              <select
                aria-label="Qiyinlik darajasi"
                value={selectedDifficulty}
                onChange={(e) =>
                  setSelectedDifficulty(e.target.value as Difficulty | 'all')
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-600 focus:outline-none cursor-pointer"
              >
                <option value="all">Barcha qiyinliklar</option>
                {DIFFICULTIES.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>

              {/* Duration Select */}
              <select
                aria-label="Davomiyligi"
                value={durationFilter}
                onChange={(e) =>
                  setDurationFilter(e.target.value as DurationFilter)
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-600 focus:outline-none cursor-pointer"
              >
                <option value="all">Har qanday davomiylik</option>
                <option value="short">20 daqiqagacha</option>
                <option value="medium">21–30 daqiqa</option>
                <option value="long">30 daqiqadan ko&apos;p</option>
              </select>

              {/* Equipment Filter Select */}
              <select
                aria-label="Virtual jihoz bo'yicha filtrlash"
                value={selectedEquipment}
                onChange={(e) => setSelectedEquipment(e.target.value)}
                className="max-w-[220px] truncate rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-600 focus:outline-none cursor-pointer"
              >
                <option value="all">Barcha virtual jihozlar</option>
                {ALL_EQUIPMENT.map((eq) => (
                  <option key={eq} value={eq}>
                    {eq}
                  </option>
                ))}
              </select>

              {/* Allowed Reagent Filter Select */}
              <select
                aria-label="Ruxsat etilgan modda bo'yicha filtrlash"
                value={selectedReagentId}
                onChange={(e) => setSelectedReagentId(e.target.value)}
                className="max-w-[220px] truncate rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-600 focus:outline-none cursor-pointer"
              >
                <option value="all">Barcha moddalar</option>
                {VIRTUAL_REAGENTS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.formula})
                  </option>
                ))}
              </select>

              {/* Sort Select */}
              <select
                aria-label="Saralash tartibi"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-600 focus:outline-none cursor-pointer"
              >
                <option value="code">Tartib: Katalog bo&apos;yicha</option>
                <option value="durationAsc">Davomiylik: Qisqadan uzunga</option>
                <option value="durationDesc">Davomiylik: Uzundan qisqaga</option>
                <option value="difficulty">Qiyinlik darajasi bo&apos;yicha</option>
              </select>

              {/* Saved Filter Button */}
              <button
                type="button"
                onClick={() => setOnlySaved((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlySaved
                    ? 'border-sky-600 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${onlySaved ? 'fill-sky-600 text-sky-600' : ''}`}
                />
                Saqlanganlar ({savedIds.length})
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Filtrlarni tozalash
                </button>
              )}
            </div>
          </div>

          {/* Catalog Grid or Empty State */}
          {filteredExperiments.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredExperiments.map((experiment) => (
                <ExperimentCard
                  key={experiment.id}
                  experiment={experiment}
                  isSaved={savedIds.includes(experiment.id)}
                  isCompleted={completedIds.includes(experiment.id)}
                  onToggleSave={toggleSave}
                  onOpen={setActiveExperiment}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-900">
                Tanlangan mezonlar bo&apos;yicha tajriba topilmadi
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                Qidiruv so&apos;zini o&apos;zgartiring yoki faol filtrlarni bekor qilib ko&apos;ring.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Barcha filtrlarni tozalash
              </button>
            </div>
          )}
        </section>

        {/* Disciplines Overview Section */}
        <section
          id="fan-bolimlari"
          className="border-t border-slate-200 bg-white"
        >
          <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Fan bo&apos;limlari bo&apos;yicha yo&apos;nalishlar
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Kerakli fan bo&apos;limini tanlab katalogdagi barcha tegishli tajribalarga o&apos;ting.
            </p>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {DISCIPLINES.map((disc, idx) => {
                const items = EXPERIMENTS.filter((e) => e.discipline === disc);
                const minDur = Math.min(...items.map((i) => i.durationMinutes));
                const maxDur = Math.max(...items.map((i) => i.durationMinutes));
                return (
                  <div
                    key={disc}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
                  >
                    <div>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        0{idx + 1}. Bo&apos;lim
                      </p>
                      <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                        {disc}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 tabular-nums">
                        {items.length} ta tajriba · {minDur}–{maxDur} daqiqa
                      </p>
                      <ul className="mt-3 space-y-1.5 border-t border-slate-200 pt-3">
                        {items.map((item) => (
                          <li key={item.id} className="truncate text-xs text-slate-700">
                            {item.subtopic}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleFilterByDiscipline(disc)}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
                    >
                      Bo&apos;limni ko&apos;rish
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Virtual Equipment Directory Section */}
        <section
          id="jihozlar"
          className="border-t border-slate-200 bg-[#F8FAFC]"
        >
          <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  Virtual jihozlar bazasi
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Tajribalarda foydalaniladigan asbob-uskunalar ro&apos;yxati. Istalgan jihozni bosib, unga bog&apos;liq tajribalarni filtrlang.
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                Jami {ALL_EQUIPMENT.length} turdagi jihoz
              </span>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                      <th className="px-5 py-3">Virtual jihoz nomi</th>
                      <th className="px-5 py-3">Fan bo&apos;limi</th>
                      <th className="px-5 py-3">Tajribalar</th>
                      <th className="px-5 py-3 text-right">Harakat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(showAllEquipment ? equipmentUsage : equipmentUsage.slice(0, 12)).map((eq) => (
                      <tr key={eq.name} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 text-xs font-medium text-slate-900">
                          {eq.name}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-600">
                          {eq.disciplines.join(' · ')}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums">
                          {eq.count} ta
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleFilterByEquipment(eq.name)}
                            className="text-xs font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap cursor-pointer"
                          >
                            Tajribalarni ko&apos;rish
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {equipmentUsage.length > 12 && (
                <div className="border-t border-slate-200 bg-slate-50/60 px-5 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllEquipment((prev) => !prev)}
                    className="text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
                  >
                    {showAllEquipment
                      ? 'Qisqartirish'
                      : `Barcha ${equipmentUsage.length} ta jihozni ko'rsatish`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
        {/* Virtual Substances & Reagents Directory Section */}
        <section
          id="reagentlar"
          className="border-t border-slate-200 bg-white"
        >
          <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  Moddalar va reagentlar reyestri
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Har bir virtual moddaning nomi, rangi, agregat holati va xavfsizlik izohi. Tajriba ichida faqat ruxsat etilgan moddalar tanlanadi.
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                Ko&apos;rsatilmoqda: {filteredReagents.length} / {VIRTUAL_REAGENTS.length}
              </span>
            </div>

            {/* Search & State Filter Bar for Reagents */}
            <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={reagentSearch}
                  onChange={(e) => setReagentSearch(e.target.value)}
                  placeholder="Modda nomi, formulasi yoki rangi bo'yicha qidirish..."
                  aria-label="Moddalarni qidirish"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none"
                />
                {reagentSearch && (
                  <button
                    type="button"
                    onClick={() => setReagentSearch('')}
                    aria-label="Modda qidiruvini tozalash"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div
                role="tablist"
                aria-label="Modda holati bo'yicha filtrlash"
                className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={reagentStateFilter === 'all'}
                  onClick={() => setReagentStateFilter('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    reagentStateFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Barchasi
                </button>
                {REAGENT_STATES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    role="tab"
                    aria-selected={reagentStateFilter === st}
                    onClick={() => setReagentStateFilter(st)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      reagentStateFilter === st
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Reagents Table */}
            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                      <th className="px-5 py-3">Modda nomi</th>
                      <th className="px-5 py-3">Rangi</th>
                      <th className="px-5 py-3">Holati</th>
                      <th className="px-5 py-3">Xavfsizlik izohi</th>
                      <th className="px-5 py-3 text-right">Ruxsat etilgan tajribalar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredReagents.map((reagent) => {
                      const allowedExps = EXPERIMENTS.filter((e) =>
                        e.allowedReagentIds.includes(reagent.id)
                      );
                      return (
                        <tr key={reagent.id} className="align-top hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 text-xs font-semibold text-slate-900 whitespace-nowrap">
                            {reagent.name}
                            <span className="ml-1.5 font-mono font-normal text-slate-500">
                              ({reagent.formula})
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="h-3 w-3 shrink-0 rounded-[3px] border border-slate-300"
                                style={{backgroundColor: reagent.colorHex}}
                                aria-hidden="true"
                              />
                              <span>{reagent.colorName}</span>
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                            {reagent.state}
                          </td>
                          <td className="px-5 py-3.5 text-xs leading-relaxed text-slate-600 max-w-md">
                            <span
                              className={`mr-1.5 font-semibold ${
                                reagent.safetyLevel === 'Xavfsiz'
                                  ? 'text-emerald-700'
                                  : reagent.safetyLevel === 'Korroziy' ||
                                      reagent.safetyLevel === 'Yonuvchan'
                                    ? 'text-rose-700'
                                    : 'text-amber-700'
                              }`}
                            >
                              {reagent.safetyLevel === 'Xavfsiz'
                                ? '● Xavfsiz:'
                                : `▲ ${reagent.safetyLevel}:`}
                            </span>
                            {reagent.safetyNote}
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleFilterByReagent(reagent.id)}
                              className="font-mono text-xs font-semibold text-sky-700 hover:text-sky-900 tabular-nums cursor-pointer"
                            >
                              {allowedExps.length} ta tajriba →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {filteredReagents.length === 0 && (
                <div className="px-5 py-10 text-center text-xs text-slate-500">
                  Tanlangan holat yoki qidiruv bo&apos;yicha modda topilmadi.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8">
          <p>IlmLab · Virtual laboratoriya tajribalari katalogi</p>
          <div className="flex items-center gap-6">
            <a href="#katalog" className="hover:text-slate-900 transition-colors">
              Katalog
            </a>
            <a href="#fan-bolimlari" className="hover:text-slate-900 transition-colors">
              Fan bo&apos;limlari
            </a>
            <a href="#jihozlar" className="hover:text-slate-900 transition-colors">
              Virtual jihozlar
            </a>
            <a href="#reagentlar" className="hover:text-slate-900 transition-colors">
              Moddalar va reagentlar
            </a>
          </div>
        </div>
      </footer>

      {/* Interactive Virtual Lab Workbench Modal */}
      {activeExperiment && (
        <ExperimentWorkbench
          experiment={activeExperiment}
          isSaved={savedIds.includes(activeExperiment.id)}
          isCompleted={completedIds.includes(activeExperiment.id)}
          onToggleSave={toggleSave}
          onCompleteExperiment={markExperimentCompleted}
          onClose={() => setActiveExperiment(null)}
        />
      )}
    </div>
  );
}
