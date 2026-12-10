import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { apiRequest, getApiSocketOrigin } from '../utils/api';

interface ReviewEntry {
  id: string;
  author: string;
  rating: number;
  comment: string;
}

interface LoungeExtrasProps {
  canPost: boolean;
  defaultAuthor: string;
}

export const LoungeExtras: React.FC<LoungeExtrasProps> = ({ canPost, defaultAuthor }) => {
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const tg = (
      window as unknown as {
        Telegram?: { WebApp?: { ready: () => void; expand: () => void } };
      }
    ).Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
    }
  }, []);

  const oauthLogin = (provider: 'google' | 'github') => {
    window.location.href = `${getApiSocketOrigin()}/auth/${provider}`;
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = comment.trim();
    if (!clean || !canPost) return;

    const item: ReviewEntry = {
      id: String(Date.now()),
      author: defaultAuthor || 'طالب',
      rating,
      comment: clean,
    };
    setReviews(prev => [item, ...prev]);
    setComment('');

    void apiRequest('/reviews', {
      method: 'POST',
      body: JSON.stringify({ rating, comment: clean }),
    }).catch(() => {});
  };

  const avg =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-4">
      {!canPost && (
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-theme-border bg-theme-card p-4 shadow-card">
          <button
            type="button"
            onClick={() => oauthLogin('google')}
            className="rounded-xl border border-theme-border bg-theme-bg px-3 py-2.5 text-xs font-bold text-theme-text hover:bg-theme-card-hover"
          >
            الدخول عبر Google
          </button>
          <button
            type="button"
            onClick={() => oauthLogin('github')}
            className="rounded-xl border border-theme-border bg-theme-bg px-3 py-2.5 text-xs font-bold text-theme-text hover:bg-theme-card-hover"
          >
            الدخول عبر GitHub
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-theme-border bg-theme-card p-5 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-theme-text">
            <Star className="h-4 w-4 text-amber-500" />
            تقييمات المنصة
          </h2>
          <span className="text-xs font-bold text-theme-muted">
            ★ {avg} ({reviews.length})
          </span>
        </div>

        <form onSubmit={submitReview} className="mb-3 flex flex-wrap gap-2">
          <select
            value={rating}
            onChange={e => setRating(Number(e.target.value))}
            className="rounded-xl border border-theme-border bg-theme-bg px-2.5 py-2 text-xs font-bold text-theme-text"
          >
            {[5, 4, 3, 2, 1].map(n => (
              <option key={n} value={n}>
                {n} ★
              </option>
            ))}
          </select>
          <input
            type="text"
            disabled={!canPost}
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder={canPost ? 'اكتب تقييمك للمنصة...' : 'سجّل دخولك لإضافة تقييم'}
            maxLength={240}
            className="min-w-[180px] flex-1 rounded-xl border border-theme-border bg-theme-bg px-3 py-2 text-xs text-theme-text disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!canPost}
            className="rounded-xl bg-theme-primary px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
          >
            نشر
          </button>
        </form>

        <div className="max-h-48 space-y-2 overflow-y-auto">
          {reviews.map(r => (
            <div key={r.id} className="rounded-xl bg-theme-card-hover/60 p-3 text-xs">
              <div className="flex items-center justify-between font-bold text-theme-text">
                <span>{r.author}</span>
                <span className="text-amber-500">{'★'.repeat(r.rating)}</span>
              </div>
              <p className="mt-1 text-theme-muted">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
