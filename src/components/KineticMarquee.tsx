import React, { useEffect, useState } from 'react';

const TRACK_ONE = [
  'Olympic Barbell Lab',
  'Calibrated Bumper Plates',
  'Sprint Turf Conditioning',
  'Triple Extension Mechanics',
  'Kettlebell Ballistics',
  'Gymnastic Ring Control',
];

const TRACK_TWO = [
  '190,000 PSI Alloy Shafts',
  'Progressive Overload Cycles',
  'Lactate Threshold Sleds',
  'Mobility & Joint Integrity',
  'Private Strength Coaching',
  'Open Floor Performance',
];

export const KineticMarquee: React.FC = () => {
  const [scrollShift, setScrollShift] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setScrollShift((window.scrollY * 0.08) % 240);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="marquee-wrapper overflow-hidden border-y border-white/10 bg-[#101216] py-5 select-none"
    >
      {/* Track 1: forward moving text + subtle scroll shift */}
      <div
        className="flex w-max items-center"
        style={{ transform: `translate3d(-${scrollShift}px, 0, 0)` }}
      >
        <div className="animate-marquee flex items-center gap-8 pr-8">
          {[...TRACK_ONE, ...TRACK_ONE].map((phrase, idx) => (
            <span
              key={`t1-${idx}`}
              className="inline-flex items-center gap-8 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-200 whitespace-nowrap"
            >
              <span>{phrase}</span>
              <span className="text-[#EA580C] font-mono text-lg">/</span>
            </span>
          ))}
        </div>
      </div>

      {/* Track 2: reverse moving text */}
      <div
        className="mt-2 flex w-max items-center"
        style={{ transform: `translate3d(${scrollShift * 0.6}px, 0, 0)` }}
      >
        <div className="animate-marquee-reverse flex items-center gap-8 pr-8">
          {[...TRACK_TWO, ...TRACK_TWO].map((phrase, idx) => (
            <span
              key={`t2-${idx}`}
              className="inline-flex items-center gap-8 font-mono text-xs sm:text-sm tracking-wide text-zinc-500 whitespace-nowrap"
            >
              <span>{phrase}</span>
              <span className="text-zinc-700">·</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
