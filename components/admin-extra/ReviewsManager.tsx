'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { describeError } from '@/lib/car-actions';
import type { GoogleReview } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import { Stars } from '@/components/reviews/Stars';

interface Draft {
  author_name: string;
  rating: string;
  body: string;
  reviewed_on: string;
  is_visible: boolean;
}

const EMPTY: Draft = { author_name: '', rating: '5', body: '', reviewed_on: '', is_visible: true };

function toDraft(review: GoogleReview): Draft {
  return {
    author_name: review.author_name,
    rating: String(review.rating),
    body: review.body,
    reviewed_on: review.reviewed_on,
    is_visible: review.is_visible,
  };
}

function validate(draft: Draft): string | null {
  if (draft.author_name.trim().length < 1) return 'Enter the reviewer name.';
  if (draft.author_name.trim().length > 80) return 'The name is too long (max 80 characters).';
  if (draft.body.trim().length < 1) return 'Paste the review text.';
  if (draft.body.trim().length > 1200) return 'The review is too long (max 1,200 characters).';
  if (draft.reviewed_on.trim().length > 40) return 'The date text is too long (max 40 characters).';
  return null;
}

export function ReviewsManager({ reviews: initial }: { reviews: GoogleReview[] }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();

  const [reviews, setReviews] = useState<GoogleReview[]>(initial);
  const [editing, setEditing] = useState<GoogleReview | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<GoogleReview | null>(null);

  function openNew() {
    setDraft(EMPTY);
    setError(null);
    setEditing('new');
  }
  function openEdit(review: GoogleReview) {
    setDraft(toDraft(review));
    setError(null);
    setEditing(review);
  }
  function close() {
    if (busy) return;
    setEditing(null);
    setError(null);
  }

  async function save() {
    const problem = validate(draft);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    const payload = {
      author_name: draft.author_name.trim(),
      rating: Number(draft.rating),
      body: draft.body.trim(),
      reviewed_on: draft.reviewed_on.trim(),
      is_visible: draft.is_visible,
    };
    try {
      if (editing && editing !== 'new') {
        const { data, error: err } = await supabase.from('google_reviews').update(payload).eq('id', editing.id).select('*').single();
        if (err) throw err;
        setReviews((prev) => prev.map((r) => (r.id === editing.id ? (data as GoogleReview) : r)));
        toast({ title: 'Review updated', variant: 'success' });
      } else {
        const next = reviews.reduce((max, r) => Math.max(max, r.sort_order), 0) + 10;
        const { data, error: err } = await supabase.from('google_reviews').insert({ ...payload, sort_order: next }).select('*').single();
        if (err) throw err;
        setReviews((prev) => [...prev, data as GoogleReview]);
        toast({ title: 'Review added', variant: 'success' });
      }
      setEditing(null);
      router.refresh();
    } catch (err) {
      setError(describeError(err, 'Could not save the review. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  async function toggleVisible(review: GoogleReview) {
    const { data, error: err } = await supabase.from('google_reviews').update({ is_visible: !review.is_visible }).eq('id', review.id).select('*').single();
    if (err) {
      toast({ title: 'Could not change the review', description: describeError(err), variant: 'error' });
      return;
    }
    setReviews((prev) => prev.map((r) => (r.id === review.id ? (data as GoogleReview) : r)));
    router.refresh();
  }

  async function remove(review: GoogleReview) {
    setBusy(true);
    try {
      const { error: err } = await supabase.from('google_reviews').delete().eq('id', review.id);
      if (err) throw err;
      setReviews((prev) => prev.filter((r) => r.id !== review.id));
      setPendingDelete(null);
      toast({ title: 'Review deleted', variant: 'success' });
      router.refresh();
    } catch (err) {
      toast({ title: 'Could not delete the review', description: describeError(err), variant: 'error' });
    } finally {
      setBusy(false);
    }
  }

  async function move(review: GoogleReview, direction: -1 | 1) {
    const sorted = [...reviews].sort((a, b) => a.sort_order - b.sort_order);
    const index = sorted.findIndex((r) => r.id === review.id);
    const other = sorted[index + direction];
    if (!other) return;
    // Swap the two sort values.
    const [a, b] = [review.sort_order, other.sort_order];
    const first = await supabase.from('google_reviews').update({ sort_order: b }).eq('id', review.id);
    const second = await supabase.from('google_reviews').update({ sort_order: a }).eq('id', other.id);
    if (first.error || second.error) {
      toast({ title: 'Could not reorder', variant: 'error' });
      return;
    }
    setReviews((prev) => prev.map((r) => (r.id === review.id ? { ...r, sort_order: b } : r.id === other.id ? { ...r, sort_order: a } : r)));
    router.refresh();
  }

  const sorted = [...reviews].sort((a, b) => a.sort_order - b.sort_order || b.created_at.localeCompare(a.created_at));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Copy real reviews from your Google listing. Only visible reviews appear on the website, in this order.
        </p>
        <Button type="button" onClick={openNew}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add review
        </Button>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={<Star className="h-6 w-6" aria-hidden="true" />}
          title="No reviews yet"
          description="Add a few of your best Google reviews. The star rating still shows on the website without them."
          action={<Button type="button" onClick={openNew}>Add the first review</Button>}
        />
      ) : (
        <ul className="space-y-3">
          {sorted.map((review, i) => (
            <li key={review.id} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-foreground">
                    {review.author_name}
                    {!review.is_visible ? <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">Hidden</span> : null}
                  </p>
                  <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <Stars rating={review.rating} /> {review.reviewed_on}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button type="button" variant="ghost" size="sm" onClick={() => move(review, -1)} disabled={i === 0} aria-label={`Move ${review.author_name} up`}>
                    Up
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => move(review, 1)} disabled={i === sorted.length - 1} aria-label={`Move ${review.author_name} down`}>
                    Down
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => toggleVisible(review)}>
                    {review.is_visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                    {review.is_visible ? 'Hide' : 'Show'}
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => openEdit(review)}>
                    <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setPendingDelete(review)} aria-label={`Delete review by ${review.author_name}`}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm text-foreground/90">{review.body}</p>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={editing !== null}
        onClose={close}
        title={editing === 'new' ? 'Add a Google review' : 'Edit review'}
        dismissible={!busy}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={close} disabled={busy}>
              Cancel
            </Button>
            <Button type="button" loading={busy} onClick={save}>
              Save review
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Reviewer name" htmlFor="review-author" required>
            <Input id="review-author" value={draft.author_name} maxLength={80} onChange={(e) => setDraft({ ...draft, author_name: e.target.value })} />
          </Field>
          <Field label="Stars" htmlFor="review-rating">
            <Select id="review-rating" value={draft.rating} onChange={(e) => setDraft({ ...draft, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'star' : 'stars'}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Review text" htmlFor="review-body" required hint="Paste the review exactly as it appears on Google.">
            <Textarea id="review-body" value={draft.body} maxLength={1200} rows={5} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          </Field>
          <Field label="When" htmlFor="review-when" hint='For example "2 months ago" or "March 2026".'>
            <Input id="review-when" value={draft.reviewed_on} maxLength={40} onChange={(e) => setDraft({ ...draft, reviewed_on: e.target.value })} />
          </Field>
          <Switch checked={draft.is_visible} onChange={(checked) => setDraft({ ...draft, is_visible: checked })} label="Show on the website" />
          {error ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {error}
            </p>
          ) : null}
        </div>
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this review?"
        description="It will be removed from the website. This cannot be undone."
        confirmLabel="Delete review"
        danger
        loading={busy}
        onConfirm={() => pendingDelete && remove(pendingDelete)}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
