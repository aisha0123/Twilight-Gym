import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  initialPlan?: string;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  initialPlan,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(initialPlan || 'Facility Tour');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (initialPlan) {
      setTopic(initialPlan);
    }
  }, [initialPlan]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSent(true);
  };

  const resetAndClose = () => {
    setSent(false);
    setError('');
    setName('');
    setEmail('');
    setMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-white/15 bg-[#121419] p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#F97316]">Ironline Coaching Desk</p>
            <h3
              id="contact-modal-title"
              className="mt-1 font-display text-3xl font-bold text-white"
            >
              Contact &amp; Tour Request
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close contact dialog"
            className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {sent ? (
          <div className="mt-6 py-6 text-center space-y-3">
            <CheckCircle2
              className="w-12 h-12 text-emerald-400 mx-auto"
              aria-hidden="true"
            />
            <p className="font-display text-2xl font-bold text-white">
              Inquiry Received
            </p>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Thanks, {name}. Our West Loop coaching desk will reach out to{' '}
              <span className="font-mono text-zinc-100">{email}</span> regarding{' '}
              <span className="text-[#F97316]">{topic}</span> within one business day.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-4 px-5 py-2.5 rounded-md bg-[#EA580C] hover:bg-[#F97316] text-sm font-semibold text-white transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Avery"
                className="w-full rounded-md border border-white/12 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@example.com"
                className="w-full rounded-md border border-white/12 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-topic"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Inquiry / Membership Tier
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-md border border-white/12 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white focus:border-[#EA580C] focus:outline-none"
              >
                <option value="Facility Tour">Facility Tour</option>
                <option value="Open Floor">Open Floor Membership</option>
                <option value="Performance Club">Performance Club Membership</option>
                <option value="Private Coaching">Private Coaching Membership</option>
                <option value="Corporate & Team Passes">Corporate &amp; Team Passes</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-notes"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Training Goals or Questions (Optional)
              </label>
              <textarea
                id="contact-notes"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us your preferred training time or goals..."
                className="w-full rounded-md border border-white/12 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EA580C] focus:outline-none resize-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-md bg-[#EA580C] hover:bg-[#F97316] text-sm font-semibold text-white transition-colors"
            >
              Send Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
