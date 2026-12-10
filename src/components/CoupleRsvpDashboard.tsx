import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { THEME_PRESETS, ThemePalette } from '../data/themes';
import { RsvpWish, WeddingData } from '../types/wedding';
import {
  deleteRsvpById,
  fetchAllRsvpsForCouple,
  normalizeSlug,
  subscribeToRsvps,
  SUPABASE_SETUP_SQL,
} from '../lib/supabaseService';

interface CoupleRsvpDashboardProps {
  slug: string;
  data?: WeddingData | null;
  fallbackWishes?: RsvpWish[] | null;
  theme?: ThemePalette | null;
  onRsvpDeleted?: (deletedId: string) => void;
  onBackToInvitation: () => void;
}

type StatusFilter = 'all' | 'attending' | 'declined';

function sanitizeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function formatShortDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'Recent';
  return dt.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function CoupleRsvpDashboard({
  slug,
  data,
  fallbackWishes,
  theme,
  onRsvpDeleted,
  onBackToInvitation,
}: CoupleRsvpDashboardProps) {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  const safeTheme = theme ?? THEME_PRESETS.champagne;
  const initialSafeWishes = Array.isArray(fallbackWishes) ? fallbackWishes : [];

  const [rows, setRows] = useState<RsvpWish[]>(initialSafeWishes);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [isPermissionError, setIsPermissionError] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const loadRsvps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAllRsvpsForCouple(cleanSlug);
      if (res.error) {
        setDbError(res.error);
        setIsPermissionError(res.isPermissionError);
      } else {
        setDbError(null);
        setIsPermissionError(false);
        setRows(Array.isArray(res.wishes) ? res.wishes : []);
      }
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to load RSVP responses.');
      setIsPermissionError(false);
    } finally {
      setLoading(false);
    }
  }, [cleanSlug]);

  useEffect(() => {
    void loadRsvps();
    const unsubscribe = subscribeToRsvps(cleanSlug, () => {
      void loadRsvps();
    });
    return unsubscribe;
  }, [cleanSlug, loadRsvps]);

  const safeRows = useMemo(() => (Array.isArray(rows) ? rows : []), [rows]);

  const stats = useMemo(() => {
    const attendingRows = safeRows.filter((r) => r?.status === 'attending');
    const declinedRows = safeRows.filter((r) => r?.status === 'declined');
    const confirmedPax = attendingRows.reduce((sum, r) => {
      const pax = Number(r?.guestCount ?? 1);
      return sum + (Number.isFinite(pax) && pax > 0 ? pax : 1);
    }, 0);
    return {
      confirmedPax,
      attendingParties: attendingRows.length,
      declinedCount: declinedRows.length,
      totalResponses: safeRows.length,
    };
  }, [safeRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return safeRows.filter((r) => {
      if (!r) return false;
      if (filter !== 'all' && r.status !== filter) return false;
      if (!q) return true;
      const guestName = String(r.guestName ?? '').toLowerCase();
      const message = String(r.message ?? '').toLowerCase();
      return guestName.includes(q) || message.includes(q);
    });
  }, [safeRows, filter, searchQuery]);

  const handleConfirmDelete = async (row: RsvpWish) => {
    if (deletingId) return;
    setDeletingId(row.id);
    setDbError(null);
    setIsPermissionError(false);

    const res = await deleteRsvpById(row.id);
    setDeletingId(null);

    if (!res.ok) {
      setDbError(res.error || 'Could not remove RSVP entry.');
      setIsPermissionError(res.isPermissionError);
      setConfirmDeleteId(null);
      return;
    }

    setConfirmDeleteId(null);
    setRows((prev) => prev.filter((item) => item.id !== row.id));
    onRsvpDeleted?.(row.id);
  };

  const handleExportCsv = () => {
    const headers = ['Guest Name', 'Status', 'Pax Count', 'Wish / Message', 'Submitted At'];
    const csvLines = [
      headers.map(sanitizeCsvCell).join(','),
      ...filteredRows.map((row) =>
        [
          String(row?.guestName ?? 'Guest'),
          row?.status === 'attending' ? 'Attending' : 'Declined',
          row?.status === 'attending' ? Number(row?.guestCount ?? 1) || 1 : 0,
          String(row?.message ?? ''),
          String(row?.createdAt ?? ''),
        ]
          .map(sanitizeCsvCell)
          .join(','),
      ),
    ];

    const blob = new Blob([csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${cleanSlug}-rsvp-list.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setSqlCopied(true);
      window.setTimeout(() => setSqlCopied(false), 3000);
    } catch {
      setSqlCopied(false);
    }
  };

  const brideLabel = data?.brideNickname?.trim();
  const groomLabel = data?.groomNickname?.trim();
  const coupleHeading =
    brideLabel && groomLabel ? `${brideLabel} & ${groomLabel}` : cleanSlug;

  const backHref =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/kad-jemputan-')
      ? window.location.pathname
      : `/?c=${encodeURIComponent(cleanSlug)}`;

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] text-stone-800">
      <div className="mx-auto w-full max-w-[540px] px-4 py-6 sm:px-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-4">
          <a
            href={backHref}
            onClick={(e) => {
              e.preventDefault();
              onBackToInvitation();
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-200/60"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Back to Invitation</span>
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadRsvps()}
              aria-label="Refresh RSVP list"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition-colors hover:bg-stone-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRows.length === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition-transform active:scale-[0.98] disabled:opacity-45"
              style={{ backgroundColor: safeTheme.accent, color: safeTheme.accentInk }}
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">Export CSV</span>
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="mt-6">
          <p className="text-[11px] font-medium tracking-[0.18em] text-stone-500 uppercase">
            Couple&apos;s Live RSVP Report
          </p>
          <h1 className="mt-1 font-serif-editorial text-3xl font-medium text-stone-900">
            {coupleHeading}
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Invitation slug: <span className="font-medium text-stone-700">{cleanSlug}</span>
          </p>
        </div>

        {/* Supabase Error Alert Box */}
        {dbError ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-rose-950">
                  Supabase request could not complete
                </p>
                <p className="mt-1 break-words font-mono text-[11px] text-rose-800">
                  {dbError}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void loadRsvps()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-rose-300 bg-white px-3 text-xs font-medium text-rose-900 hover:bg-rose-100/60"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry</span>
                  </button>
                  {isPermissionError ? (
                    <button
                      type="button"
                      onClick={handleCopySql}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-rose-300 bg-white px-3 text-xs font-medium text-rose-900 hover:bg-rose-100/60"
                    >
                      {sqlCopied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{sqlCopied ? 'Setup SQL Copied' : 'Copy Supabase Setup SQL'}</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Summary Cards */}
        <div className="mt-6 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-stone-200 bg-white px-3 py-4 text-center shadow-2xs">
            <p
              className="font-serif-editorial text-3xl font-semibold tabular-nums"
              style={{ color: safeTheme.accent }}
            >
              {stats.confirmedPax}
            </p>
            <p className="mt-1 text-[11px] font-medium text-stone-800">
              Total Confirmed Pax
            </p>
            <p className="text-[10px] text-stone-500 tabular-nums">
              {stats.attendingParties} {stats.attendingParties === 1 ? 'party' : 'parties'}
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white px-3 py-4 text-center shadow-2xs">
            <p className="font-serif-editorial text-3xl font-semibold text-stone-900 tabular-nums">
              {stats.declinedCount}
            </p>
            <p className="mt-1 text-[11px] font-medium text-stone-800">
              Total Declined
            </p>
            <p className="text-[10px] text-stone-500">Unable to attend</p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white px-3 py-4 text-center shadow-2xs">
            <p className="font-serif-editorial text-3xl font-semibold text-stone-900 tabular-nums">
              {stats.totalResponses}
            </p>
            <p className="mt-1 text-[11px] font-medium text-stone-800">
              Total Responses
            </p>
            <p className="text-[10px] text-stone-500">Live count</p>
          </div>
        </div>

        {/* Search & Status Filter */}
        <div className="mt-5 space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest name or wish..."
              aria-label="Search guest name or wish"
              className="min-h-[44px] w-full rounded-lg border border-stone-200 bg-white pr-3.5 pl-10 text-sm text-stone-800 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-lg bg-stone-200/70 p-1">
            {(['all', 'attending', 'declined'] as StatusFilter[]).map((tab) => {
              const active = filter === tab;
              const label =
                tab === 'all' ? 'All' : tab === 'attending' ? 'Attending' : 'Declined';
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`min-h-[38px] rounded-md px-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-stone-900 shadow-2xs'
                      : 'bg-transparent text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Guest List */}
        <div className="mt-5 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {loading && safeRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-12 text-center">
              <div
                className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
                style={{ borderColor: safeTheme.accent, borderTopColor: 'transparent' }}
              />
              <p className="text-xs font-medium text-stone-500">
                Loading RSVP responses...
              </p>
            </div>
          ) : filteredRows.length === 0 ? (
            <p className="px-4 py-10 text-center text-xs text-stone-500">
              {safeRows.length === 0
                ? 'No RSVP responses received for this invitation yet.'
                : 'No RSVP responses match your search filter.'}
            </p>
          ) : (
            filteredRows.map((row) => {
              const isConfirming = confirmDeleteId === row.id;
              const isDeleting = deletingId === row.id;
              return (
                <article key={row.id} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="truncate font-serif-editorial text-lg font-medium text-stone-900">
                          {row.guestName || 'Guest'}
                        </h2>
                        <span
                          className="shrink-0 text-xs font-semibold tabular-nums"
                          style={{
                            color: row.status === 'attending' ? safeTheme.accent : '#78716C',
                          }}
                        >
                          {row.status === 'attending' ? `${row.guestCount || 1} pax` : '0 pax'}
                        </span>
                      </div>

                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500">
                        <span
                          style={{
                            color: row.status === 'attending' ? safeTheme.accent : '#78716C',
                          }}
                        >
                          {row.status === 'attending' ? 'Attending' : 'Declined'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortDate(row.createdAt)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() =>
                        setConfirmDeleteId((prev) => (prev === row.id ? null : row.id))
                      }
                      aria-label={`Delete ${row.guestName || 'Guest'} from RSVP list`}
                      title="Delete"
                      className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-4 w-4 animate-spin text-rose-700" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {row.message ? (
                    <p className="mt-2 text-sm leading-relaxed text-stone-700">
                      {row.message}
                    </p>
                  ) : null}

                  {isConfirming ? (
                    <div
                      role="alertdialog"
                      aria-label={`Confirm removing ${row.guestName || 'Guest'}`}
                      className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5"
                    >
                      <span className="text-xs font-medium text-rose-900">
                        Remove {row.guestName || 'Guest'} from the RSVP list?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[34px] rounded-md border border-stone-200 bg-white px-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => void handleConfirmDelete(row)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-rose-700 px-2.5 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-65"
                        >
                          {isDeleting ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              <span>Removing...</span>
                            </>
                          ) : (
                            <span>Remove</span>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
