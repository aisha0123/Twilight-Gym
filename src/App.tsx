import { useState } from 'react';
import { AthleteSection } from './components/AthleteSection';
import { ContactModal } from './components/ContactModal';
import { ExerciseDisciplinesSection } from './components/ExerciseDisciplinesSection';
import { GymEquipmentStage } from './components/GymEquipmentStage';
import { HeroSection } from './components/HeroSection';
import { KineticMarquee } from './components/KineticMarquee';
import { MembershipSection } from './components/MembershipSection';
import { Navbar } from './components/Navbar';
import { SuggestionAndContactSection } from './components/SuggestionAndContactSection';
import { useScrollReveal } from './hooks/useScrollReveal';

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string>('Facility Tour');
  const studioReveal = useScrollReveal<HTMLElement>(0.1);

  const openContactWithTopic = (topic = 'Facility Tour') => {
    setSelectedPlan(topic);
    setContactOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F4F4F5] flex flex-col">
      <Navbar onOpenContact={() => openContactWithTopic('Facility Tour')} />

      <main className="flex-1">
        <HeroSection onOpenContact={() => openContactWithTopic('Facility Tour')} />

        <KineticMarquee />

        {/* Interactive 3D Gym Equipment Studio Section */}
        <section
          id="studio-3d"
          ref={studioReveal.ref}
          className="py-20 sm:py-28 border-b border-white/10 bg-[#0D0F13]"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div
              className={`reveal-up ${studioReveal.isVisible ? 'is-visible' : ''} flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10`}
            >
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[#F97316]">
                  Interactive 3D Hardware Lab · Real-Time WebGL
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance">
                  Inspect Every Gram of Calibrated Steel in 3D.
                </h2>
              </div>
              <p className="text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
                Orbit around our competition apparatus, explode assemblies to inspect
                bearing sleeves and core plugs, or switch surface finishes live.
              </p>
            </div>

            <div
              className={`reveal-scale ${studioReveal.isVisible ? 'is-visible' : ''}`}
              style={{ transitionDelay: '100ms' }}
            >
              <GymEquipmentStage />
            </div>
          </div>
        </section>

        <AthleteSection />

        <ExerciseDisciplinesSection />

        <MembershipSection onSelectPlan={(plan) => openContactWithTopic(plan)} />

        <SuggestionAndContactSection
          onOpenContact={() => openContactWithTopic('Facility Tour')}
        />
      </main>

      {/* Quiet Architectural Footer */}
      <footer className="border-t border-white/10 bg-[#090A0C] py-10">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-xl font-bold text-white">
              Ironline Athletic
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              842 W Fulton Market, Chicago · Daily 05:00 – 23:00
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-xs text-zinc-400"
          >
            <a href="#studio-3d" className="hover:text-white transition-colors">
              3D Studio
            </a>
            <a href="#athlete" className="hover:text-white transition-colors">
              Athlete
            </a>
            <a href="#exercises" className="hover:text-white transition-colors">
              Exercises
            </a>
            <a href="#memberships" className="hover:text-white transition-colors">
              Memberships
            </a>
            <button
              type="button"
              onClick={() => openContactWithTopic('Facility Tour')}
              className="hover:text-white transition-colors"
            >
              Contact
            </button>
          </nav>
        </div>
      </footer>

      <ContactModal
        isOpen={contactOpen}
        initialPlan={selectedPlan}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}
