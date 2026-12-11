import type { Metadata } from 'next';
import { requireRole } from '@/lib/auth';
import { PageHeader } from '@/components/ui/PageHeader';
import { PasswordForm, ProfileForm } from '@/components/lister/ProfileForms';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Profile' };

export default async function AdminProfilePage() {
  const { user, profile } = await requireRole('admin');
  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Your name, phone and city are used on the cars you list yourself." />
      <ProfileForm
        userId={user.id}
        email={profile.email}
        initial={{ full_name: profile.full_name ?? '', phone: profile.phone ?? '', city: profile.city ?? '' }}
      />
      <PasswordForm />
    </div>
  );
}
