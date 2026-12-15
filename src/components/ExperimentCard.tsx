import {ArrowUpRight, Bookmark} from 'lucide-react';
import {getAllowedReagents, type Experiment} from '../data/experiments';
import {ExperimentMedia} from './ExperimentMedia';

interface ExperimentCardProps {
  experiment: Experiment;
  isSaved: boolean;
  isCompleted?: boolean;
  onToggleSave: (id: string) => void;
  onOpen: (experiment: Experiment) => void;
}

export function ExperimentCard({
  experiment,
  isSaved,
  isCompleted = false,
  onToggleSave,
  onOpen,
}: ExperimentCardProps) {
  const allowedReagents = getAllowedReagents(experiment);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors duration-150 hover:border-slate-300">
      <button
        type="button"
        onClick={() => onOpen(experiment)}
        className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        <ExperimentMedia experiment={experiment} className="aspect-[4/3] w-full" />
      </button>

      <div className="flex flex-1 flex-col p-5">
        {/* Metadata Row — Zero-Pill unboxed text with typographic separators */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span className="font-mono font-medium text-slate-700 tabular-nums">
              {experiment.code}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-700">
              {experiment.discipline}
            </span>
            <span aria-hidden="true">·</span>
            <span>{experiment.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {experiment.durationMinutes} daqiqa
            </span>
            <span aria-hidden="true">·</span>
            {isCompleted ? (
              <span className="font-medium text-emerald-700">
                ✓ Yakunlangan
              </span>
            ) : (
              <span className="font-mono tabular-nums">4 bosqich</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(experiment.id)}
            aria-label={
              isSaved
                ? `${experiment.title} saqlanganlardan olib tashlash`
                : `${experiment.title} saqlash`
            }
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <Bookmark
              className={`h-4 w-4 ${isSaved ? 'fill-sky-600 text-sky-600' : ''}`}
            />
          </button>
        </div>

        {/* Title */}
        <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900">
          <button
            type="button"
            onClick={() => onOpen(experiment)}
            className="text-left hover:text-sky-700 transition-colors cursor-pointer"
          >
            {experiment.title}
          </button>
        </h3>

        {/* Summary */}
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {experiment.summary}
        </p>

        {/* Required Virtual Equipment — Unboxed hairline-separated section */}
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="text-xs font-medium text-slate-500">
            Kerakli virtual jihozlar ({experiment.equipment.length})
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {experiment.equipment.join(' · ')}
          </p>
        </div>

        {/* Permitted Substances & Reagents — Unboxed hairline-separated section */}
        <div className="mb-4 mt-3 border-t border-slate-100 pt-3">
          <p className="text-xs font-medium text-slate-500">
            Ruxsat etilgan moddalar ({allowedReagents.length})
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700">
            {allowedReagents.map((reagent) => (
              <span key={reagent.id} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-slate-300"
                  style={{backgroundColor: reagent.colorHex}}
                  aria-hidden="true"
                />
                <span>{reagent.name}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Action Footer */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
          <span className="truncate font-mono text-xs text-slate-500">
            {experiment.formula}
          </span>
          <button
            type="button"
            onClick={() => onOpen(experiment)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 transition-colors hover:text-sky-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tajribani ochish
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
