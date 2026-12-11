import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { GoogleReview } from '@/types/database';
import { ReviewsManager } from '@/components/admin-extra/ReviewsManager';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorNotice } from '@/components/lister/ErrorNotice';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Google Reviews', robots: { index: false, follow: false } };

export default async function AdminReviewsPage() {
  await requireRole('admin');
  const supabase = createClient();
  const { data, error } = await supabase
    .from('google_reviews')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Google Reviews"
        description="The reviews shown on the home page and on every car page. The star rating and the link to Google are set in Website Text, under Reviews."
      />
      {error ? (
        <ErrorNotice message="We could not load the reviews. Check that supabase/schema.sql was run completely." retryHref="/admin/reviews" />
      ) : (
        <ReviewsManager reviews={(data ?? []) as GoogleReview[]} />
      )}
    </div>
  );
}
