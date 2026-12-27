import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

export interface MembershipPlan {
  id: string;
  name: string;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  tagline: string;
  highlighted?: boolean;
  features: string[];
}

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'open-floor',
    name: 'Open Floor',
    monthlyPrice: 115,
    annualMonthlyPrice: 98,
    tagline: 'Unrestricted access to all Olympic racks, calibrated iron, and sprint turf.',
    features: [
      '05:00 – 23:00 daily keycard floor access',
      'Full Olympic lifting platforms and bumper plates',
      '35-meter prowler sled and sprint turf lane',
      'Locker rooms, towel service, and dry sauna',
    ],
  },
  {
    id: 'performance-club',
    name: 'Performance Club',
    monthlyPrice: 185,
    annualMonthlyPrice: 158,
    tagline: 'Structured coached classes paired with open floor training and quarterly force testing.',
    highlighted: true,
    features: [
      'Everything in Open Floor membership',
      'Unlimited coach-led Strength, Turf, and Ring sessions',
      'Quarterly force-plate and bar-velocity assessment',
      'Custom 12-week progressive overload cycle programming',
    ],
  },
  {
    id: 'private-coaching',
    name: 'Private Coaching',
    monthlyPrice: 360,
    annualMonthlyPrice: 306,
    tagline: 'Dedicated 1-on-1 strength specialist, biomechanical video review, and recovery suite.',
    features: [
      'Everything in Performance Club membership',
      '4 private 1-on-1 coaching sessions per month',
      'Biomechanical sprint and lift form breakdown',
      'Priority cold plunge and contrast therapy booking',
    ],
  },
];

interface MembershipSectionProps {
  onSelectPlan: (planName: string) => void;
}

export const MembershipSection: React.FC<MembershipSectionProps> = ({
  onSelectPlan,
}) => {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const { ref, isVisible } = useScrollReveal<HTMLElement>(0.12);

  return (
    <section
      id="memberships"
      ref={ref}
      className="py-20 sm:py-28 border-b border-white/10 bg-[#0B0C0E]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div
          className={`reveal-up ${isVisible ? 'is-visible' : ''} flex flex-col md:flex-row md:items-end justify-between gap-6`}
        >
          <div className="max-w-xl">
            <p className="font-mono text-xs text-[#F97316]">
              Membership Plans · Transparent Tiers
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance">
              Straightforward Access Built Around Your Training Cadence.
            </h2>
          </div>

          {/* Billing cycle toggle placed cleanly inside section header */}
          <div
            role="group"
            aria-label="Billing frequency"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#14161C] border border-white/10 self-start md:self-auto"
          >
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              aria-pressed={billing === 'monthly'}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                billing === 'monthly'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              aria-pressed={billing === 'annual'}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                billing === 'annual'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Annual · Save 15%
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {MEMBERSHIP_PLANS.map((plan, idx) => {
            const price =
              billing === 'annual' ? plan.annualMonthlyPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.id}
                style={{ transitionDelay: `${idx * 90}ms` }}
                className={`reveal-up ${isVisible ? 'is-visible' : ''} rounded-xl p-6 sm:p-8 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 ${
                  plan.highlighted
                    ? 'bg-[#151820] border border-[#EA580C]/60'
                    : 'bg-[#111318] border border-white/10 hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {plan.name}
                    </h3>
                    {plan.highlighted && (
                      <span className="font-mono text-xs text-[#F97316]">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {plan.tagline}
                  </p>

                  <div className="mt-6 pb-6 border-b border-white/10 flex items-baseline gap-2">
                    <span className="font-display text-4xl sm:text-5xl font-bold text-white tabular-nums">
                      ${price}
                    </span>
                    <span className="font-mono text-xs text-zinc-400">
                      / month {billing === 'annual' ? '· billed yearly' : ''}
                    </span>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm text-zinc-300">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.name)}
                  className={`mt-8 w-full py-3 px-4 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    plan.highlighted
                      ? 'bg-[#EA580C] hover:bg-[#F97316] text-white'
                      : 'bg-[#1C1F26] hover:bg-[#262A34] text-white border border-white/10'
                  }`}
                >
                  Select {plan.name}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
