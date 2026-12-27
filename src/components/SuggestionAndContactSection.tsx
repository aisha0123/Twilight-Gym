import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageSquarePlus, ThumbsUp } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

type SuggestionCategory = 'Equipment' | 'Classes' | 'Facility' | 'Recovery';

interface SuggestionEntry {
  id: string;
  category: SuggestionCategory;
  author: string;
  message: string;
  votes: number;
  voted?: boolean;
  createdAt: string;
}

const INITIAL_SUGGESTIONS: SuggestionEntry[] = [
  {
    id: 'sug-1',
    category: 'Equipment',
    author: 'Marcus T.',
    message: 'Add two extra sets of 1.25 kg fractional steel plates near platforms 4 and 5.',
    votes: 14,
    createdAt: '2 days ago',
  },
  {
    id: 'sug-2',
    category: 'Classes',
    author: 'Elena R.',
    message: 'Open a 06:30 Tuesday Olympic weightlifting technique clinic before work hours.',
    votes: 9,
    createdAt: '4 days ago',
  },
  {
    id: 'sug-3',
    category: 'Recovery',
    author: 'Anonymous Member',
    message: 'Install an additional digital timer visible from the cold plunge and mobility corner.',
    votes: 6,
    createdAt: '1 week ago',
  },
];

const STORAGE_KEY = 'ironline_member_suggestions_v1';

interface SuggestionAndContactSectionProps {
  onOpenContact: () => void;
}

export const SuggestionAndContactSection: React.FC<
  SuggestionAndContactSectionProps
> = ({ onOpenContact }) => {
  const { ref, isVisible } = useScrollReveal<HTMLElement>(0.1);

  const [suggestions, setSuggestions] = useState<SuggestionEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SuggestionEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_SUGGESTIONS;
  });

  const [category, setCategory] = useState<SuggestionCategory>('Equipment');
  const [authorName, setAuthorName] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [suggestionText, setSuggestionText] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(suggestions));
    } catch {
      // Ignore storage write errors
    }
  }, [suggestions]);

  const handleSubmitSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = suggestionText.trim();
    if (trimmed.length < 8) {
      setFormError('Please enter at least 8 characters describing your suggestion.');
      return;
    }
    setFormError('');
    const newEntry: SuggestionEntry = {
      id: `sug-${Date.now()}`,
      category,
      author: anonymous ? 'Anonymous Member' : authorName.trim() || 'Club Visitor',
      message: trimmed,
      votes: 1,
      voted: true,
      createdAt: 'Just now',
    };
    setSuggestions((prev) => [newEntry, ...prev]);
    setSuggestionText('');
    setAuthorName('');
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 3500);
  };

  const toggleVote = (id: string) => {
    setSuggestions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVoted = !item.voted;
        return {
          ...item,
          voted: nextVoted,
          votes: nextVoted ? item.votes + 1 : Math.max(0, item.votes - 1),
        };
      }),
    );
  };

  return (
    <section
      id="suggestions"
      ref={ref}
      className="py-20 sm:py-28 bg-[#0D0F13]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className={`reveal-up ${isVisible ? 'is-visible' : ''} max-w-2xl`}>
          <p className="font-mono text-xs text-[#F97316]">
            Club Desk &amp; Member Voice
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance">
            Direct Contact &amp; Community Suggestion Box.
          </h2>
          <p className="mt-3 text-zinc-400 text-base leading-relaxed">
            Reach our coaching desk for tours or private training, or drop an equipment
            and programming request directly into our floor suggestion board.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Contact Card & Prominent Contact CTA */}
          <div
            className={`lg:col-span-5 reveal-up ${isVisible ? 'is-visible' : ''} rounded-xl border border-white/10 bg-[#12141A] p-6 sm:p-8 flex flex-col justify-between gap-8`}
          >
            <div>
              <h3 className="font-display text-3xl font-bold text-white">
                Visit or Message the Coaching Desk
              </h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Want to test our calibrated racks in person, ask about corporate passes,
                or schedule an initial movement screen? Speak directly with a head coach.
              </p>

              <div className="mt-6 space-y-4 text-sm text-zinc-300 border-t border-white/10 pt-6">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#F97316] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-white">West Loop Flagship</p>
                    <p className="text-zinc-400">842 W Fulton Market, Chicago, IL 60607</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#F97316] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-white">Member Support</p>
                    <p className="text-zinc-400 font-mono text-xs mt-0.5">
                      desk@ironlineathletic.com · +1 (312) 555-0194
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenContact}
              className="w-full py-3.5 px-5 rounded-md bg-[#EA580C] hover:bg-[#F97316] text-sm font-semibold text-white transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              Open Contact Form
            </button>
          </div>

          {/* Right Column: Interactive Suggestion Box + Live Community Feed */}
          <div
            className={`lg:col-span-7 reveal-up ${isVisible ? 'is-visible' : ''} rounded-xl border border-white/10 bg-[#12141A] p-6 sm:p-8`}
            style={{ transitionDelay: '100ms' }}
          >
            <div className="flex items-center gap-2.5">
              <MessageSquarePlus className="w-5 h-5 text-[#F97316]" aria-hidden="true" />
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Member Suggestion Box
              </h3>
            </div>
            <p className="mt-1 text-sm text-zinc-400">
              Vote on open requests or submit your own idea for gear, classes, or recovery.
            </p>

            <form onSubmit={handleSubmitSuggestion} className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Suggestion category"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {(['Equipment', 'Classes', 'Facility', 'Recovery'] as SuggestionCategory[]).map(
                    (cat) => {
                      const active = cat === category;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#EA580C] text-white'
                              : 'bg-[#191C24] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    },
                  )}
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                    className="accent-[#EA580C] rounded"
                  />
                  Post anonymously
                </label>
              </div>

              {!anonymous && (
                <div>
                  <label htmlFor="suggestion-author" className="sr-only">
                    Your name (optional)
                  </label>
                  <input
                    id="suggestion-author"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your name (optional)"
                    maxLength={50}
                    className="w-full rounded-md border border-white/12 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EA580C] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="suggestion-message" className="sr-only">
                  Your suggestion
                </label>
                <textarea
                  id="suggestion-message"
                  rows={3}
                  value={suggestionText}
                  onChange={(e) => {
                    setSuggestionText(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Suggest new plates, class times, mobility gear, or floor layout tweaks..."
                  maxLength={300}
                  className="w-full rounded-md border border-white/12 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EA580C] focus:outline-none resize-none"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-md bg-white text-[#0B0C0E] hover:bg-zinc-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Submit Suggestion
                </button>

                {submittedNotice && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Added to the member board
                  </span>
                )}
              </div>
            </form>

            {/* Recent suggestions list */}
            <div className="mt-7 pt-6 border-t border-white/10 space-y-3">
              <p className="font-mono text-xs text-zinc-400">
                Recent Floor Requests · {suggestions.length} entries
              </p>

              <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                {suggestions.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-white/8 bg-[#0E1015] p-3.5 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 font-mono">
                        <span className="text-[#F97316]">{entry.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.author}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.createdAt}</span>
                      </div>
                      <p className="mt-1.5 text-sm text-zinc-200 leading-snug">
                        {entry.message}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleVote(entry.id)}
                      aria-pressed={Boolean(entry.voted)}
                      aria-label={`Upvote suggestion (${entry.votes} votes)`}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-mono tabular-nums transition-colors shrink-0 ${
                        entry.voted
                          ? 'bg-[#EA580C]/20 border-[#EA580C] text-[#F97316]'
                          : 'bg-[#151820] border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                      {entry.votes}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
