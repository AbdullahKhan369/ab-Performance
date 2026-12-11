import type { Metadata } from 'next';
import Link from 'next/link';
import { Car, CheckCircle2, FileText, Inbox, Plus, Star, Tag, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { ErrorNotice } from '@/components/admin/ErrorNotice';
import { CAR_STATUSES } from '@/lib/constants';
import { formatGBP } from '@/lib/money';
import { formatPhoneUk, optionLabel, timeAgo } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { CarStatus } from '@/types/database';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Dashboard' };

interface ImageBit { thumb_url: string; position: number; is_cover: boolean }
interface RecentCar {
  id: string;
  title: string;
  price_gbp: number;
  status: CarStatus;
  created_at: string;
  lister: { full_name: string; email: string } | null;
  images: ImageBit[] | null;
}
interface RecentEnquiry { id: string; full_name: string; phone: string; car_title: string; status: string; created_at: string }

const statusVariant: Record<CarStatus, 'muted' | 'success' | 'info'> = { draft: 'muted', published: 'success', sold: 'info' };

function thumbOf(images: ImageBit[] | null): string | null {
  if (!images || images.length === 0) return null;
  const sorted = [...images].sort((a, b) => a.position - b.position);
  return (sorted.find((i) => i.is_cover) ?? sorted[0]).thumb_url;
}

export default async function AdminDashboardPage() {
  const supabase = createClient();
  const staleBefore = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const head = { count: 'exact' as const, head: true };

  const [total, published, drafts, sold, listers, newEnquiries, stale, recentCars, recentEnquiries, reviewsShown] = await Promise.all([
    supabase.from('cars').select('id', head),
    supabase.from('cars').select('id', head).eq('status', 'published'),
    supabase.from('cars').select('id', head).eq('status', 'draft'),
    supabase.from('cars').select('id', head).eq('status', 'sold'),
    supabase.from('profiles').select('id', head).eq('role', 'lister').eq('is_active', true),
    supabase.from('enquiries').select('id', head).eq('status', 'new'),
    supabase.from('cars').select('id', head).eq('status', 'draft').lt('created_at', staleBefore),
    supabase
      .from('cars')
      .select('id, title, price_gbp, status, created_at, lister:profiles!lister_id(full_name, email), images:car_images(thumb_url, position, is_cover)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('enquiries').select('id, full_name, phone, car_title, status, created_at').order('created_at', { ascending: false }).limit(5),
    supabase.from('google_reviews').select('id', head).eq('is_visible', true),
  ]);

  const failed = [total, published, drafts, sold, listers, newEnquiries].some((r) => r.error);
  const cars = (recentCars.data ?? []) as unknown as RecentCar[];
  const enquiries = (recentEnquiries.data ?? []) as RecentEnquiry[];
  const newCount = newEnquiries.count ?? 0;
  const staleCount = stale.count ?? 0;
  const reviewCount = reviewsShown.count ?? 0;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A quick overview of AB Performance."
        actions={
          <>
            <Link href="/admin/cars/new" className={buttonVariants({ size: 'sm' })}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add car
            </Link>
            <Link href="/admin/enquiries" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <Inbox className="h-4 w-4" aria-hidden="true" /> Enquiries{newCount > 0 ? ` (${newCount})` : ''}
            </Link>
          </>
        }
      />
      {failed ? <div className="mb-6"><ErrorNotice /></div> : null}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total cars" value={total.count ?? 0} icon={<Car className="h-5 w-5" aria-hidden="true" />} />
        <StatCard label="Published" value={published.count ?? 0} icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />} />
        <StatCard label="Drafts" value={drafts.count ?? 0} hint={staleCount > 0 ? `${staleCount} older than 14 days` : undefined} icon={<FileText className="h-5 w-5" aria-hidden="true" />} />
        <StatCard label="Sold" value={sold.count ?? 0} icon={<Tag className="h-5 w-5" aria-hidden="true" />} />
        <StatCard label="Staff" value={listers.count ?? 0} icon={<Users className="h-5 w-5" aria-hidden="true" />} />
        <StatCard label="New enquiries" value={newCount} icon={<Inbox className="h-5 w-5" aria-hidden="true" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Latest cars</CardTitle>
          </CardHeader>
          <CardContent>
            {cars.length === 0 ? (
              <p className="text-sm text-muted-foreground">No cars yet. Add the first one to see it here.</p>
            ) : (
              <ul className="divide-y divide-border">
                {cars.map((car) => {
                  const thumb = thumbOf(car.images);
                  return (
                    <li key={car.id}>
                      <Link href={`/admin/cars/${car.id}/edit`} className="flex items-center gap-3 py-3 hover:opacity-90">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={thumb} alt="" width={64} height={48} className="h-full w-full object-cover" loading="lazy" />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-foreground">{car.title}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {formatGBP(Number(car.price_gbp))}, {car.lister?.full_name || car.lister?.email || 'Unknown'}, {timeAgo(car.created_at)}
                          </p>
                        </div>
                        <Badge variant={statusVariant[car.status]}>{optionLabel(CAR_STATUSES, car.status)}</Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Latest enquiries</CardTitle>
            </CardHeader>
            <CardContent>
              {enquiries.length === 0 ? (
                <p className="text-sm text-muted-foreground">No enquiries yet.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {enquiries.map((e) => (
                    <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{e.full_name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {formatPhoneUk(e.phone)}{e.car_title ? `, ${e.car_title}` : ''}
                        </p>
                      </div>
                      <Badge variant={e.status === 'new' ? 'warning' : e.status === 'contacted' ? 'info' : 'muted'}>{e.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/admin/enquiries" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
                Open all enquiries
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Google reviews</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Star className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-sm text-muted-foreground">
                  {reviewCount > 0 ? `${reviewCount} Google ${reviewCount === 1 ? 'review is' : 'reviews are'} showing on the website.` : 'No Google reviews are showing yet. Add a few to build trust.'}
                </p>
              </div>
              <Link href="/admin/reviews" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                Manage
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
