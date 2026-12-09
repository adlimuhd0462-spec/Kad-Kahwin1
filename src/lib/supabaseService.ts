import { RealtimeChannel } from '@supabase/supabase-js';
import { DEFAULT_WEDDING_DATA, RsvpWish, WeddingData } from '../types/wedding';
import { supabase } from './supabase';

export interface SupabaseInvitationRow {
  slug: string;
  config: Partial<WeddingData>;
  updated_at?: string;
}

export interface SupabaseRsvpRow {
  id: string | number;
  invitation_slug: string;
  guest_name: string;
  attending: boolean;
  guest_count: number;
  message?: string | null;
  wish?: string | null;
  approved?: boolean | null;
  created_at?: string;
}

export const SUPABASE_SETUP_SQL = `-- Run this in your Supabase SQL Editor to enable invitations & real-time RSVPs
CREATE TABLE IF NOT EXISTS public.invitations (
  slug TEXT PRIMARY KEY,
  config JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rsvps (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  invitation_slug TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  attending BOOLEAN NOT NULL DEFAULT TRUE,
  guest_count INTEGER NOT NULL DEFAULT 1,
  message TEXT NOT NULL DEFAULT '',
  approved BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS rsvps_invitation_slug_idx ON public.rsvps (invitation_slug);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.invitations TO anon, authenticated;
GRANT SELECT, INSERT ON public.rsvps TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read invitations" ON public.invitations;
CREATE POLICY "Public read invitations" ON public.invitations
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public upsert invitations" ON public.invitations;
CREATE POLICY "Public upsert invitations" ON public.invitations
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update invitations" ON public.invitations;
CREATE POLICY "Public update invitations" ON public.invitations
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read rsvps" ON public.rsvps;
CREATE POLICY "Public read rsvps" ON public.rsvps
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert rsvps" ON public.rsvps;
CREATE POLICY "Public insert rsvps" ON public.rsvps
  FOR INSERT TO anon, authenticated WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.rsvps;`;

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

export function mapRsvpRowToWish(row: SupabaseRsvpRow): RsvpWish {
  const attending = Boolean(row.attending);
  return {
    id: String(row.id),
    guestName: row.guest_name || 'Guest',
    status: attending ? 'attending' : 'declined',
    guestCount: attending ? Math.max(1, Number(row.guest_count) || 1) : 0,
    message: row.message ?? row.wish ?? '',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export async function fetchInvitationBySlug(slug: string): Promise<{
  data: WeddingData | null;
  error: string | null;
}> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return { data: null, error: null };

  try {
    const { data, error } = await supabase
      .from('invitations')
      .select('config')
      .eq('slug', cleanSlug)
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    if (!data || !data.config) {
      return { data: null, error: null };
    }

    const parsedConfig =
      typeof data.config === 'string'
        ? (JSON.parse(data.config) as Partial<WeddingData>)
        : (data.config as Partial<WeddingData>);

    return {
      data: {
        ...DEFAULT_WEDDING_DATA,
        ...parsedConfig,
        schedule: Array.isArray(parsedConfig.schedule)
          ? parsedConfig.schedule
          : DEFAULT_WEDDING_DATA.schedule,
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to load invitation',
    };
  }
}

export async function upsertInvitation(
  slug: string,
  config: WeddingData,
): Promise<{ ok: boolean; error: string | null; isPermissionError: boolean }> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) {
    return {
      ok: false,
      error: 'Please enter a valid Couple URL Slug (letters, numbers, and hyphens).',
      isPermissionError: false,
    };
  }

  const { error } = await supabase.from('invitations').upsert(
    {
      slug: cleanSlug,
      config,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'slug' },
  );

  if (error) {
    const isPerm =
      error.code === '42501' ||
      error.message.toLowerCase().includes('permission denied') ||
      error.message.toLowerCase().includes('row-level security');
    return { ok: false, error: error.message, isPermissionError: isPerm };
  }

  return { ok: true, error: null, isPermissionError: false };
}

export async function fetchApprovedWishes(slug: string): Promise<{
  wishes: RsvpWish[];
  error: string | null;
}> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return { wishes: [], error: null };

  const { data, error } = await supabase
    .from('rsvps')
    .select('*')
    .eq('invitation_slug', cleanSlug)
    .order('created_at', { ascending: false });

  if (error) {
    return { wishes: [], error: error.message };
  }

  return {
    wishes: ((data as SupabaseRsvpRow[]) || [])
      .filter((row) => row.approved !== false)
      .map(mapRsvpRowToWish),
    error: null,
  };
}

export async function fetchAllRsvpsForCouple(slug: string): Promise<{
  wishes: RsvpWish[];
  error: string | null;
  isPermissionError: boolean;
}> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) {
    return { wishes: [], error: null, isPermissionError: false };
  }

  const { data, error } = await supabase
    .from('rsvps')
    .select('*')
    .eq('invitation_slug', cleanSlug)
    .order('created_at', { ascending: false });

  if (error) {
    const isPerm =
      error.code === '42501' ||
      error.message.toLowerCase().includes('permission denied');
    return { wishes: [], error: error.message, isPermissionError: isPerm };
  }

  return {
    wishes: ((data as SupabaseRsvpRow[]) || []).map(mapRsvpRowToWish),
    error: null,
    isPermissionError: false,
  };
}

export async function submitRsvpToSupabase(
  slug: string,
  input: {
    guestName: string;
    status: 'attending' | 'declined';
    guestCount: number;
    message: string;
  },
): Promise<{ wish: RsvpWish | null; error: string | null }> {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  const attending = input.status === 'attending';
  const count = attending ? Math.min(10, Math.max(1, Math.round(input.guestCount))) : 0;

  const basePayload = {
    invitation_slug: cleanSlug,
    guest_name: input.guestName.trim().slice(0, 120),
    attending,
    guest_count: count,
    message: input.message.trim().slice(0, 800),
  };

  let { data, error } = await supabase
    .from('rsvps')
    .insert({ ...basePayload, approved: true })
    .select('*')
    .single();

  if (error && error.message.toLowerCase().includes('approved')) {
    const retry = await supabase
      .from('rsvps')
      .insert(basePayload)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return { wish: null, error: error.message };
  }

  return {
    wish: mapRsvpRowToWish(data as SupabaseRsvpRow),
    error: null,
  };
}

export function subscribeToRsvps(
  slug: string,
  onInsertOrUpdate: () => void,
): () => void {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return () => {};

  const channel: RealtimeChannel = supabase
    .channel(`rsvps-${cleanSlug}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'rsvps',
        filter: `invitation_slug=eq.${cleanSlug}`,
      },
      () => {
        onInsertOrUpdate();
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export function buildShortGuestUrl(slug: string): string {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  return `${window.location.origin}/?c=${encodeURIComponent(cleanSlug)}`;
}

export function buildCoupleRsvpDashboardUrl(slug: string): string {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  return `${window.location.origin}/?c=${encodeURIComponent(cleanSlug)}&rsvp=true`;
}
