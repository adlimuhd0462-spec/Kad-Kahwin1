import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, RefreshCw, Search } from 'lucide-react';
import { ThemePalette } from '../data/themes';
import { RsvpWish, WeddingData } from '../types/wedding';
import {
  fetchAllRsvpsForCouple,
  normalizeSlug,
  subscribeToRsvps,
  SUPABASE_SETUP_SQL,
} from '../lib/supabaseService';

interface CoupleRsvpDashboardProps {
  slug: string;
  data: WeddingData;
  fallbackWishes: RsvpWish[];
  theme: ThemePalette;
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
  onBackToInvitation,
}: CoupleRsvpDashboardProps) {
  const cleanSlug = normalizeSlug(slug) || 'amira-hakim';
  const [rows, setRows] = useState<RsvpWish[]>(fallbackWishes);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [isPermissionError, setIsPermissionError] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const loadRsvps = useCallback(async () => {
    setLoading(true);
    const res = await fetchAllRsvpsForCouple(cleanSlug);
    if (res.error) {
      setDbError(res.error);
      setIsPermissionError(res.isPermissionError);
    } else {
      setDbError(null);
      setIsPermissionError(false);
      setRows(res.wishes);
    }
    setLoading(false);
  }, [cleanSlug]);

  useEffect(() => {
    void loadRsvps();
    const unsubscribe = subscribeToRsvps(cleanSlug, () => {
      void loadRsvps();
    });
    return unsubscribe;
  }, [cleanSlug, loadRsvps]);

  const stats = useMemo(() => {
    const attendingRows = rows.filter((r) => r.status === 'attending');
    const declinedRows = rows.filter((r) => r.status === 'declined');
    const confirmedPax = attendingRows.reduce((sum, r) => sum + (r.guestCount || 1), 0);
    return {
      confirmedPax,
      attendingParties: attendingRows.length,
      declinedCount: declinedRows.length,
      totalResponses: rows.length,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== 'all' && r.status !== filter) return false;
      if (!q) return true;
      return (
        r.guestName.toLowerCase().includes(q) ||
        r.message.toLowerCase().includes(q)
      );
    });
  }, [rows, filter, searchQuery]);

  const handleExportCsv = () => {
    const headers = ['Guest Name', 'Status', 'Pax Count', 'Wish / Message', 'Submitted At'];
    const csvLines = [
      headers.map(sanitizeCsvCell).join(','),
      ...filteredRows.map((row) =>
        [
          row.guestName,
          row.status === 'attending' ? 'Attending' : 'Declined',
          row.status === 'attending' ? row.guestCount : 0,
          row.message,
          row.createdAt,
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

  return (
    <div
      className="min-h-[100dvh] px-5 py-6"
      style={{ backgroundColor: theme.canvasBg, color: theme.inkPrimary }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b pb-4" style={{ borderColor: theme.hairline }}>
        <button
          type="button"
          onClick={onBackToInvitation}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors hover:bg-black/5"
          style={{ color: theme.inkPrimary }}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Invitation</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadRsvps()}
            aria-label="Refresh RSVP list"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors hover:bg-black/5"
            style={{ borderColor: theme.hairline, backgroundColor: theme.elevatedBg, color: theme.inkMuted }}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition-transform active:scale-[0.98] disabled:opacity-45"
            style={{ backgroundColor: theme.accent, color: theme.accentInk }}
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Export CSV</span>
          </button>
        </div>
      </div>

      {/* Title */}
      <div className="mt-6">
        <p className="text-[11px] font-medium tracking-[0.18em] uppercase" style={{ color: theme.inkMuted }}>
          Couple&apos;s Live RSVP Report
        </p>
        <h1 className="mt-1 font-serif-editorial text-3xl font-medium" style={{ color: theme.inkPrimary }}>
          {data.brideNickname} &amp; {data.groomNickname}
        </h1>
        <p className="mt-1 text-xs" style={{ color: theme.inkMuted }}>
          Invitation slug: <span className="font-medium">{cleanSlug}</span>
        </p>
      </div>

      {/* Supabase Permission Warning (only if database setup/RLS is missing) */}
      {dbError ? (
        <div
          className="mt-4 rounded-xl border p-3.5 text-xs"
          style={{
            borderColor: '#E8C5C5',
            backgroundColor: '#FDF4F4',
            color: '#7F2323',
          }}
        >
          <p className="font-medium">
            {isPermissionError
              ? 'Supabase table permissions need to be enabled before live RSVPs can load.'
              : `Could not sync live RSVPs: ${dbError}`}
          </p>
          {isPermissionError ? (
            <button
              type="button"
              onClick={handleCopySql}
              className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-rose-300 bg-white px-3 text-xs font-medium text-rose-800 hover:bg-rose-50"
            >
              {sqlCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{sqlCopied ? 'Setup SQL Copied' : 'Copy Supabase Setup SQL'}</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Summary Stats */}
      <div
        className="mt-6 grid grid-cols-3 divide-x rounded-xl border"
        style={{ backgroundColor: theme.elevatedBg, borderColor: theme.hairline }}
      >
        <div className="px-3 py-4 text-center" style={{ borderColor: theme.hairline }}>
          <p className="font-serif-editorial text-3xl font-semibold tabular-nums" style={{ color: theme.accent }}>
            {stats.confirmedPax}
          </p>
          <p className="mt-1 text-[11px] font-medium" style={{ color: theme.inkPrimary }}>
            Confirmed Pax
          </p>
          <p className="text-[10px] tabular-nums" style={{ color: theme.inkMuted }}>
            {stats.attendingParties} {stats.attendingParties === 1 ? 'party' : 'parties'}
          </p>
        </div>

        <div className="px-3 py-4 text-center" style={{ borderColor: theme.hairline }}>
          <p className="font-serif-editorial text-3xl font-semibold tabular-nums" style={{ color: theme.inkPrimary }}>
            {stats.declinedCount}
          </p>
          <p className="mt-1 text-[11px] font-medium" style={{ color: theme.inkPrimary }}>
            Declined
          </p>
          <p className="text-[10px]" style={{ color: theme.inkMuted }}>
            Unable to attend
          </p>
        </div>

        <div className="px-3 py-4 text-center" style={{ borderColor: theme.hairline }}>
          <p className="font-serif-editorial text-3xl font-semibold tabular-nums" style={{ color: theme.inkPrimary }}>
            {stats.totalResponses}
          </p>
          <p className="mt-1 text-[11px] font-medium" style={{ color: theme.inkPrimary }}>
            Total Replies
          </p>
          <p className="text-[10px]" style={{ color: theme.inkMuted }}>
            Live count
          </p>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="mt-5 space-y-2.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
            style={{ color: theme.inkMuted }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guest name or wish..."
            aria-label="Search guest name or wish"
            className="min-h-[44px] w-full rounded-lg border pr-3.5 pl-10 text-sm focus:outline-none focus-visible:outline-2"
            style={{
              borderColor: theme.hairline,
              backgroundColor: theme.elevatedBg,
              color: theme.inkPrimary,
              outlineColor: theme.accent,
            }}
          />
        </div>

        <div
          className="grid grid-cols-3 gap-1 rounded-lg p-1"
          style={{ backgroundColor: theme.surfaceBg }}
        >
          {(['all', 'attending', 'declined'] as StatusFilter[]).map((tab) => {
            const active = filter === tab;
            const label =
              tab === 'all' ? 'All' : tab === 'attending' ? 'Attending' : 'Declined';
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className="min-h-[38px] rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? theme.elevatedBg : 'transparent',
                  color: active ? theme.inkPrimary : theme.inkMuted,
                  boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Guest List */}
      <div
        className="mt-5 divide-y rounded-xl border"
        style={{ backgroundColor: theme.elevatedBg, borderColor: theme.hairline }}
      >
        {loading && rows.length === 0 ? (
          <p className="px-4 py-10 text-center text-xs" style={{ color: theme.inkMuted }}>
            Loading guest responses...
          </p>
        ) : filteredRows.length === 0 ? (
          <p className="px-4 py-10 text-center text-xs" style={{ color: theme.inkMuted }}>
            No RSVP responses match your search yet.
          </p>
        ) : (
          filteredRows.map((row) => (
            <article key={row.id} className="px-4 py-4" style={{ borderColor: theme.hairline }}>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-serif-editorial text-lg font-medium" style={{ color: theme.inkPrimary }}>
                  {row.guestName}
                </h2>
                <span className="shrink-0 text-xs font-semibold tabular-nums" style={{ color: row.status === 'attending' ? theme.accent : theme.inkMuted }}>
                  {row.status === 'attending' ? `${row.guestCount} pax` : '0 pax'}
                </span>
              </div>

              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: theme.inkMuted }}>
                <span style={{ color: row.status === 'attending' ? theme.accent : theme.inkMuted }}>
                  {row.status === 'attending' ? 'Attending' : 'Declined'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatShortDate(row.createdAt)}</span>
              </div>

              {row.message ? (
                <p className="mt-2 text-sm leading-relaxed" style={{ color: theme.inkPrimary }}>
                  {row.message}
                </p>
              ) : null}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
