import React, { useEffect, useState } from 'react';
import { ArrowDownRight, Dumbbell } from 'lucide-react';

interface HeroSectionProps {
  onOpenContact: () => void;
}

const FACILITY_BENCHMARKS = [
  { metric: '42,000 sq ft', label: 'Architectural Training Floor' },
  { metric: '120+ Stations', label: 'Calibrated Steel & Turf Lanes' },
  { metric: '14 Specialists', label: 'Strength & Sprint Coaches' },
  { metric: '05:00 – 23:00', label: 'Daily Member Access' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenContact }) => {
  const [scrollY, setScrollY] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const handleScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setScrollY(Math.min(window.scrollY, 700));
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const parallaxOffset = scrollY * 0.22;

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/10 bg-[#0B0C0E]"
    >
      {/* Full-bleed parallax hero photography with CSS fallback */}
      <div className="relative min-h-[560px] sm:min-h-[640px] lg:min-h-[700px] flex items-end">
        <div
          className="absolute inset-0 overflow-hidden bg-gradient-to-br from-[#161920] via-[#0B0C0E] to-[#1A120E]"
          style={{ transform: `translate3d(0, ${parallaxOffset}px, 0)` }}
        >
          {!imgFailed ? (
            <img
              src="/src/assets/images/hero_gym_architecture_1798369038127.jpg"
              alt="Ironline Athletic concrete training hall with Olympic racks and turf sprint lane"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover animate-slow-drift opacity-80"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center opacity-25">
              <Dumbbell className="w-32 h-32 text-zinc-500" aria-hidden="true" />
            </div>
          )}
          {/* Measured contrast scrim >= 4.5:1 */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/65 to-[#0B0C0E]/35"
            aria-hidden="true"
          />
        </div>

        {/* Hero Copy Overlay — immediately visible with zero-latency access */}
        <div className="relative z-10 w-full mx-auto max-w-[1200px] px-4 sm:px-6 pt-24 pb-12 sm:pb-16">
          <p className="text-xs sm:text-sm font-mono tracking-wide text-[#F97316]">
            Architectural Performance Club · Chicago West Loop
          </p>

          <h1 className="mt-3 font-display text-4xl sm:text-6xl lg:text-[4.5rem] font-bold tracking-tight leading-[0.98] text-white max-w-3xl text-balance">
            Built for Heavy Iron, Speed Mechanics, and Measurable Strength.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
            Train on competition-calibrated Olympic platforms, inspect our equipment
            in real-time 3D, and progress through structured strength and conditioning
            tracks.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#studio-3d"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#EA580C] hover:bg-[#F97316] text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              Inspect 3D Gym Models
              <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onOpenContact}
              className="inline-flex items-center px-5 py-3 rounded-md border border-white/20 bg-[#13151A]/85 hover:bg-[#1C1F26] text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              Book a Facility Tour
            </button>
          </div>
        </div>
      </div>

      {/* Full-width 4-column facility benchmark strip below hero */}
      <div className="relative z-10 bg-[#0F1115] border-t border-white/10">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {FACILITY_BENCHMARKS.map((item) => (
            <div key={item.label} className="flex flex-col">
              <span className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {item.metric}
              </span>
              <span className="mt-1 text-xs sm:text-sm text-zinc-400">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
