import 'server-only';
import { CAR_SELECT } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { cacheRequest } from '@/lib/server-cache';
import type { CarWithRelations } from '@/types/database';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One car with its images, make and model. Drafts and unknown ids return null. Shared by the car page and the photos page. */
export const getCar = cacheRequest(async (id: string): Promise<CarWithRelations | null> => {
  if (!UUID.test(id)) return null;
  const supabase = createClient();
  // RLS only returns published/sold cars of active staff, so drafts come back empty.
  const { data, error } = await supabase.from('cars').select(CAR_SELECT).eq('id', id).maybeSingle();
  if (error || !data) return null;
  const car = data as unknown as CarWithRelations;
  if (car.status === 'draft') return null;
  return car;
});
