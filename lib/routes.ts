// Member area: requires a Supabase session (see lib/auth.tsx).
// Public routes stay open: onboarding (index), connexion, attente
// (circle forming / waitlist), charte.
// Admin screens require auth here; an admin role check comes with
// profiles/admin slice, auth alone is not authorization for admin data.
export const PROTECTED_ROUTES = [
  'cercle',
  'rituel',
  'entraide',
  'atelier',
  'lieux',
  'profil',
  'hote',
  'reglages',
  'admin',
  'admin-attente',
  'admin-cercles',
  'admin-metriques',
] as const;

export function isProtectedRoute(segment: string | undefined): boolean {
  return (
    segment !== undefined &&
    (PROTECTED_ROUTES as readonly string[]).includes(segment)
  );
}
