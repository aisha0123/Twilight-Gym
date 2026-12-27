import React, { useState } from 'react';
import { ChevronRight, Dumbbell, X } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

type ExerciseCategory = 'all' | 'strength' | 'conditioning' | 'mobility' | 'ballistics';

interface ExerciseItem {
  id: string;
  title: string;
  category: Exclude<ExerciseCategory, 'all'>;
  categoryLabel: string;
  duration: string;
  intensity: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  featuredSpan?: boolean;
  protocol: {
    setsReps: string;
    rest: string;
    muscles: string;
    equipment: string;
    coachingCue: string;
  };
}

const CATEGORIES: Array<{ id: ExerciseCategory; label: string }> = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'strength', label: 'Strength & Iron' },
  { id: 'conditioning', label: 'Metabolic Turf' },
  { id: 'mobility', label: 'Mobility & Rings' },
  { id: 'ballistics', label: 'Kettlebell Ballistics' },
];

const EXERCISES: ExerciseItem[] = [
  {
    id: 'barbell-deadlift',
    title: 'Barbell Strength & Posterior Chain',
    category: 'strength',
    categoryLabel: 'Strength & Iron',
    duration: '60 min',
    intensity: 'RPE 8.5',
    summary:
      'Heavy compound barbell progressions built around competition squat, bench press, and deadlift mechanics on oak-and-rubber lifting platforms.',
    image: '/src/assets/images/exercise_strength_iron_1798369037512.jpg',
    imageAlt: 'Athlete chalking hands beside loaded Olympic barbell on lifting platform',
    featuredSpan: true,
    protocol: {
      setsReps: '5 sets x 3–5 reps @ 82% 1RM',
      rest: '180 sec full recovery',
      muscles: 'Glutes, Hamstrings, Spinal Erectors, Lats',
      equipment: '28mm Alloy Barbell · Calibrated Bumper Plates',
      coachingCue: 'Pull slack out of the bar before initiating floor drive.',
    },
  },
  {
    id: 'prowler-turf',
    title: 'Heavy Sled Drive & Sprint Turf',
    category: 'conditioning',
    categoryLabel: 'Metabolic Turf',
    duration: '45 min',
    intensity: 'Zone 4–5',
    summary:
      'High-torque prowler pushes, resisted acceleration starts, and anaerobic repeat sprints across our 35-meter shock-absorbent turf lane.',
    image: '/src/assets/images/exercise_conditioning_turf_1798369037879.jpg',
    imageAlt: 'Athlete pushing heavy weighted sled on indoor dark sprint turf',
    protocol: {
      setsReps: '8 rounds x 25m sprint drive',
      rest: '75 sec walk-back recovery',
      muscles: 'Quads, Calves, Glutes, Anterior Core',
      equipment: 'Weighted Steel Prowler · Sprint Turf Lane',
      coachingCue: 'Keep torso at 45 degrees and drive knees past the hip line.',
    },
  },
  {
    id: 'gymnastic-rings',
    title: 'Suspended Ring Strength & Mobility',
    category: 'mobility',
    categoryLabel: 'Mobility & Rings',
    duration: '50 min',
    intensity: 'Controlled Tempo',
    summary:
      'L-sit holds, strict ring dips, scapular control, and end-range thoracic mobility on kiln-dried birch and maple rings.',
    image: '/src/assets/images/exercise_mobility_recovery_1798369038556.jpg',
    imageAlt: 'Athlete performing L-sit hold on wooden gymnastic rings in sunlit concrete studio',
    protocol: {
      setsReps: '4 sets x 20–30 sec isometric hold',
      rest: '90 sec between sets',
      muscles: 'Rotator Cuff, Pectorals, Serratus, Hip Flexors',
      equipment: '32mm Maple Rings · Numbered Nylon Straps',
      coachingCue: 'Depress shoulders away from ears and turn rings out at lockout.',
    },
  },
  {
    id: 'kettlebell-snatch',
    title: 'Kettlebell Ballistic Snatch & Swing',
    category: 'ballistics',
    categoryLabel: 'Kettlebell Ballistics',
    duration: '40 min',
    intensity: '16–32 KG',
    summary:
      'Crisp hip-hinge snap transitions, single-arm overhead lockouts, and high-density grip endurance intervals.',
    protocol: {
      setsReps: '10 min EMOM · 12 reps per minute',
      rest: 'Remainder of each minute',
      muscles: 'Posterior Chain, Forearms, Deltoids, Core',
      equipment: '24 KG Competition Cast Steel Kettlebell',
      coachingCue: 'Wait until forearms connect with hips before snapping upright.',
    },
  },
  {
    id: 'hex-dumbbell-hypertrophy',
    title: 'Unilateral Dumbbell Hypertrophy',
    category: 'strength',
    categoryLabel: 'Strength & Iron',
    duration: '55 min',
    intensity: '3-1-1 Tempo',
    summary:
      'Single-arm presses, Bulgarian split squats, and chest-supported rows designed to eliminate left-to-right strength imbalances.',
    protocol: {
      setsReps: '4 sets x 8–10 reps per side',
      rest: '90 sec between bilateral rounds',
      muscles: 'Pectorals, Upper Back, Quadriceps, Stabilizers',
      equipment: 'Hexagonal Urethane Dumbbells (5–60 KG)',
      coachingCue: 'Control the 3-second eccentric lowering without torso twist.',
    },
  },
];

