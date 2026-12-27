import React, { useState } from 'react';
import { Activity, ArrowRight } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface BiomechanicalPhase {
  id: 'drive' | 'extension' | 'control';
  index: string;
  title: string;
  summary: string;
  kneeAngle: string;
  peakForce: string;
  cadence: string;
  focusAreas: string;
  vectorPath: string;
  highlightNode: { cx: number; cy: number };
}

const PHASES: BiomechanicalPhase[] = [
  {
    id: 'drive',
    index: '01',
    title: 'Horizontal Drive Phase',
    summary:
      'Low shin angles project horizontal ground reaction force across the turf, recruiting posterior chain power before upright posture.',
    kneeAngle: '108 deg',
    peakForce: '2,420 N',
    cadence: '4.1 strides/s',
    focusAreas: 'Gluteus Maximus · Soleus · Hip Flexors',
    vectorPath: 'M 332 378 L 215 210 L 175 118',
    highlightNode: { cx: 215, cy: 210 },
  },
  {
    id: 'extension',
    index: '02',
    title: 'Triple Extension Peak',
    summary:
      'Simultaneous ankle, knee, and hip extension transfers vertical barbell and sled momentum with zero lumbar energy leak.',
    kneeAngle: '174 deg',
    peakForce: '3,180 N',
    cadence: '1.85 m/s bar',
    focusAreas: 'Quadriceps · Erector Spinae · Gastrocnemius',
    vectorPath: 'M 332 378 L 270 295 L 215 210',
    highlightNode: { cx: 270, cy: 295 },
  },
  {
    id: 'control',
    index: '03',
    title: 'Eccentric Absorption & Reset',
    summary:
      'Controlled deceleration through stiff ankle springs and braced core stability prepares the athlete for repeated high-output sets.',
    kneeAngle: '126 deg',
    peakForce: '1,940 N',
    cadence: '92% symmetry',
    focusAreas: 'Hamstrings · Transverse Abdominis · Tibialis',
    vectorPath: 'M 215 210 L 112 225 L 146 312',
    highlightNode: { cx: 112, cy: 225 },
  },
];

export const AthleteSection: React.FC = () => {
  const [activePhaseId, setActivePhaseId] = useState<BiomechanicalPhase['id']>('drive');
  const [imgFailed, setImgFailed] = useState(false);
  const { ref, isVisible } = useScrollReveal<HTMLElement>(0.12);

  const activePhase = PHASES.find((p) => p.id === activePhaseId) ?? PHASES[0];

  return (
    <section
      id="athlete"
      ref={ref}
      className="py-20 sm:py-28 border-b border-white/10 bg-[#0B0C0E]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div
          className={`reveal-up ${isVisible ? 'is-visible' : ''} max-w-2xl`}
        >
          <p className="font-mono text-xs text-[#F97316]">
            Athlete Biomechanics · Motion Breakdown
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance">
            Every Rep Engineered Around Human Force Vectors.
          </h2>
          <p className="mt-4 text-zinc-400 text-base leading-relaxed">
            Select a kinetic phase below to inspect how joint angles, ground reaction
            force, and muscular recruitment align across sprint and strength sessions.
          </p>
        </div>

        {/* 2-Column Editorial Split with items-stretch */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left: Athlete Illustration with interactive kinetic SVG overlay */}
          <div
            className={`lg:col-span-5 reveal-scale ${isVisible ? 'is-visible' : ''}`}
          >
            <div className="group relative h-full min-h-[420px] rounded-xl overflow-hidden border border-white/10 bg-[#13151A]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/athlete_biomechanics_illustration_1798369448320.jpg"
                  alt="Editorial illustration of a two-legged sprinter in mid-stride kinetic motion"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#161920] to-[#0B0C0E]">
                  <Activity className="w-16 h-16 text-[#EA580C]" aria-hidden="true" />
                  <p className="mt-3 font-display text-xl text-white">
                    Kinetic Athlete Study
                  </p>
                </div>
              )}

              {/* Subtle Interactive Force Vector SVG Overlay */}
              <svg
                viewBox="0 0 400 480"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="forceGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#EA580C" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#F97316" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
                <path
                  d={activePhase.vectorPath}
                  fill="none"
                  stroke="url(#forceGrad)"
                  strokeWidth="3.5"
                  strokeDasharray="8 6"
                  className="transition-all duration-500"
                />
                <circle
                  cx={activePhase.highlightNode.cx}
                  cy={activePhase.highlightNode.cy}
                  r="18"
                  fill="rgba(234, 88, 12, 0.22)"
                  stroke="#F97316"
                  strokeWidth="2"
                  className="transition-all duration-500"
                />
                <circle
                  cx={activePhase.highlightNode.cx}
                  cy={activePhase.highlightNode.cy}
                  r="5"
                  fill="#FFFFFF"
                  className="transition-all duration-500"
                />
              </svg>

              {/* Measured bottom caption scrim */}
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
                <p className="font-mono text-xs text-[#F97316]">
                  Phase {activePhase.index} · {activePhase.title}
                </p>
                <p className="mt-1 text-sm text-zinc-200">{activePhase.focusAreas}</p>
              </div>
            </div>
          </div>

          {/* Right: Interactive Phase Selector & Readout */}
          <div
            className={`lg:col-span-7 flex flex-col justify-between gap-6 reveal-up ${
              isVisible ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: '120ms' }}
          >
            <div className="flex flex-col divide-y divide-white/10 border-y border-white/10">
              {PHASES.map((phase) => {
                const isSelected = phase.id === activePhase.id;
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => setActivePhaseId(phase.id)}
                    aria-pressed={isSelected}
                    className={`w-full text-left py-6 px-4 sm:px-6 transition-colors flex items-start justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#15181E]'
                        : 'bg-transparent hover:bg-[#111318]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isSelected ? 'text-[#F97316]' : 'text-zinc-500'
                          }`}
                        >
                          {phase.index}.
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                          {phase.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
                        {phase.summary}
                      </p>
                    </div>
                    <ArrowRight
                      className={`w-5 h-5 mt-1 shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? 'text-[#F97316] translate-x-1'
                          : 'text-zinc-600'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Active phase telemetry readout (tabular numerals, clean hairline container) */}
            <div className="grid grid-cols-3 gap-4 p-5 rounded-xl border border-white/10 bg-[#121419]">
              <div>
                <p className="text-xs text-zinc-400">Joint Angle</p>
                <p className="mt-1 font-mono text-lg sm:text-xl font-medium text-white tabular-nums">
                  {activePhase.kneeAngle}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Peak Output</p>
                <p className="mt-1 font-mono text-lg sm:text-xl font-medium text-[#F97316] tabular-nums">
                  {activePhase.peakForce}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Velocity / Rate</p>
                <p className="mt-1 font-mono text-lg sm:text-xl font-medium text-white tabular-nums">
                  {activePhase.cadence}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
