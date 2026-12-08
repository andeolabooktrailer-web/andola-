import {Check, Copy, Mail, MessageCircle, Send} from 'lucide-react';
import {type FormEvent, useEffect, useState} from 'react';
import {STUDIO_CONTACT, STUDIO_SERVICES} from '../data/studioData';

interface QuoteAndContactSectionProps {
  preselectedVideoType?: string;
}

const DURATION_OPTIONS = [
  'Under 60 seconds (Short-form / Reel / Spot)',
  '1 – 3 minutes (Promo / Explainer)',
  '5 – 12 minutes (YouTube / Brand Story)',
  '15 – 30+ minutes (Documentary / Deep Dive)',
  'Ongoing / Monthly Retainer',
];

const SCRIPT_OPTIONS = [
  'Full scriptwriting required from scratch',
  'Script polish & structure improvement',
  'Voiceover / narration script only',
  'Script or talking points already provided',
  'Not sure yet — let us discuss',
];

const BUDGET_OPTIONS = [
  'Under $500',
  '$500 – $1,500',
  '$1,500 – $4,000',
  '$4,000+',
  'Custom / Flexible — open to proposal',
];

export function QuoteAndContactSection({preselectedVideoType}: QuoteAndContactSectionProps) {
  // Quote Builder State
  const [quoteForm, setQuoteForm] = useState({
    clientName: '',
    email: '',
    videoType: STUDIO_SERVICES[0].quoteVideoType,
    duration: DURATION_OPTIONS[1],
    scriptRequirement: SCRIPT_OPTIONS[3],
    budgetRange: BUDGET_OPTIONS[1],
    deadline: '',
    requirements: '',
  });
  const [quoteStatus, setQuoteStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [quoteMessage, setQuoteMessage] = useState('');

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    projectInterest: 'Video Production Inquiry',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [contactNotice, setContactNotice] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (preselectedVideoType) {
      setQuoteForm((prev) => ({...prev, videoType: preselectedVideoType}));
    }
  }, [preselectedVideoType]);

  const handleQuoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setQuoteStatus('submitting');
    setQuoteMessage('');

    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(quoteForm),
      });
      const data = (await res.json()) as {error?: string; message?: string; id?: string};
      if (!res.ok) {
        setQuoteStatus('error');
        setQuoteMessage(data.error || 'Could not submit quote request.');
        return;
      }
      setQuoteStatus('success');
      setQuoteMessage(
        `Your custom quote brief (${data.id ?? 'confirmed'}) has been received. We will follow up with a tailored proposal.`,
      );
    } catch {
      setQuoteStatus('error');
      setQuoteMessage('Network error while sending quote request. Please try again.');
    }
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactStatus('submitting');
    setContactNotice('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(contactForm),
      });
      const data = (await res.json()) as {error?: string; message?: string};
      if (!res.ok) {
        setContactStatus('error');
        setContactNotice(data.error || 'Please check your form details and try again.');
        return;
      }
      setContactStatus('success');
      setContactNotice(data.message || 'Thank you — your message has been delivered.');
      setContactForm({
        name: '',
        email: '',
        projectInterest: 'Video Production Inquiry',
        message: '',
      });
    } catch {
      setContactStatus('error');
      setContactNotice('Network error while sending message. Please try again.');
    }
  };

  const whatsappBriefText = encodeURIComponent(
    `Hi ANDEOLA Studio, I'd like to discuss a ${quoteForm.videoType} project (${quoteForm.duration}). Script needs: ${quoteForm.scriptRequirement}. Budget range: ${quoteForm.budgetRange}.`,
  );
  const whatsappUrl = `https://wa.me/${STUDIO_CONTACT.whatsappNumber}?text=${whatsappBriefText}`;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(STUDIO_CONTACT.email).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    });
  };

  return (
    <>
      {/* REQUEST A QUOTE SECTION (No fixed prices) */}
      <section id="quote" className="border-b border-zinc-800/80 bg-[#09090B] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <p className="text-xs font-medium tracking-widest text-violet-400">
                Custom Scope &amp; Quotation
              </p>
              <h2
                style={{textWrap: 'balance'}}
                className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
              >
                Request a Tailored Production Quote
              </h2>
              <p className="text-base leading-relaxed text-zinc-400">
                Every video project has different pacing, footage complexity, script needs, and
                turnaround windows. Instead of rigid flat-rate packages, tell us what you are building
                and we will prepare a custom scope and estimate.
              </p>

              <div className="space-y-4 rounded-2xl border border-zinc-800 bg-[#111115] p-6">
                <h3 className="font-display text-base font-semibold text-white">
                  What shapes your custom quote
                </h3>
                <ul className="space-y-2.5 text-sm text-zinc-400">
                  <li>Video format, deliverables, and required aspect ratios</li>
                  <li>Runtime and raw footage volume to review</li>
                  <li>Scriptwriting, research, or concept development scope</li>
                  <li>Motion graphics, sound design, and color grading depth</li>
                  <li>Target delivery deadline or ongoing release cadence</li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleQuoteSubmit}
                className="space-y-5 rounded-2xl border border-zinc-800 bg-[#111115] p-6 lg:p-8"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="quote-name" className="block text-xs font-medium text-zinc-300">
                      Your Name
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={quoteForm.clientName}
                      onChange={(e) => setQuoteForm({...quoteForm, clientName: e.target.value})}
                      placeholder="Alex Rivera"
                      className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="quote-email" className="block text-xs font-medium text-zinc-300">
                      Email Address
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      required
                      maxLength={160}
                      value={quoteForm.email}
                      onChange={(e) => setQuoteForm({...quoteForm, email: e.target.value})}
                      placeholder="alex@company.com"
                      className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="quote-type" className="block text-xs font-medium text-zinc-300">
                      Type of Video
                    </label>
                    <select
                      id="quote-type"
                      value={quoteForm.videoType}
                      onChange={(e) => setQuoteForm({...quoteForm, videoType: e.target.value})}
                      className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    >
                      {STUDIO_SERVICES.map((s) => (
                        <option key={s.id} value={s.quoteVideoType}>
                          {s.quoteVideoType}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-duration"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Estimated Video Duration
                    </label>
                    <select
                      id="quote-duration"
                      value={quoteForm.duration}
                      onChange={(e) => setQuoteForm({...quoteForm, duration: e.target.value})}
                      className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    >
                      {DURATION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-script"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Scriptwriting Requirements
                    </label>
                    <select
                      id="quote-script"
                      value={quoteForm.scriptRequirement}
                      onChange={(e) =>
                        setQuoteForm({...quoteForm, scriptRequirement: e.target.value})
                      }
                      className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    >
                      {SCRIPT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-budget"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Budget Range
                    </label>
                    <select
                      id="quote-budget"
                      value={quoteForm.budgetRange}
                      onChange={(e) => setQuoteForm({...quoteForm, budgetRange: e.target.value})}
                      className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    >
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="quote-deadline" className="block text-xs font-medium text-zinc-300">
                    Target Deadline (Optional)
                  </label>
                  <input
                    id="quote-deadline"
                    type="text"
                    maxLength={80}
                    value={quoteForm.deadline}
                    onChange={(e) => setQuoteForm({...quoteForm, deadline: e.target.value})}
                    placeholder="e.g. Within 2 weeks, or specific launch date"
                    className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="quote-requirements"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Project Requirements &amp; Creative Notes
                  </label>
                  <textarea
                    id="quote-requirements"
                    required
                    minLength={10}
                    maxLength={2500}
                    rows={4}
                    value={quoteForm.requirements}
                    onChange={(e) => setQuoteForm({...quoteForm, requirements: e.target.value})}
                    placeholder="Describe your footage, references, desired style, deliverables, and goals..."
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                {quoteStatus === 'error' && (
                  <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
                    {quoteMessage}
                  </p>
                )}

                {quoteStatus === 'success' && (
                  <p role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
                    {quoteMessage}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={quoteStatus === 'submitting'}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>{quoteStatus === 'submitting' ? 'Sending...' : 'Request Custom Quote'}</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-zinc-800"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-400" />
                    <span>Send Brief via WhatsApp</span>
                  </a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="border-b border-zinc-800/80 bg-[#09090B] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-5">
              <div className="space-y-3">
                <p className="text-xs font-medium tracking-widest text-violet-400">
                  Direct Contact
                </p>
                <h2
                  style={{textWrap: 'balance'}}
                  className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
                >
                  Start a Conversation About Your Next Video
                </h2>
                <p className="text-base leading-relaxed text-zinc-400">
                  Ready to collaborate or have a question before sharing footage? Reach out directly
                  by email, WhatsApp, or the inquiry form.
                </p>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-5">
                  <p className="mb-1.5 text-xs font-medium text-zinc-400">Studio Email</p>
                  <div className="flex items-center justify-between gap-3">
                    <a
                      href={`mailto:${STUDIO_CONTACT.email}`}
                      className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-violet-400"
                    >
                      <Mail className="h-4 w-4 text-violet-400" />
                      <span>{STUDIO_CONTACT.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy studio email address"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 hover:border-zinc-500 hover:text-white"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-5">
                  <p className="mb-2 text-xs font-medium text-zinc-400">WhatsApp Direct</p>
                  <p className="mb-3 text-sm text-zinc-300">
                    Prefer a quick voice note or direct chat about deadlines and edits?
                  </p>
                  <a
                    href={`https://wa.me/${STUDIO_CONTACT.whatsappNumber}?text=${encodeURIComponent(
                      'Hello ANDEOLA Studio, I would like to discuss a video production project.',
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-emerald-500/60 hover:bg-zinc-800"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-400" />
                    <span>Message on WhatsApp</span>
                  </a>
                </div>

                <div className="space-y-2 pt-2">
                  <p className="text-xs font-medium text-zinc-400">Follow ANDEOLA</p>
                  <div className="flex flex-wrap items-center gap-5 text-sm text-zinc-300">
                    {STUDIO_CONTACT.socials.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 transition-colors hover:text-violet-400 hover:underline"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="space-y-5 rounded-2xl border border-zinc-800 bg-[#111115] p-6 lg:p-8"
              >
                <h3 className="font-display text-xl font-semibold text-white">
                  Send a Project Message
                </h3>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block text-xs font-medium text-zinc-300">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={contactForm.name}
                      onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                      placeholder="Jordan Blake"
                      className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="block text-xs font-medium text-zinc-300">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={160}
                      value={contactForm.email}
                      onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                      placeholder="jordan@brand.com"
                      className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-interest"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Inquiry Topic
                  </label>
                  <input
                    id="contact-interest"
                    type="text"
                    maxLength={100}
                    value={contactForm.projectInterest}
                    onChange={(e) =>
                      setContactForm({...contactForm, projectInterest: e.target.value})
                    }
                    className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    maxLength={2500}
                    rows={5}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                    placeholder="Tell us about your channel, brand, or upcoming video project..."
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                {contactStatus === 'error' && (
                  <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
                    {contactNotice}
                  </p>
                )}

                {contactStatus === 'success' && (
                  <p role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
                    {contactNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={contactStatus === 'submitting'}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{contactStatus === 'submitting' ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
