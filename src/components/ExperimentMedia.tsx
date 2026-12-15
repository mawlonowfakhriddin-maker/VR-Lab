import {useState} from 'react';
import type {Experiment} from '../data/experiments';
import {ExperimentSchematic} from './ExperimentSchematic';

interface ExperimentMediaProps {
  experiment: Experiment;
  className?: string;
}

export function ExperimentMedia({experiment, className = ''}: ExperimentMediaProps) {
  const [imageError, setImageError] = useState(false);

  if (!experiment.imageUrl || imageError) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <ExperimentSchematic kind={experiment.simulationKind} title={experiment.title} />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-slate-100 border-b border-slate-200 ${className}`}>
      <img
        src={experiment.imageUrl}
        alt={`${experiment.title} — virtual laboratoriya jihozlari`}
        referrerPolicy="no-referrer"
        onError={() => setImageError(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}
