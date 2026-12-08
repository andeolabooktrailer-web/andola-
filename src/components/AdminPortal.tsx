import {Check, Edit3, Lock, LogOut, Star, Trash2, X} from 'lucide-react';
import {type FormEvent, useCallback, useEffect, useState} from 'react';
import {STUDIO_SERVICES} from '../data/studioData';
import type {AdminReview, ContactInquiry, QuoteInquiry, ReviewStatus} from '../types/studio';
import type {ActiveRoute} from './Navbar';

interface AdminPortalProps {
  token: string | null;
  onTokenChange: (token: string | null) => void;
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
}

interface AdminStatusResponse {
  configured: boolean;
  mode: 'env' | 'claimed' | 'claim_required';
  authenticated: boolean;
}

export function AdminPortal({token, onTokenChange, onNavigate}: AdminPortalProps) {
  const [statusInfo, setStatusInfo] = useState<AdminStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  // Auth form state
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<'reviews' | 'inquiries'>('reviews');
  const [reviewFilter, setReviewFilter] = useState<'all' | ReviewStatus>('all');
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [quotes, setQuotes] = useState<QuoteInquiry[]>([]);
  const [contacts, setContacts] = useState<ContactInquiry[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({
    clientName: '',
    projectCategory: '',
    formattedHeadline: '',
    reviewText: '',
    testimonialVideoUrl: '',
  });
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const checkAdminStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status', {
        headers: token ? {Authorization: `Bearer ${token}`} : {},
      });
      if (res.ok) {
        const data = (await res.json()) as AdminStatusResponse;
        setStatusInfo(data);
        if (!data.authenticated && token) {
          onTokenChange(null);
        }
      }
    } finally {
      setStatusLoading(false);
    }
  }, [token, onTokenChange]);

  const loadAdminData = useCallback(async () => {
    if (!token) return;
    setDataLoading(true);
    setActionError('');
    try {
      const [revRes, inqRes] = await Promise.all([
        fetch('/api/admin/reviews', {headers: {Authorization: `Bearer ${token}`}}),
        fetch('/api/admin/inquiries', {headers: {Authorization: `Bearer ${token}`}}),
      ]);
      if (revRes.status === 401 || inqRes.status === 401) {
        onTokenChange(null);
        return;
      }
      if (revRes.ok) {
        const revData = (await revRes.json()) as {reviews?: AdminReview[]};
        setReviews(revData.reviews ?? []);
      }
      if (inqRes.ok) {
        const inqData = (await inqRes.json()) as {
          quotes?: QuoteInquiry[];
          contacts?: ContactInquiry[];
        };
        setQuotes(inqData.quotes ?? []);
        setContacts(inqData.contacts ?? []);
      }
    } catch {
      setActionError('Unable to load moderation records.');
    } finally {
      setDataLoading(false);
    }
  }, [token, onTokenChange]);

  useEffect(() => {
    checkAdminStatus();
  }, [checkAdminStatus]);

  useEffect(() => {
    if (token) {
      loadAdminData();
    }
  }, [token, loadAdminData]);

  const handleClaimPassword = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({password}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not claim admin password.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onTokenChange(data.token);
    } catch {
      setAuthError('Network error while setting admin password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({password}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid password.');
        return;
      }
      setPassword('');
      onTokenChange(data.token);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUpdateReview = async (
    id: string,
    payload: Partial<AdminReview> & {status?: ReviewStatus},
  ) => {
    if (!token) return;
    setActionError('');
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {review?: AdminReview; error?: string};
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (!res.ok || !data.review) {
        setActionError(data.error || 'Failed to update review.');
        return;
      }
      setReviews((prev) => prev.map((r) => (r.id === id ? data.review! : r)));
      setEditingId(null);
    } catch {
      setActionError('Network error while updating review.');
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!token) return;
    setActionError('');
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (!res.ok) {
        setActionError('Failed to delete review.');
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setDeleteConfirmId(null);
    } catch {
      setActionError('Network error while deleting review.');
    }
  };

  const startEditing = (review: AdminReview) => {
    setEditingId(review.id);
    setEditDraft({
      clientName: review.clientName,
      projectCategory: review.projectCategory,
      formattedHeadline: review.formattedHeadline ?? '',
      reviewText: review.reviewText,
      testimonialVideoUrl: review.testimonialVideoUrl ?? '',
    });
  };

  const filteredReviews =
    reviewFilter === 'all' ? reviews : reviews.filter((r) => r.status === reviewFilter);

  return (
    <main className="min-h-[80vh] bg-[#09090B] py-16 lg:py-24">
      <div className="mx-auto max-w-5xl px-6">
        {statusLoading ? (
          <div className="mx-auto max-w-md rounded-2xl border border-zinc-800 bg-[#111115] p-8 text-center text-sm text-zinc-400">
            Checking studio portal status...
          </div>
        ) : !token ? (
          <div className="mx-auto max-w-md rounded-2xl border border-zinc-800 bg-[#111115] p-6 lg:p-8">
            <div className="mb-6 space-y-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-violet-400">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="font-display text-2xl font-semibold text-white">
                {statusInfo?.mode === 'claim_required'
                  ? 'Claim Studio Admin Password'
                  : 'Studio Admin Sign In'}
              </h1>
              <p className="text-sm leading-relaxed text-zinc-400">
                {statusInfo?.mode === 'claim_required'
                  ? 'Create an owner password to unlock review approval, display formatting, and lead management. Stored securely as a salted server hash.'
                  : 'Sign in to approve client reviews, edit display formatting, or remove spam submissions.'}
              </p>
            </div>

            {statusInfo?.mode === 'claim_required' ? (
              <form onSubmit={handleClaimPassword} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="claim-pw" className="block text-xs font-medium text-zinc-300">
                    New Admin Password (min 8 characters)
                  </label>
                  <input
                    id="claim-pw"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="claim-pw2" className="block text-xs font-medium text-zinc-300">
                    Confirm Password
                  </label>
                  <input
                    id="claim-pw2"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>
                {authError && (
                  <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="min-h-[44px] w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-60"
                >
                  {authSubmitting ? 'Saving...' : 'Set Password & Enter Portal'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-pw" className="block text-xs font-medium text-zinc-300">
                    Admin Password
                  </label>
                  <input
                    id="login-pw"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>
                {authError && (
                  <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="min-h-[44px] w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-60"
                >
                  {authSubmitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            )}

            <div className="mt-6 border-t border-zinc-800 pt-4 text-center">
              <button
                type="button"
                onClick={() => onNavigate('reviews')}
                className="text-xs text-zinc-400 hover:text-white"
              >
                ← Back to Public Reviews
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Authenticated Admin Header */}
            <div className="flex flex-col gap-4 border-b border-zinc-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium tracking-widest text-violet-400">
                  Owner Moderation Console
                </p>
                <h1 className="font-display text-3xl font-semibold text-white">
                  Studio Review &amp; Inquiry Manager
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('reviews')}
                  className="min-h-[40px] rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white"
                >
                  View Public Reviews
                </button>
                <button
                  type="button"
                  onClick={() => onTokenChange(null)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 hover:border-zinc-600 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* Workspace Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-[#111115] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
                    activeTab === 'reviews'
                      ? 'bg-violet-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Client Reviews ({reviews.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
                    activeTab === 'inquiries'
                      ? 'bg-violet-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Quotes &amp; Messages ({quotes.length + contacts.length})
                </button>
              </div>

              {activeTab === 'reviews' && (
                <div className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-[#111115] p-1">
                  {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setReviewFilter(status)}
                      className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs capitalize transition-colors ${
                        reviewFilter === status
                          ? 'bg-zinc-800 font-semibold text-white'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {actionError && (
              <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
                {actionError}
              </p>
            )}

            {dataLoading ? (
              <p className="text-sm text-zinc-400">Loading studio records...</p>
            ) : activeTab === 'reviews' ? (
              filteredReviews.length === 0 ? (
                <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-10 text-center text-sm text-zinc-400">
                  No reviews match this filter yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredReviews.map((rev) => {
                    const isEditing = editingId === rev.id;
                    return (
                      <article
                        key={rev.id}
                        className="rounded-2xl border border-zinc-800 bg-[#111115] p-6"
                      >
                        {isEditing ? (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div className="space-y-1">
                                <label className="text-xs text-zinc-400">Client Display Name</label>
                                <input
                                  type="text"
                                  value={editDraft.clientName}
                                  onChange={(e) =>
                                    setEditDraft({...editDraft, clientName: e.target.value})
                                  }
                                  className="min-h-[40px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-white"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-xs text-zinc-400">Project Category</label>
                                <select
                                  value={editDraft.projectCategory}
                                  onChange={(e) =>
                                    setEditDraft({...editDraft, projectCategory: e.target.value})
                                  }
                                  className="min-h-[40px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-white"
                                >
                                  {STUDIO_SERVICES.map((s) => (
                                    <option key={s.id} value={s.quoteVideoType}>
                                      {s.quoteVideoType}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-xs text-zinc-400">
                                Formatted Pull-Quote Headline (Optional)
                              </label>
                              <input
                                type="text"
                                value={editDraft.formattedHeadline}
                                onChange={(e) =>
                                  setEditDraft({...editDraft, formattedHeadline: e.target.value})
                                }
                                placeholder="Optional short headline for display"
                                className="min-h-[40px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-white"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-xs text-zinc-400">Review Text</label>
                              <textarea
                                rows={4}
                                value={editDraft.reviewText}
                                onChange={(e) =>
                                  setEditDraft({...editDraft, reviewText: e.target.value})
                                }
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-white"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-xs text-zinc-400">
                                Testimonial Video URL (Optional)
                              </label>
                              <input
                                type="url"
                                value={editDraft.testimonialVideoUrl}
                                onChange={(e) =>
                                  setEditDraft({...editDraft, testimonialVideoUrl: e.target.value})
                                }
                                className="min-h-[40px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-white"
                              />
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleUpdateReview(rev.id, editDraft)}
                                className="min-h-[40px] rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                              >
                                Save Formatting
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="min-h-[40px] rounded-lg border border-zinc-700 px-4 py-2 text-xs text-zinc-300 hover:text-white"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span
                                    className={`font-semibold uppercase tracking-wider ${
                                      rev.status === 'approved'
                                        ? 'text-emerald-400'
                                        : rev.status === 'rejected'
                                          ? 'text-rose-400'
                                          : 'text-amber-400'
                                    }`}
                                  >
                                    {rev.status}
                                  </span>
                                  <span className="text-zinc-600">·</span>
                                  <span className="font-semibold text-white">{rev.clientName}</span>
                                  <span className="text-zinc-600">·</span>
                                  <span className="text-zinc-400">{rev.email}</span>
                                  <span className="text-zinc-600">·</span>
                                  <span className="text-zinc-400">{rev.projectCategory}</span>
                                </div>
                                <div className="flex items-center gap-1 pt-1">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                      key={s}
                                      className={`h-3.5 w-3.5 ${
                                        s <= rev.rating
                                          ? 'fill-amber-400 text-amber-400'
                                          : 'text-zinc-700'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>

                              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                                {new Date(rev.createdAt).toLocaleString()}
                              </span>
                            </div>

                            {rev.formattedHeadline && (
                              <p className="font-display text-base font-semibold text-white">
                                {rev.formattedHeadline}
                              </p>
                            )}
                            <p className="text-sm leading-relaxed text-zinc-300">{rev.reviewText}</p>
                            {rev.testimonialVideoUrl && (
                              <p className="font-mono text-xs text-violet-300">
                                Video URL: {rev.testimonialVideoUrl}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800/80 pt-4">
                              {rev.status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateReview(rev.id, {status: 'approved'})}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-600/30"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Approve</span>
                                </button>
                              )}

                              {rev.status !== 'rejected' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateReview(rev.id, {status: 'rejected'})}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-600/20 px-3.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-600/30"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  <span>Reject</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => startEditing(rev)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>Edit Formatting</span>
                              </button>

                              {deleteConfirmId === rev.id ? (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReview(rev.id)}
                                    className="min-h-[38px] rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                                  >
                                    Confirm Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="min-h-[38px] rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(rev.id)}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-800 px-3.5 py-1.5 text-xs font-medium text-rose-400 hover:border-rose-500/40 hover:bg-rose-950/30"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="space-y-8">
                <section className="space-y-4">
                  <h2 className="font-display text-xl font-semibold text-white">
                    Quote Requests ({quotes.length})
                  </h2>
                  {quotes.length === 0 ? (
                    <p className="text-sm text-zinc-400">No quote requests submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {quotes.map((q) => (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-zinc-800 bg-[#111115] p-5 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                            <span className="font-semibold text-white">
                              {q.clientName} ({q.email})
                            </span>
                            <span className="font-mono tabular-nums">
                              {new Date(q.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-violet-300">
                            {q.videoType} · {q.duration} · {q.budgetRange} · Deadline: {q.deadline}
                          </p>
                          <p className="text-xs text-zinc-400">Script: {q.scriptRequirement}</p>
                          <p className="text-sm text-zinc-200">{q.requirements}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="space-y-4">
                  <h2 className="font-display text-xl font-semibold text-white">
                    Contact Messages ({contacts.length})
                  </h2>
                  {contacts.length === 0 ? (
                    <p className="text-sm text-zinc-400">No direct messages submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {contacts.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-2xl border border-zinc-800 bg-[#111115] p-5 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                            <span className="font-semibold text-white">
                              {c.name} ({c.email})
                            </span>
                            <span className="font-mono tabular-nums">
                              {new Date(c.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-violet-300">{c.projectInterest}</p>
                          <p className="text-sm text-zinc-200">{c.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
