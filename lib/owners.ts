/** Car owners can be listers (staff) or admins. Admins are labelled so they stand out. */
export type OwnerRow = { id: string; full_name: string; email: string; role: 'admin' | 'lister'; is_active?: boolean };

export function toOwnerOptions<T extends OwnerRow>(rows: T[], meId?: string) {
  return rows
    .map((r) => ({
      ...r,
      full_name: r.role === 'admin' ? `${r.full_name || r.email} (Admin)` : r.full_name,
    }))
    .sort((a, b) => {
      if (a.id === meId) return -1;
      if (b.id === meId) return 1;
      if (a.role !== b.role) return a.role === 'admin' ? -1 : 1;
      return (a.full_name || a.email).localeCompare(b.full_name || b.email);
    });
}
