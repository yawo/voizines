import { supabase } from './supabase';
import type { BabyAgeBand } from './profile';

export type WaitlistEntry = {
  first_name: string;
  neighbourhood: string;
  baby_age_band: BabyAgeBand;
  contact: string;
  source?: string;
  invitation_code?: string | null;
};

// public.waitlist is insert-only for anon (RLS): signups can be added,
// never read back from the app.
export async function joinWaitlist(
  entry: WaitlistEntry
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase non configuré.' };
  const { error } = await supabase.from('waitlist').insert({
    first_name: entry.first_name.trim(),
    neighbourhood: entry.neighbourhood,
    baby_age_band: entry.baby_age_band,
    contact: entry.contact.trim(),
    source: entry.source ?? 'app',
    invitation_code: entry.invitation_code?.trim() || null,
    consent_at: new Date().toISOString(),
    status: 'waiting',
    verified: false,
  });
  return { error: error ? error.message : null };
}
