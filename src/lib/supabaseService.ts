import { RealtimeChannel } from '@supabase/supabase-js';
import { DEFAULT_WEDDING_DATA, RsvpWish, WeddingData } from '../types/wedding';
import { supabase } from './supabase';

export interface SupabaseInvitationRow {
  slug: string;
  config: Partial<WeddingData>;
  updated_at?: string;
}

export interface SupabaseRsvpRow {
  id?: string | number | null;
  invitation_slug?: string | null;
  guest_name?: string | null;
  name?: string | null;
  attending?: boolean | string | number | null;
  status?: string | null;
  guest_count?: number | string | null;
  pax?: number | string | null;
  message?: string | null;
  wish?: string | null;
  approved?: boolean | null;
  created_at?: string | null;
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
GRANT SELECT, INSERT, DELETE ON public.rsvps TO anon, authenticated;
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

DROP POLICY IF EXISTS "Public delete rsvps" ON public.rsvps;
CREATE POLICY "Public delete rsvps" ON public.rsvps
  FOR DELETE TO anon, authenticated USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.rsvps;`;

export function normalizeSlug(raw: string): string {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

export function mapRsvpRowToWish(row: SupabaseRsvpRow | null | undefined): RsvpWish {
  const safeRow = row && typeof row === 'object' ? row : {};
  const attending =
    safeRow.attending === true ||
    safeRow.attending === 'true' ||
    safeRow.attending === 1 ||
    String(safeRow.status ?? '')
      .trim()
      .toLowerCase() === 'attending';

  const rawName = safeRow.guest_name ?? safeRow.name ?? 'Guest';
  const guestName = String(rawName ?? 'Guest').trim() || 'Guest';

  const rawCount = Number(safeRow.guest_count ?? safeRow.pax ?? 1);
  const safeCount = Number.isFinite(rawCount) && rawCount > 0 ? Math.round(rawCount) : 1;

  const rawWish = safeRow.wish ?? safeRow.message ?? '';
  const message = rawWish == null ? '' : String(rawWish);

  const createdAt = safeRow.created_at
    ? String(safeRow.created_at)
    : new Date().toISOString();

  const id =
    safeRow.id !== null && safeRow.id !== undefined && String(safeRow.id) !== ''
      ? String(safeRow.id)
      : `rsvp-${Math.random().toString(36).slice(2, 10)}`;

  return {
    id,
    guestName,
    status: attending ? 'attending' : 'declined',
    guestCount: attending ? safeCount : 0,
    message,
    createdAt,
  };
}

export async function fetchInvitationBySlug(slug: string): Promise<{
  data: WeddingData | null;
  matchedSlug: string | null;
  error: string | null;
}> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return { data: null, matchedSlug: null, error: null };

  const candidates = cleanSlug.startsWith('kad-jemputan-')
    ? [cleanSlug, cleanSlug.replace(/^kad-jemputan-/, '')].filter(Boolean)
    : [cleanSlug];

  let lastError: string | null = null;

  for (const candidate of candidates) {
    try {
      const { data, error } = await supabase
        .from('invitations')
        .select('config')
        .eq('slug', candidate)
        .single();

      if (error) {
        lastError = error.message;
        continue;
      }

      if (!data || !data.config) {
        continue;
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
        matchedSlug: candidate,
        error: null,
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Failed to load invitation';
    }
  }

  return { data: null, matchedSlug: null, error: lastError };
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

  try {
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
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save invitation',
      isPermissionError: false,
    };
  }
}

export async function fetchApprovedWishes(slug: string): Promise<{
  wishes: RsvpWish[];
  error: string | null;
}> {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return { wishes: [], error: null };

  try {
    const { data, error } = await supabase
      .from('rsvps')
      .select('*')
      .eq('invitation_slug', cleanSlug)
      .order('created_at', { ascending: false });

    if (error) {
      return { wishes: [], error: error.message };
    }

    const safeRows = Array.isArray(data) ? (data as SupabaseRsvpRow[]) : [];
    return {
      wishes: safeRows
        .filter((row) => row && row.approved !== false)
        .map(mapRsvpRowToWish),
      error: null,
    };
  } catch (err) {
    return {
      wishes: [],
      error: err instanceof Error ? err.message : 'Failed to fetch wishes',
    };
  }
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

  try {
    const { data, error } = await supabase
      .from('rsvps')
      .select('*')
      .eq('invitation_slug', cleanSlug)
      .order('created_at', { ascending: false });

    if (error) {
      const msg = error.message || 'Unknown Supabase query error';
      const isPerm =
        error.code === '42501' ||
        msg.toLowerCase().includes('permission denied') ||
        msg.toLowerCase().includes('row-level security');
      return { wishes: [], error: msg, isPermissionError: isPerm };
    }

    const safeRows = Array.isArray(data) ? (data as SupabaseRsvpRow[]) : [];
    return {
      wishes: safeRows.map(mapRsvpRowToWish),
      error: null,
      isPermissionError: false,
    };
  } catch (err) {
    return {
      wishes: [],
      error: err instanceof Error ? err.message : 'Failed to load RSVP responses',
      isPermissionError: false,
    };
  }
}

export async function submitRsvpToSupabase(
  slug: string,
  input: {
    guestName: string;
    status: 'attending' | 'declined';
    guestCount: number;
    message: string;
  },
): Promise<{ wish: RsvpWish | null; error: string | null; isNetworkError: boolean }> {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  const attending = input.status === 'attending';
  const count = attending ? Math.min(10, Math.max(1, Math.round(input.guestCount))) : 0;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      wish: null,
      error: 'You appear to be offline.',
      isNetworkError: true,
    };
  }

  const basePayload = {
    invitation_slug: cleanSlug,
    guest_name: input.guestName.replace(/\s+/g, ' ').trim().slice(0, 120),
    attending,
    guest_count: count,
    message: input.message.trim().slice(0, 800),
  };

  const withTimeout = <T,>(promise: PromiseLike<T>, ms = 12000): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Request timed out on slow connection'));
      }, ms);
      Promise.resolve(promise).then(
        (val) => {
          clearTimeout(timer);
          resolve(val);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        },
      );
    });

  try {
    let { data, error } = await withTimeout(
      supabase
        .from('rsvps')
        .insert({ ...basePayload, approved: true })
        .select('*')
        .single(),
    );

    if (error && error.message.toLowerCase().includes('approved')) {
      const retry = await withTimeout(
        supabase.from('rsvps').insert(basePayload).select('*').single(),
      );
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      const lower = error.message.toLowerCase();
      const isNet =
        lower.includes('fetch') ||
        lower.includes('network') ||
        lower.includes('timed out');
      return { wish: null, error: error.message, isNetworkError: isNet };
    }

    return {
      wish: mapRsvpRowToWish(data as SupabaseRsvpRow),
      error: null,
      isNetworkError: false,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Could not submit RSVP';
    return {
      wish: null,
      error: msg,
      isNetworkError: true,
    };
  }
}

export async function deleteRsvpById(
  id: string,
): Promise<{ ok: boolean; error: string | null; isPermissionError: boolean }> {
  const cleanId = String(id ?? '').trim();
  if (!cleanId) {
    return { ok: false, error: 'Missing RSVP row ID.', isPermissionError: false };
  }

  try {
    const { error } = await supabase.from('rsvps').delete().eq('id', cleanId);

    if (error) {
      const msg = error.message || 'Could not delete RSVP entry.';
      const lower = msg.toLowerCase();
      const isPerm =
        error.code === '42501' ||
        lower.includes('permission denied') ||
        lower.includes('row-level security');
      return { ok: false, error: msg, isPermissionError: isPerm };
    }

    return { ok: true, error: null, isPermissionError: false };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to delete RSVP entry.',
      isPermissionError: false,
    };
  }
}

export function subscribeToRsvps(
  slug: string,
  onInsertOrUpdate: () => void,
): () => void {
  const cleanSlug = normalizeSlug(slug);
  if (!cleanSlug) return () => {};

  try {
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
      try {
        void supabase.removeChannel(channel);
      } catch {
        // Ignore cleanup errors
      }
    };
  } catch {
    return () => {};
  }
}

export const CLIENT_INVITE_BASE_URL = 'https://walimatulurus-digital.vercel.app';

export function buildClientInviteUrl(slug: string): string {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  const pathSlug = cleanSlug.startsWith('kad-jemputan-')
    ? cleanSlug
    : `kad-jemputan-${cleanSlug}`;
  return `${CLIENT_INVITE_BASE_URL}/${encodeURIComponent(pathSlug)}`;
}

export function buildShortGuestUrl(slug: string): string {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  return `${window.location.origin}/?c=${encodeURIComponent(cleanSlug)}`;
}

export function buildCoupleRsvpDashboardUrl(slug: string): string {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  return `${window.location.origin}/?c=${encodeURIComponent(cleanSlug)}&rsvp=true`;
}
