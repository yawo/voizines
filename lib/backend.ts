import { supabase } from './supabase';
import type { Profile } from './profile';

// Real backend CRUD (migration 20270101210000_real_features.sql).
// Everything is scoped to the signed-in user's circle; RLS enforces it
// server-side. No mock data anywhere in this module.

export type Circle = {
  id: string;
  name: string;
  neighbourhood: string;
  invite_code: string;
  created_by: string;
  created_at: string;
};

export type CircleMember = {
  circle_id: string;
  user_id: string;
  role: 'host' | 'member';
  joined_at: string;
  profile: Profile | null;
};

export type Ritual = {
  id: string;
  circle_id: string;
  created_by: string;
  title: string;
  when_label: string;
  starts_at: string | null;
  meeting_point: string;
  duration_label: string | null;
  plan_b: string | null;
  note: string | null;
  created_at: string;
};

export type Rsvp = {
  ritual_id: string;
  user_id: string;
  status: 'yes' | 'no';
  felt: 'oui' | 'un_peu' | 'pas_cette_fois' | null;
};

export type Atelier = {
  id: string;
  circle_id: string;
  created_by: string;
  title: string;
  when_label: string;
  starts_at: string | null;
  place: string;
  price_label: string | null;
  capacity: number | null;
  note: string | null;
  created_at: string;
};

export type Booking = {
  atelier_id: string;
  user_id: string;
  status: 'booked' | 'cancelled';
};

export type HelpPost = {
  id: string;
  circle_id: string;
  author_id: string;
  kind: 'need' | 'offer';
  category: string;
  body: string;
  before_label: string | null;
  status: 'open' | 'closed';
  expires_at: string;
  created_at: string;
};

export type HelpResponse = {
  id: string;
  help_post_id: string;
  responder_id: string;
  message: string | null;
  status: 'offered' | 'accepted' | 'done' | 'withdrawn';
  created_at: string;
};

export type Thanks = {
  id: string;
  circle_id: string;
  from_user: string;
  to_user: string;
  help_post_id: string | null;
  message: string;
  created_at: string;
};

function db() {
  if (!supabase) throw new Error('Supabase non configuré.');
  return supabase;
}

async function currentUserId(): Promise<string> {
  const { data, error } = await db().auth.getUser();
  if (error || !data.user) throw new Error('Connecte-toi pour continuer.');
  return data.user.id;
}

// ---- Circles ---------------------------------------------------------------

export async function fetchMyCircle(): Promise<Circle | null> {
  const userId = await currentUserId();
  const { data: memberships, error } = await db()
    .from('circle_members')
    .select('circle_id, joined_at')
    .eq('user_id', userId)
    .order('joined_at', { ascending: true })
    .limit(1);
  if (error) throw error;
  const circleId = memberships?.[0]?.circle_id;
  if (!circleId) return null;
  const { data, error: circleError } = await db()
    .from('circles')
    .select('*')
    .eq('id', circleId)
    .maybeSingle();
  if (circleError) throw circleError;
  return (data as Circle | null) ?? null;
}

export async function createCircle(
  name: string,
  neighbourhood: string
): Promise<Circle> {
  const { data, error } = await db().rpc('create_circle', {
    p_name: name.trim(),
    p_neighbourhood: neighbourhood.trim(),
  });
  if (error) throw error;
  return data as Circle;
}

export async function joinCircleByCode(code: string): Promise<Circle> {
  const { data, error } = await db().rpc('join_circle_by_code', {
    p_code: code.trim().toUpperCase(),
  });
  if (error) {
    throw new Error(
      /not found/i.test(error.message)
        ? 'Ce code d’invitation ne correspond à aucun cercle.'
        : error.message
    );
  }
  return data as Circle;
}

export async function fetchCircleMembers(
  circleId: string
): Promise<CircleMember[]> {
  const { data, error } = await db()
    .from('circle_members')
    .select('circle_id, user_id, role, joined_at')
    .eq('circle_id', circleId)
    .order('joined_at', { ascending: true });
  if (error) throw error;
  const rows = (data ?? []) as Omit<CircleMember, 'profile'>[];
  if (!rows.length) return [];
  const { data: profiles } = await db()
    .from('profiles')
    .select('*')
    .in(
      'id',
      rows.map((r) => r.user_id)
    );
  const byId = new Map(
    ((profiles ?? []) as Profile[]).map((p) => [p.id, p])
  );
  return rows.map((r) => ({ ...r, profile: byId.get(r.user_id) ?? null }));
}

