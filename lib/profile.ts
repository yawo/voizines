import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

export type BabyAgeBand = 'expecting' | '0-3' | '4-6' | '7-12' | '13-18';

export type Profile = {
  id: string;
  first_name: string;
  neighbourhood: string;
  baby_age_band: BabyAgeBand;
  needs: string[];
  offers: string[];
  verification_status: 'pending' | 'verified' | 'suspended';
  created_at: string;
  updated_at: string;
};

export type ProfileDraft = {
  first_name: string;
  neighbourhood: string;
  baby_age_band: BabyAgeBand;
  needs: string[];
  offers: string[];
};

export const AGE_BAND_LABELS: Record<BabyAgeBand, string> = {
  expecting: 'Bébé en route',
  '0-3': 'Bébé de 0 à 3 mois',
  '4-6': 'Bébé de 4 à 6 mois',
  '7-12': 'Bébé de 7 à 12 mois',
  '13-18': 'Bébé de 13 à 18 mois',
};

export function ageBandFromOnboarding(label: string | undefined): BabyAgeBand {
  switch (label) {
    case '0-3 mois':
      return '0-3';
    case '4-6 mois':
      return '4-6';
    case '7-12 mois':
      return '7-12';
    case '13-18 mois':
      return '13-18';
    default:
      return 'expecting';
  }
}

const DRAFT_KEY = 'voisines-profile-draft';

// Onboarding answers collected before login are kept on-device only,
// then saved to the profile right after the email code succeeds.
export async function saveProfileDraft(draft: ProfileDraft): Promise<void> {
  await AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export async function loadProfileDraft(): Promise<ProfileDraft | null> {
  const raw = await AsyncStorage.getItem(DRAFT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ProfileDraft;
  } catch {
    return null;
  }
}

export async function clearProfileDraft(): Promise<void> {
  await AsyncStorage.removeItem(DRAFT_KEY);
}

export async function fetchOwnProfile(
  userId: string
): Promise<Profile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data as Profile | null) ?? null;
}

export async function upsertOwnProfile(
  userId: string,
  draft: ProfileDraft
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase non configuré.' };
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, ...draft }, { onConflict: 'id' });
  return { error: error ? error.message : null };
}
