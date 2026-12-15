import type {SimulationKind} from '../data/experiments';

interface ExperimentSchematicProps {
  kind: SimulationKind;
  title: string;
}

export function ExperimentSchematic({kind, title}: ExperimentSchematicProps) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-slate-50 flex items-center justify-center border-b border-slate-200"
      aria-label={`${title} texnik sxemasi`}
    >
      {/* Subtle coordinate grid backdrop */}
      <svg
        className="absolute inset-0 h-full w-full text-slate-200/80"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${kind}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${kind})`} />
      </svg>

      {/* Domain-specific scientific diagram */}
      <svg
        viewBox="0 0 320 200"
        className="relative z-10 h-full w-full p-5 text-slate-700"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {kind === 'pendulum' && (
          <g>
            <line x1="80" y1="26" x2="240" y2="26" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="160" y1="26" x2="160" y2="165" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.5" />
            <path d="M 110 132 A 118 118 0 0 0 212 132" stroke="#0284C7" strokeDasharray="3 3" strokeWidth="1.5" />
            <line x1="160" y1="26" x2="210" y2="136" stroke="#334155" strokeWidth="2" />
            <circle cx="210" cy="136" r="14" fill="#0284C7" fillOpacity="0.14" stroke="#0284C7" strokeWidth="2" />
            <circle cx="210" cy="136" r="4" fill="#0284C7" />
            <path d="M 160 66 A 40 40 0 0 0 176 62" stroke="#0F172A" strokeWidth="1.5" />
            <text x="169" y="59" className="fill-slate-600 text-[11px] font-mono">θ</text>
            <text x="188" y="84" className="fill-slate-700 text-[11px] font-mono">L</text>
            <text x="228" y="140" className="fill-sky-700 text-[11px] font-mono">m·g</text>
          </g>
        )}

        {kind === 'prism' && (
          <g>
            <polygon
              points="160,34 102,154 218,154"
              fill="#E0F2FE"
              fillOpacity="0.45"
              stroke="#0F172A"
              strokeWidth="2"
            />
            <line x1="34" y1="114" x2="128" y2="96" stroke="#0F172A" strokeWidth="2.2" />
            <line x1="128" y1="96" x2="188" y2="98" stroke="#0284C7" strokeWidth="1.8" />
            <line x1="188" y1="98" x2="284" y2="112" stroke="#DC2626" strokeWidth="1.8" />
            <line x1="188" y1="98" x2="284" y2="128" stroke="#D97706" strokeWidth="1.8" />
            <line x1="188" y1="98" x2="284" y2="144" stroke="#059669" strokeWidth="1.8" />
            <line x1="188" y1="98" x2="284" y2="160" stroke="#0284C7" strokeWidth="1.8" />
            <text x="36" y="103" className="fill-slate-600 text-[10px] font-mono">λ₀</text>
            <text x="242" y="102" className="fill-slate-700 text-[10px] font-mono">700–400 nm</text>
          </g>
        )}

        {kind === 'reactionRate' && (
          <g>
            <line x1="46" y1="162" x2="280" y2="162" stroke="#64748B" strokeWidth="1.5" />
            <line x1="46" y1="30" x2="46" y2="162" stroke="#64748B" strokeWidth="1.5" />
            <path d="M 46 158 C 96 150, 145 120, 268 42" stroke="#0284C7" strokeWidth="2.2" />
            <path d="M 46 158 C 110 154, 175 138, 268 92" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.8" />
            <circle cx="182" cy="96" r="4" fill="#0284C7" />
            <circle cx="182" cy="130" r="3.5" fill="#64748B" />
            <text x="215" y="42" className="fill-sky-700 text-[10px] font-mono">T₂ = 65 °C</text>
            <text x="215" y="84" className="fill-slate-600 text-[10px] font-mono">T₁ = 25 °C</text>
            <text x="54" y="38" className="fill-slate-500 text-[10px] font-mono">v (mol/L·s)</text>
          </g>
        )}

        {kind === 'electrolysis' && (
          <g>
            <rect x="78" y="46" width="164" height="114" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            <path d="M 80 100 Q 160 95 240 100 L 240 158 L 80 158 Z" fill="#E0F2FE" fillOpacity="0.6" />
            <rect x="114" y="64" width="12" height="78" fill="#334155" />
            <rect x="194" y="64" width="12" height="78" fill="#334155" />
            <path d="M 120 64 L 120 32 L 152 32" stroke="#0F172A" strokeWidth="1.8" />
            <path d="M 200 64 L 200 32 L 168 32" stroke="#0F172A" strokeWidth="1.8" />
            <circle cx="120" cy="84" r="2.5" fill="#0284C7" />
            <circle cx="126" cy="74" r="2" fill="#0284C7" />
            <circle cx="200" cy="80" r="2.5" fill="#0284C7" />
            <text x="108" y="176" className="fill-slate-700 text-[10px] font-mono">Katod (H₂)</text>
            <text x="184" y="176" className="fill-slate-700 text-[10px] font-mono">Anod (O₂)</text>
          </g>
        )}

        {kind === 'bohrEffect' && (
          <g>
            <line x1="48" y1="162" x2="278" y2="162" stroke="#64748B" strokeWidth="1.5" />
            <line x1="48" y1="30" x2="48" y2="162" stroke="#64748B" strokeWidth="1.5" />
            <path d="M 48 162 C 88 158, 108 62, 168 48 C 210 38, 246 36, 276 35" stroke="#0284C7" strokeWidth="2.2" />
            <path d="M 48 162 C 110 160, 140 88, 200 60 C 232 45, 256 41, 276 39" stroke="#DC2626" strokeDasharray="4 3" strokeWidth="1.8" />
            <text x="115" y="42" className="fill-sky-700 text-[10px] font-mono">pH 7.4</text>
            <text x="198" y="82" className="fill-red-600 text-[10px] font-mono">pH 7.1</text>
            <text x="56" y="38" className="fill-slate-500 text-[10px] font-mono">SO₂ (%)</text>
            <text x="218" y="176" className="fill-slate-500 text-[10px] font-mono">pO₂ (mmHg)</text>
          </g>
        )}

        {kind === 'photosynthesis' && (
          <g>
            <ellipse cx="144" cy="106" rx="74" ry="44" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
            <rect x="106" y="86" width="24" height="40" rx="4" fill="#10B981" fillOpacity="0.3" stroke="#059669" strokeWidth="1.5" />
            <rect x="140" y="80" width="24" height="52" rx="4" fill="#10B981" fillOpacity="0.3" stroke="#059669" strokeWidth="1.5" />
            <path d="M 40 50 L 92 78" stroke="#D97706" strokeWidth="2" />
            <circle cx="242" cy="70" r="5" fill="#0284C7" fillOpacity="0.25" stroke="#0284C7" strokeWidth="1.5" />
            <circle cx="256" cy="54" r="3.5" fill="#0284C7" fillOpacity="0.25" stroke="#0284C7" strokeWidth="1.5" />
            <text x="34" y="42" className="fill-amber-700 text-[10px] font-mono">hν</text>
            <text x="234" y="92" className="fill-sky-700 text-[10px] font-mono">O₂↑</text>
            <text x="112" y="168" className="fill-slate-600 text-[10px] font-mono">6CO₂ + 6H₂O → O₂</text>
          </g>
        )}

        {kind === 'spectroscopy' && (
          <g>
            <rect x="44" y="54" width="232" height="54" fill="#0F172A" rx="3" />
            <rect x="44" y="54" width="38" height="54" fill="#6366F1" fillOpacity="0.65" />
            <rect x="82" y="54" width="46" height="54" fill="#0EA5E9" fillOpacity="0.65" />
            <rect x="128" y="54" width="48" height="54" fill="#10B981" fillOpacity="0.65" />
            <rect x="176" y="54" width="48" height="54" fill="#F59E0B" fillOpacity="0.65" />
            <rect x="224" y="54" width="52" height="54" fill="#EF4444" fillOpacity="0.7" />
            <line x1="94" y1="54" x2="94" y2="108" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="152" y1="54" x2="152" y2="108" stroke="#0F172A" strokeWidth="2" />
            <line x1="238" y1="54" x2="238" y2="108" stroke="#0F172A" strokeWidth="3" />
            <line x1="252" y1="54" x2="252" y2="108" stroke="#FFFFFF" strokeDasharray="3 2" strokeWidth="1.5" />
            <text x="226" y="130" className="fill-slate-700 text-[10px] font-mono">H-α 656.3 nm</text>
            <text x="44" y="130" className="fill-slate-500 text-[10px] font-mono">400 nm</text>
          </g>
        )}

        {kind === 'telescope' && (
          <g>
            <line x1="34" y1="100" x2="286" y2="100" stroke="#CBD5E1" strokeDasharray="4 3" strokeWidth="1.5" />
            <ellipse cx="96" cy="100" rx="8" ry="44" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <ellipse cx="236" cy="100" rx="5" ry="22" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2" />
            <line x1="36" y1="68" x2="96" y2="68" stroke="#0284C7" strokeWidth="1.6" />
            <line x1="36" y1="132" x2="96" y2="132" stroke="#0284C7" strokeWidth="1.6" />
            <line x1="96" y1="68" x2="236" y2="112" stroke="#0284C7" strokeWidth="1.6" />
            <line x1="96" y1="132" x2="236" y2="88" stroke="#0284C7" strokeWidth="1.6" />
            <line x1="236" y1="88" x2="282" y2="80" stroke="#0F172A" strokeWidth="1.6" />
            <line x1="236" y1="112" x2="282" y2="120" stroke="#0F172A" strokeWidth="1.6" />
            <text x="82" y="160" className="fill-slate-700 text-[10px] font-mono">F_obyektiv</text>
            <text x="218" y="142" className="fill-slate-700 text-[10px] font-mono">f_okulyar</text>
          </g>
        )}

        {kind === 'mixture' && (
          <g>
            {/* Left Beaker: Salt dissolving in water */}
            <rect x="46" y="42" width="90" height="114" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            <rect x="48" y="74" width="86" height="80" fill="#E0F2FE" />
            <circle cx="72" cy="100" r="3" fill="#0284C7" />
            <circle cx="96" cy="114" r="3" fill="#0284C7" />
            <circle cx="114" cy="94" r="3" fill="#0284C7" />
            <rect x="74" y="142" width="8" height="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
            <rect x="86" y="144" width="7" height="7" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
            <text x="58" y="174" className="fill-slate-700 text-[10px] font-mono">Suv + NaCl</text>

            {/* Right Beaker: Oil & Water two layers */}
            <rect x="184" y="42" width="90" height="114" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            <rect x="186" y="64" width="86" height="36" fill="#FEF08A" />
            <rect x="186" y="100" width="86" height="54" fill="#BAE6FD" />
            <line x1="186" y1="100" x2="272" y2="100" stroke="#0F172A" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="196" y="86" className="fill-amber-900 text-[9px] font-mono">Moy 0.91</text>
            <text x="196" y="132" className="fill-sky-900 text-[9px] font-mono">Suv 1.00</text>
            <text x="196" y="174" className="fill-slate-700 text-[10px] font-mono">Suv + Moy</text>
          </g>
        )}

        {(kind === 'circuit' ||
          kind === 'titration' ||
          kind === 'microscopy' ||
          kind === 'keplerOrbit') && (
          <g>
            <circle cx="160" cy="100" r="46" stroke="#0284C7" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="160" cy="100" r="14" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <text x="115" y="170" className="fill-slate-600 text-[11px] font-mono">
              Virtual laboratoriya sxemasi
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
