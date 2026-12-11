import type { Metadata } from 'next';
import { ErrorNotice } from '@/components/admin/ErrorNotice';
import { CarForm } from '@/components/car-form/CarForm';
import { PageHeader } from '@/components/ui/PageHeader';
import { requireRole } from '@/lib/auth';
import { toOwnerOptions, type OwnerRow } from '@/lib/owners';
import { createClient } from '@/lib/supabase/server';
import { getFinanceSettings } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Add car' };

export default async function AdminNewCarPage() {
  const { user } = await requireRole('admin');
  const supabase = createClient();
  const finance = await getFinanceSettings();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .in('role', ['admin', 'lister'])
    .eq('is_active', true);
  const owners = toOwnerOptions((data ?? []) as OwnerRow[], user.id);

  return (
    <>
      <PageHeader title="Add car" description="List a car as yourself, or on behalf of a staff member." />
      {error ? (
        <ErrorNotice />
      ) : (
        <CarForm
          mode="create"
          actor="admin"
          listers={owners}
          defaultOwnerId={user.id}
          afterSaveHref="/admin/cars"
          cancelHref="/admin/cars"
          defaultDeposit={finance.defaultDepositPercent}
        />
      )}
    </>
  );
}