// ---- Rituals + RSVP --------------------------------------------------------

export async function fetchRituals(circleId: string): Promise<Ritual[]> {
  const { data, error } = await db()
    .from('rituals')
    .select('*')
    .eq('circle_id', circleId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Ritual[];
}

export async function createRitual(input: {
  circleId: string;
  title: string;
  whenLabel: string;
  meetingPoint: string;
  note?: string;
}): Promise<Ritual> {
  const userId = await currentUserId();
  const { data, error } = await db()
    .from('rituals')
    .insert({
      circle_id: input.circleId,
      created_by: userId,
      title: input.title.trim(),
      when_label: input.whenLabel.trim(),
      meeting_point: input.meetingPoint.trim(),
      note: input.note?.trim() || null,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as Ritual;
}

export async function fetchRsvps(ritualIds: string[]): Promise<Rsvp[]> {
  if (!ritualIds.length) return [];
  const { data, error } = await db()
    .from('rsvps')
    .select('*')
    .in('ritual_id', ritualIds);
  if (error) throw error;
  return (data ?? []) as Rsvp[];
}

export async function setRsvp(
  ritualId: string,
  status: 'yes' | 'no',
  felt?: Rsvp['felt']
): Promise<void> {
  const userId = await currentUserId();
  const { error } = await db()
    .from('rsvps')
    .upsert(
      {
        ritual_id: ritualId,
        user_id: userId,
        status,
        ...(felt !== undefined ? { felt } : {}),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'ritual_id,user_id' }
    );
  if (error) throw error;
}

// ---- Ateliers + bookings ---------------------------------------------------

export async function fetchAteliers(circleId: string): Promise<Atelier[]> {
  const { data, error } = await db()
    .from('ateliers')
    .select('*')
    .eq('circle_id', circleId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Atelier[];
}

export async function createAtelier(input: {
  circleId: string;
  title: string;
  whenLabel: string;
  place: string;
  priceLabel?: string;
  capacity?: number | null;
  note?: string;
}): Promise<Atelier> {
  const userId = await currentUserId();
  const { data, error } = await db()
    .from('ateliers')
    .insert({
      circle_id: input.circleId,
      created_by: userId,
      title: input.title.trim(),
      when_label: input.whenLabel.trim(),
      place: input.place.trim(),
      price_label: input.priceLabel?.trim() || null,
      capacity: input.capacity ?? null,
      note: input.note?.trim() || null,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as Atelier;
}

export async function fetchBookings(atelierIds: string[]): Promise<Booking[]> {
  if (!atelierIds.length) return [];
  const { data, error } = await db()
    .from('bookings')
    .select('*')
    .in('atelier_id', atelierIds);
  if (error) throw error;
  return (data ?? []) as Booking[];
}

export async function setBooking(
  atelierId: string,
  status: 'booked' | 'cancelled'
): Promise<void> {
  const userId = await currentUserId();
  const { error } = await db()
    .from('bookings')
    .upsert(
      {
        atelier_id: atelierId,
        user_id: userId,
        status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'atelier_id,user_id' }
    );
  if (error) throw error;
}

// ---- Entraide --------------------------------------------------------------

export async function fetchHelpPosts(circleId: string): Promise<HelpPost[]> {
  const { data, error } = await db()
    .from('help_posts')
    .select('*')
    .eq('circle_id', circleId)
    .eq('status', 'open')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as HelpPost[];
}

export async function createHelpPost(input: {
  circleId: string;
  kind: 'need' | 'offer';
  category: string;
  body: string;
  beforeLabel?: string;
}): Promise<HelpPost> {
  const userId = await currentUserId();
  const { data, error } = await db()
    .from('help_posts')
    .insert({
      circle_id: input.circleId,
      author_id: userId,
      kind: input.kind,
      category: input.category,
      body: input.body.trim(),
      before_label: input.beforeLabel?.trim() || null,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as HelpPost;
}

export async function closeHelpPost(postId: string): Promise<void> {
  const { error } = await db()
    .from('help_posts')
    .update({ status: 'closed' })
    .eq('id', postId);
  if (error) throw error;
}

export async function fetchHelpResponses(
  postIds: string[]
): Promise<HelpResponse[]> {
  if (!postIds.length) return [];
  const { data, error } = await db()
    .from('help_responses')
    .select('*')
    .in('help_post_id', postIds)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as HelpResponse[];
}

export async function respondToHelp(
  postId: string,
  message?: string
): Promise<void> {
  const userId = await currentUserId();
  const { error } = await db()
    .from('help_responses')
    .upsert(
      {
        help_post_id: postId,
        responder_id: userId,
        message: message?.trim() || null,
        status: 'offered',
      },
      { onConflict: 'help_post_id,responder_id' }
    );
  if (error) throw error;
}

// ---- Thanks / reports / blocks --------------------------------------------

export async function fetchThanks(circleId: string): Promise<Thanks[]> {
  const { data, error } = await db()
    .from('thanks')
    .select('*')
    .eq('circle_id', circleId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as Thanks[];
}

export async function sendThanks(input: {
  circleId: string;
  toUser: string;
  message: string;
  helpPostId?: string;
}): Promise<void> {
  const userId = await currentUserId();
  const { error } = await db().from('thanks').insert({
    circle_id: input.circleId,
    from_user: userId,
    to_user: input.toUser,
    message: input.message.trim(),
    help_post_id: input.helpPostId ?? null,
  });
  if (error) throw error;
}

export async function reportUser(input: {
  reportedUserId?: string;
  contextType: string;
  contextId?: string;
  reason: string;
}): Promise<void> {
  const userId = await currentUserId();
  const { error } = await db().from('reports').insert({
    reporter_id: userId,
    reported_user_id: input.reportedUserId ?? null,
    context_type: input.contextType,
    context_id: input.contextId ?? null,
    reason: input.reason.trim(),
  });
  if (error) throw error;
}

export async function blockUser(blockedId: string): Promise<void> {
  const userId = await currentUserId();
  const { error } = await db()
    .from('blocks')
    .upsert(
      { blocker_id: userId, blocked_id: blockedId },
      { onConflict: 'blocker_id,blocked_id' }
    );
  if (error) throw error;
}

export async function fetchBlockedIds(): Promise<string[]> {
  const userId = await currentUserId();
  const { data, error } = await db()
    .from('blocks')
    .select('blocked_id')
    .eq('blocker_id', userId);
  if (error) throw error;
  return (data ?? []).map((r) => r.blocked_id as string);
}

// ---- Admin (honest: only what RLS lets this account read) ------------------

export type AdminStats = {
  circles: number | null;
  members: number | null;
  rituals: number | null;
  rsvpYes: number | null;
  ateliers: number | null;
  helpOpen: number | null;
  thanks: number | null;
  waitlist: number | null;
  profiles: number | null;
};

async function countRows(
  table: string,
  apply?: (q: ReturnType<typeof countQuery>) => ReturnType<typeof countQuery>
): Promise<number | null> {
  try {
    let query = countQuery(table);
    if (apply) query = apply(query);
    const { count, error } = await query;
    if (error) return null;
    return count ?? 0;
  } catch {
    return null;
  }
}

function countQuery(table: string) {
  return db().from(table).select('*', { count: 'exact', head: true });
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const [circles, members, rituals, rsvpYes, ateliers, helpOpen, thanks, waitlist, profiles] =
    await Promise.all([
      countRows('circles'),
      countRows('circle_members'),
      countRows('rituals'),
      countRows('rsvps', (q) => q.eq('status', 'yes')),
      countRows('ateliers'),
      countRows('help_posts', (q) => q.eq('status', 'open')),
      countRows('thanks'),
      countRows('waitlist'),
      countRows('profiles'),
    ]);
  return { circles, members, rituals, rsvpYes, ateliers, helpOpen, thanks, waitlist, profiles };
}

export async function fetchVisibleCircles(): Promise<Circle[]> {
  const { data, error } = await db()
    .from('circles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as Circle[];
}
