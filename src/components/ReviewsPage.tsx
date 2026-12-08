import {Play, ShieldCheck, Star, X} from 'lucide-react';
import {type FormEvent, useCallback, useEffect, useRef, useState} from 'react';
import {STUDIO_SERVICES} from '../data/studioData';
import type {PublicReview} from '../types/studio';
import type {ActiveRoute} from './Navbar';
import {isSafeMediaUrl, VideoPlayer} from './VideoPlayer';

interface ReviewsPageProps {
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
}

export function ReviewsPage({onNavigate}: ReviewsPageProps) {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [activeVideoReview, setActiveVideoReview] = useState<PublicReview | null>(null);

  // Form state
  const formOpenedAtRef = useRef<number>(Date.now());
  const [clientName, setClientName] = useState('');
  const [email, setEmail] = useState('');
  const [projectCategory, setProjectCategory] = useState(STUDIO_SERVICES[0].quoteVideoType);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [testimonialVideoUrl, setTestimonialVideoUrl] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [honeypotWebsite, setHoneypotWebsite] = useState('');

  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/reviews');
      if (!res.ok) {
        throw new Error('Failed to load reviews');
      }
      const data = (await res.json()) as {reviews?: PublicReview[]};
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
    } catch {
      setLoadError('Unable to load client reviews right now. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    if (!activeVideoReview) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideoReview(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeVideoReview]);

  const handleOpenForm = () => {
    formOpenedAtRef.current = Date.now();
    setShowForm(true);
    setSubmitState('idle');
    setSubmitMessage('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitState('submitting');
    setSubmitMessage('');

    const formDurationMs = Date.now() - formOpenedAtRef.current;

    if (testimonialVideoUrl.trim() && !isSafeMediaUrl(testimonialVideoUrl.trim())) {
      setSubmitState('error');
      setSubmitMessage('Testimonial video URL must start with http:// or https://.');
      return;
    }

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          clientName,
          email,
          projectCategory,
          rating,
          reviewText,
          testimonialVideoUrl: testimonialVideoUrl.trim() || undefined,
          consentGiven,
          website: honeypotWebsite,
          formDurationMs,
        }),
      });
      const data = (await res.json()) as {error?: string; message?: string};
      if (!res.ok) {
        setSubmitState('error');
        setSubmitMessage(data.error || 'Could not submit your review.');
        return;
      }

      setSubmitState('success');
      setSubmitMessage(
        data.message ||
          'Thank you. Your review has been submitted for approval before becoming publicly visible.',
      );
      setClientName('');
      setEmail('');
      setReviewText('');
      setTestimonialVideoUrl('');
      setConsentGiven(false);
      setRating(5);
    } catch {
      setSubmitState('error');
      setSubmitMessage('Network error while submitting your review. Please try again.');
    }
  };

  return (
    <main className="min-h-[80vh] bg-[#09090B] py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        {/* Page Header */}
        <div className="mb-12 flex flex-col gap-6 border-b border-zinc-800/80 pb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-widest text-violet-400">
              Verified Client Feedback
            </p>
            <h1
              style={{textWrap: 'balance'}}
              className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl"
            >
              WHAT CLIENTS SAY
            </h1>
            <p className="text-base leading-relaxed text-zinc-400">
              Every project is a collaboration. Here&apos;s what people I&apos;ve worked with have
              to say about their experience.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleOpenForm}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap"
            >
              Leave a Review
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap"
            >
              <ShieldCheck className="h-4 w-4 text-violet-400" />
              <span>Studio Moderation</span>
            </button>
          </div>
        </div>

        {/* Review Submission Form Drawer/Panel */}
        {showForm && (
          <section
            aria-label="Client Review Submission Form"
            className="mb-14 rounded-2xl border border-zinc-800 bg-[#111115] p-6 lg:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-semibold text-white">
                  Share Your Collaboration Experience
                </h2>
                <p className="text-sm text-zinc-400">
                  Submissions are reviewed by ANDEOLA Studio before being published publicly. Your
                  email address is kept private.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close review form"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Honeypot anti-spam field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="review-website-field">Website</label>
                <input
                  id="review-website-field"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypotWebsite}
                  onChange={(e) => setHoneypotWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="rev-name" className="block text-xs font-medium text-zinc-300">
                    Client Name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Your name or channel / studio name"
                    className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="rev-email" className="block text-xs font-medium text-zinc-300">
                    Email Address (kept private)
                  </label>
                  <input
                    id="rev-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="rev-category" className="block text-xs font-medium text-zinc-300">
                    Project Type
                  </label>
                  <select
                    id="rev-category"
                    value={projectCategory}
                    onChange={(e) => setProjectCategory(e.target.value)}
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
                  <span className="block text-xs font-medium text-zinc-300">Star Rating</span>
                  <div className="flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-3.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            value <= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 font-mono text-xs text-zinc-400 tabular-nums">
                      {rating}/5
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rev-text" className="block text-xs font-medium text-zinc-300">
                  Written Review
                </label>
                <textarea
                  id="rev-text"
                  required
                  minLength={15}
                  maxLength={1800}
                  rows={4}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share what working together was like, how the edit or script performed, and what stood out..."
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rev-video" className="block text-xs font-medium text-zinc-300">
                  Optional Testimonial Video URL (YouTube, Vimeo, or MP4)
                </label>
                <input
                  id="rev-video"
                  type="url"
                  maxLength={500}
                  value={testimonialVideoUrl}
                  onChange={(e) => setTestimonialVideoUrl(e.target.value)}
                  placeholder="https://..."
                  className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-zinc-700 bg-zinc-950 accent-violet-600"
                />
                <span>
                  I confirm this review reflects a genuine collaboration and give consent to publish
                  it publicly on ANDEOLA upon studio approval.
                </span>
              </label>

              {submitState === 'error' && (
                <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
                  {submitMessage}
                </p>
              )}

              {submitState === 'success' && (
                <p role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
                  {submitMessage}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitState === 'submitting'}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-60"
                >
                  {submitState === 'submitting' ? 'Submitting...' : 'Submit Review for Approval'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Public Reviews Feed (Approved Only) */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-2xl border border-zinc-800 bg-[#111115]"
              />
            ))}
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-8 text-center">
            <p className="text-sm text-rose-200">{loadError}</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-white">
              No Published Reviews Yet
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
              We never publish placeholder or fabricated testimonials. Approved client reviews from
              real collaborations will appear here once submitted and verified.
            </p>
            {!showForm && (
              <button
                type="button"
                onClick={handleOpenForm}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                Be the First Client to Leave a Review
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {reviews.map((review) => {
              const initials = review.clientName
                .split(' ')
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <article
                  key={review.id}
                  className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800 bg-[#111115] p-6 lg:p-8"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div
                        className="flex items-center gap-1"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-zinc-700'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-xs text-zinc-500 tabular-nums">
                        {new Date(review.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    {review.formattedHeadline && (
                      <h2 className="font-display text-lg font-semibold text-white">
                        {review.formattedHeadline}
                      </h2>
                    )}

                    <blockquote className="text-sm leading-relaxed text-zinc-300">
                      &ldquo;{review.reviewText}&rdquo;
                    </blockquote>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800/80 pt-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 font-display text-xs font-semibold text-violet-300">
                        {initials}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{review.clientName}</p>
                        <p className="text-xs text-zinc-400">{review.projectCategory}</p>
                      </div>
                    </div>

                    {review.testimonialVideoUrl && isSafeMediaUrl(review.testimonialVideoUrl) && (
                      <button
                        type="button"
                        onClick={() => setActiveVideoReview(review)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-violet-500/60 hover:text-white"
                      >
                        <Play className="h-3.5 w-3.5 text-violet-400" />
                        <span>Video Testimonial</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Video Testimonial Modal */}
      {activeVideoReview && activeVideoReview.testimonialVideoUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="testimonial-video-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveVideoReview(null);
          }}
        >
          <div className="w-full max-w-3xl rounded-2xl border border-zinc-800 bg-[#111115] p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h3 id="testimonial-video-title" className="font-display text-lg font-semibold text-white">
                  {activeVideoReview.clientName} — Video Testimonial
                </h3>
                <p className="text-xs text-zinc-400">{activeVideoReview.projectCategory}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoReview(null)}
                aria-label="Close testimonial video"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <VideoPlayer
              src={activeVideoReview.testimonialVideoUrl}
              title={`${activeVideoReview.clientName} testimonial video`}
              lazy={false}
            />
          </div>
        </div>
      )}
    </main>
  );
}
