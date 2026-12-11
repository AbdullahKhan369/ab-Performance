import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ADMIN_PAGE_SIZE, firstParam, parsePage, type SearchParams } from '@/components/admin/params';
import { EnquiriesManager } from '@/components/admin/EnquiriesManager';
import type { EnquiryRow } from '@/components/admin/types';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Enquiries' };

type Filter = 'new' | 'contacted' | 'closed' | 'all';
const FILTERS: Filter[] = ['new', 'contacted', 'closed', 'all'];

export default async function AdminEnquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient();
  const raw = firstParam(searchParams.status) ?? 'new';
  const status: Filter = (FILTERS as string[]).includes(raw) ? (raw as Filter) : 'new';
  const page = parsePage(searchParams.page);
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const head = { count: 'exact' as const, head: true };

  let listQuery = supabase.from('enquiries').select('*', { count: 'exact' }).order('created_at', { ascending: false }).order('id', { ascending: true });
  if (status !== 'all') listQuery = listQuery.eq('status', status);

  const [list, n, c, x, all] = await Promise.all([
    listQuery.range(from, from + ADMIN_PAGE_SIZE - 1),
    supabase.from('enquiries').select('id', head).eq('status', 'new'),
    supabase.from('enquiries').select('id', head).eq('status', 'contacted'),
    supabase.from('enquiries').select('id', head).eq('status', 'closed'),
    supabase.from('enquiries').select('id', head),
  ]);

  if (list.error?.code === 'PGRST103') redirect(`/admin/enquiries?status=${status}`);
  const total = list.count ?? 0;
  return (
    <EnquiriesManager
      enquiries={(list.data ?? []) as EnquiryRow[]}
      counts={{ new: n.count ?? 0, contacted: c.count ?? 0, closed: x.count ?? 0, all: all.count ?? 0 }}
      status={status}
      page={page}
      pageCount={Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE))}
      loadError={list.error ? list.error.message : null}
    />
  );
}
