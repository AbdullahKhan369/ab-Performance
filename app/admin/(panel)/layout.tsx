import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PortalShell } from '@/components/layout/PortalShell';
import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: { default: 'Admin Panel', template: '%s | Admin Panel' },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireRole('admin');
  const supabase = createClient();
  const { count } = await supabase
    .from('enquiries')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'new');
  const pending = count ?? 0;

  return (
    <PortalShell
      title="Admin Panel"
      nav={[
        { href: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
        { href: '/admin/cars', label: 'Cars', icon: 'cars' },
        { href: '/admin/cars/new', label: 'Add Car', icon: 'add' },
        { href: '/admin/listers', label: 'Staff (Listers)', icon: 'users' },
        { href: '/admin/admins', label: 'Admins', icon: 'shield' },
        { href: '/admin/enquiries', label: 'Enquiries', icon: 'requests', badge: pending > 0 ? pending : undefined },
        { href: '/admin/content', label: 'Website Text', icon: 'content' },
        { href: '/admin/catalog', label: 'Makes & Models', icon: 'catalog' },
        { href: '/admin/reviews', label: 'Google Reviews', icon: 'reviews' },
        { href: '/admin/profile', label: 'My Profile', icon: 'profile' },
      ]}
      user={{ name: profile.full_name || profile.email, email: profile.email }}
      signOutRedirect="/admin/login"
    >
      {children}
    </PortalShell>
  );
}
