'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Inbox, Mail, Phone, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { ENQUIRY_SOURCES } from '@/lib/constants';
import { formatPhoneUk, optionLabel, telLink, timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/components/ui/Toast';
import type { EnquiryRow } from './types';
import type { EnquiryStatus } from '@/types/database';

type Filter = EnquiryStatus | 'all';
const TABS: { value: Filter; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'closed', label: 'Closed' },
  { value: 'all', label: 'All' },
];
const variant: Record<EnquiryStatus, 'warning' | 'info' | 'muted'> = { new: 'warning', contacted: 'info', closed: 'muted' };

export function EnquiriesManager({
  enquiries,
  counts,
  status,
  page,
  pageCount,
  loadError,
}: {
  enquiries: EnquiryRow[];
  counts: Record<Filter, number>;
  status: Filter;
  page: number;
  pageCount: number;
  loadError: string | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();
  const [busy, setBusy] = useState<string | null>(null);

  async function setStatus(id: string, next: EnquiryStatus) {
    setBusy(id);
    const { error } = await supabase.from('enquiries').update({ status: next }).eq('id', id);
    setBusy(null);
    if (error) return toast({ title: 'Could not update the enquiry', variant: 'error' });
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this enquiry? This cannot be undone.')) return;
    setBusy(id);
    const { error } = await supabase.from('enquiries').delete().eq('id', id);
    setBusy(null);
    if (error) return toast({ title: 'Could not delete the enquiry', variant: 'error' });
    toast({ title: 'Enquiry deleted', variant: 'success' });
    router.refresh();
  }

  return (
    <>
      <PageHeader title="Enquiries" description="Messages from the car pages, finance page and contact page." />
      <div role="tablist" aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.value}
            href={`/admin/enquiries?status=${tab.value}`}
            role="tab"
            aria-selected={status === tab.value}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
              status === tab.value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
            <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs num">{counts[tab.value]}</span>
          </Link>
        ))}
      </div>

      {loadError ? (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
          Could not load enquiries: {loadError}
        </p>
      ) : enquiries.length === 0 ? (
        <EmptyState icon={<Inbox className="h-6 w-6" aria-hidden="true" />} title="No enquiries here" description="New messages from customers will appear in this list." />
      ) : (
        <ul className="space-y-4">
          {enquiries.map((e) => (
            <li key={e.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold text-foreground">{e.full_name}</p>
                  <p className="text-xs text-muted-foreground" suppressHydrationWarning>
                    {optionLabel(ENQUIRY_SOURCES, e.source)}, {timeAgo(e.created_at)}
                  </p>
                </div>
                <Badge variant={variant[e.status]}>{e.status}</Badge>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <a href={telLink(e.phone)} className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span className="num">{formatPhoneUk(e.phone)}</span>
                </a>
                {e.email ? (
                  <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1.5 break-all text-foreground hover:text-primary">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {e.email}
                  </a>
                ) : null}
              </div>

              {e.car_id ? (
                <p className="mt-3 text-sm">
                  About:{' '}
                  <Link href={`/cars/${e.car_id}`} className="font-semibold text-primary hover:underline" target="_blank">
                    {e.car_title || 'View car'}
                  </Link>
                </p>
              ) : e.car_title ? (
                <p className="mt-3 text-sm text-muted-foreground">About: {e.car_title}</p>
              ) : null}
              {e.message ? <p className="mt-3 whitespace-pre-line rounded-xl bg-muted px-4 py-3 text-sm text-foreground">{e.message}</p> : null}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {e.status !== 'contacted' ? (
                  <Button size="sm" variant="outline" disabled={busy === e.id} onClick={() => void setStatus(e.id, 'contacted')}>
                    Mark contacted
                  </Button>
                ) : null}
                {e.status !== 'closed' ? (
                  <Button size="sm" variant="outline" disabled={busy === e.id} onClick={() => void setStatus(e.id, 'closed')}>
                    Close
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" disabled={busy === e.id} onClick={() => void setStatus(e.id, 'new')}>
                    Reopen
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="ml-auto text-danger" disabled={busy === e.id} onClick={() => void remove(e.id)} aria-label="Delete enquiry">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} pageCount={pageCount} buildHref={(p) => `/admin/enquiries?status=${status}&page=${p}`} />
    </>
  );
}