export const ExerciseDisciplinesSection: React.FC = () => {
  const [filter, setFilter] = useState<ExerciseCategory>('all');
  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const { ref, isVisible } = useScrollReveal<HTMLElement>(0.1);

  const visibleExercises =
    filter === 'all'
      ? EXERCISES
      : EXERCISES.filter((ex) => ex.category === filter);

  return (
    <section
      id="exercises"
      ref={ref}
      className="py-20 sm:py-28 border-b border-white/10 bg-[#0D0F13]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Header + Interactive Category Filter Bar */}
        <div
          className={`reveal-up ${isVisible ? 'is-visible' : ''} flex flex-col lg:flex-row lg:items-end justify-between gap-6`}
        >
          <div className="max-w-xl">
            <p className="font-mono text-xs text-[#F97316]">
              Training Disciplines · Exercise Catalog
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance">
              Five Core Modalities Under One Concrete Roof.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter exercise disciplines"
            className="flex flex-wrap items-center gap-1.5 bg-[#15181F] p-1.5 rounded-lg border border-white/10"
          >
            {CATEGORIES.map((cat) => {
              const active = cat.id === filter;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#EA580C] text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleExercises.map((item, idx) => {
            const isLarge = filter === 'all' && item.featuredSpan;
            const imgErrored = failedImages[item.id];
            return (
              <article
                key={item.id}
                style={{ transitionDelay: `${idx * 70}ms` }}
                className={`reveal-up ${isVisible ? 'is-visible' : ''} group relative rounded-xl overflow-hidden border border-white/10 bg-[#13151B] hover:border-white/25 transition-all duration-300 flex flex-col ${
                  isLarge ? 'lg:col-span-2' : ''
                }`}
              >
                {item.image ? (
                  <div className="relative h-60 sm:h-64 overflow-hidden bg-[#181B22]">
                    {!imgErrored ? (
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#191C24] to-[#0E1014]">
                        <Dumbbell className="w-12 h-12 text-zinc-600" aria-hidden="true" />
                      </div>
                    )}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#13151B] via-black/30 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                ) : (
                  /* Custom inline SVG geometric diagram visual for non-photo cards */
                  <div className="relative h-44 overflow-hidden bg-gradient-to-br from-[#171A22] to-[#111318] border-b border-white/8 flex items-center justify-between px-6">
                    <div>
                      <p className="font-mono text-xs text-zinc-500">Protocol Vector</p>
                      <p className="mt-1 font-display text-2xl font-semibold text-zinc-200 tabular-nums">
                        {item.protocol.setsReps}
                      </p>
                    </div>
                    <svg
                      viewBox="0 0 120 80"
                      className="w-28 h-20 text-[#EA580C]/70 group-hover:text-[#F97316] transition-colors"
                      aria-hidden="true"
                    >
                      <circle
                        cx="60"
                        cy="40"
                        r="28"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                      <path
                        d="M 24 62 Q 60 12 96 62"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      />
                      <circle cx="60" cy="24" r="4" fill="currentColor" />
                    </svg>
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Clean unboxed metadata with typographic separators */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 font-mono">
                      <span className="text-[#F97316]">{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.intensity}</span>
                    </div>

                    <h3 className="mt-2.5 font-display text-2xl sm:text-3xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/8 flex items-center justify-between">
                    <span className="font-mono text-xs text-zinc-400 tabular-nums">
                      {item.protocol.equipment.split('·')[0].trim()}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedExercise(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#F97316] transition-colors whitespace-nowrap shrink-0"
                    >
                      View Protocol
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Exercise Protocol Detail Modal */}
      {selectedExercise && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="protocol-modal-title"
          onClick={() => setSelectedExercise(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-white/15 bg-[#121419] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#F97316]">
                  {selectedExercise.categoryLabel} · {selectedExercise.duration}
                </p>
                <h3
                  id="protocol-modal-title"
                  className="mt-1 font-display text-3xl font-bold text-white"
                >
                  {selectedExercise.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExercise(null)}
                aria-label="Close protocol details"
                className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
              {selectedExercise.summary}
            </p>

            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/10 pt-5 text-sm">
              <div>
                <dt className="text-xs text-zinc-500">Prescription</dt>
                <dd className="mt-1 font-mono text-zinc-100 tabular-nums">
                  {selectedExercise.protocol.setsReps}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Recovery Window</dt>
                <dd className="mt-1 font-mono text-zinc-100 tabular-nums">
                  {selectedExercise.protocol.rest}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-zinc-500">Primary Recruitment</dt>
                <dd className="mt-1 text-zinc-200">{selectedExercise.protocol.muscles}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-zinc-500">Apparatus</dt>
                <dd className="mt-1 text-zinc-200">{selectedExercise.protocol.equipment}</dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[#181B22] border border-white/8 p-3.5">
                <dt className="font-mono text-[11px] text-[#F97316]">Coaching Cue</dt>
                <dd className="mt-1 text-zinc-200 text-sm">
                  {selectedExercise.protocol.coachingCue}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </section>
  );
};
