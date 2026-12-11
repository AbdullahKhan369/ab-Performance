import 'server-only';
import { BRAND } from '@/lib/brand.config';
import { createClient } from '@/lib/supabase/server';
import { cacheRequest } from '@/lib/server-cache';
import { t } from '@/lib/site-content';
import type { GoogleReview } from '@/types/database';

export interface ReviewSummary {
  rating: number;
  /** Empty when the dealer did not set it. */
  count: string;
  url: string;
}

/** Visible reviews, newest sort order first. An unreachable database gives an empty list. */
export const getReviews = cacheRequest(async (): Promise<GoogleReview[]> => {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('google_reviews')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .limit(24);
    if (error || !data) return [];
    return data as GoogleReview[];
  } catch {
    return [];
  }
});

export function getReviewSummary(content: Record<string, string>): ReviewSummary {
  const parsed = Number.parseFloat(t(content, 'reviews_rating'));
  return {
    rating: Number.isFinite(parsed) ? Math.min(5, Math.max(0, parsed)) : BRAND.google.rating,
    count: t(content, 'reviews_count').trim(),
    url: t(content, 'reviews_url').trim() || BRAND.google.reviewsUrl,
  };
}
