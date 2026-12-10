import { FormEvent, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Send,
} from 'lucide-react';
import { getSectionMotionConfig, ThemePalette } from '../data/themes';
import { AnimationStyleId, RsvpWish } from '../types/wedding';

interface RsvpAndWishesProps {
  wishes: RsvpWish[];
  onAddWish: (
    wish: Omit<RsvpWish, 'id' | 'createdAt'>,
  ) => Promise<{ ok: boolean; error?: string; isNetworkError?: boolean }>;
  theme: ThemePalette;
  coupleLabel: string;
  animationStyle?: AnimationStyleId;
}

interface ConfirmedReceipt {
  guestName: string;
  status: 'attending' | 'declined';
  guestCount: number;
  message: string;
}

function formatWishDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'Recently';
  return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function RsvpAndWishes({
  wishes,
  onAddWish,
  theme,
  coupleLabel,
  animationStyle,
}: RsvpAndWishesProps) {
  const [guestName, setGuestName] = useState('');
  const [status, setStatus] = useState<'attending' | 'declined'>('attending');
  const [guestCount, setGuestCount] = useState(2);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSlowNetworkError, setIsSlowNetworkError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedReceipt, setConfirmedReceipt] = useState<ConfirmedReceipt | null>(null);
  const submittingRef = useRef(false);

  const safeWishes = useMemo(() => (Array.isArray(wishes) ? wishes : []), [wishes]);

  const attendingTotal = useMemo(
    () =>
      safeWishes
        .filter((w) => w?.status === 'attending')
        .reduce((acc, item) => acc + (Number(item?.guestCount) || 1), 0),
    [safeWishes],
  );

  const submitCurrentRsvp = async () => {
    if (submittingRef.current || isSubmitting) return;

    const normalizedName = guestName.replace(/\s+/g, ' ').trim();
    const trimmedMsg = message.trim();

    if (
      normalizedName.length < 2 ||
      !/[a-zA-Z0-9\u00C0-\u024F]/.test(normalizedName)
    ) {
      setError('Please enter a valid full name (at least 2 characters).');
      setIsSlowNetworkError(false);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setError('');
    setIsSlowNetworkError(false);

    const payload: Omit<RsvpWish, 'id' | 'createdAt'> = {
      guestName: normalizedName,
      status,
      guestCount: status === 'attending' ? guestCount : 0,
      message: trimmedMsg,
    };

    try {
      const result = await onAddWish(payload);

      if (!result.ok) {
        const errMsg = result.error || '';
        const lower = errMsg.toLowerCase();
        const looksSlow =
          Boolean(result.isNetworkError) ||
          lower.includes('timed out') ||
          lower.includes('fetch') ||
          lower.includes('network') ||
          lower.includes('offline');

        setIsSlowNetworkError(looksSlow);
        setError(
          looksSlow
            ? 'Connection slow — tap to retry'
            : errMsg || 'Could not save your RSVP right now. Please tap to retry.',
        );
        return;
      }

      setConfirmedReceipt({
        guestName: payload.guestName,
        status: payload.status,
        guestCount: payload.guestCount,
        message: payload.message,
      });
      setGuestName('');
      setMessage('');
      setGuestCount(2);
      setStatus('attending');
    } catch {
      setIsSlowNetworkError(true);
      setError('Connection slow — tap to retry');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitCurrentRsvp();
  };

  const reveal = getSectionMotionConfig(animationStyle);

  return (
    <motion.section
      initial={reveal.initial}
      whileInView={reveal.visible}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="px-10 py-10 sm:px-11"
      style={{ backgroundColor: theme.surfaceBg }}
    >
      <div className="text-center">
        <p
          className="text-[11px] font-medium tracking-[0.2em] uppercase"
          style={{ color: theme.inkMuted }}
        >
          Kindly Reply
        </p>
        <h3
          className="mt-2 font-serif-editorial text-3xl font-medium text-balance"
          style={{ color: theme.inkPrimary }}
        >
          RSVP &amp; Wishes
        </h3>
        <p className="mt-1.5 text-xs" style={{ color: theme.inkMuted }}>
          {attendingTotal} confirmed guests · {safeWishes.length} warm wishes
        </p>
      </div>

      {/* Confirmation Screen OR RSVP Form */}
      {confirmedReceipt ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
          style={{
            boxShadow:
              '0 14px 30px -12px rgba(6, 78, 59, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.75)',
          }}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-serif-editorial text-2xl font-medium text-emerald-950">
                RSVP Confirmed!
              </h4>
              <p className="mt-0.5 text-xs text-emerald-800">
                Thank you for letting {coupleLabel} know. Your response has been saved.
              </p>
            </div>
          </div>

          <dl className="mt-4 space-y-2 rounded-lg border border-emerald-200/80 bg-white/85 p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-emerald-800">Guest Name</dt>
              <dd className="font-semibold text-emerald-950">{confirmedReceipt.guestName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-emerald-800">Attendance</dt>
              <dd className="font-semibold text-emerald-950">
                {confirmedReceipt.status === 'attending'
                  ? `Joyfully Attending (${confirmedReceipt.guestCount} ${
                      confirmedReceipt.guestCount === 1 ? 'guest' : 'guests'
                    })`
                  : 'Unable to Attend'}
              </dd>
            </div>
            {confirmedReceipt.message ? (
              <div className="border-t border-emerald-100 pt-2">
                <dt className="text-emerald-800">Your Wish</dt>
                <dd className="mt-0.5 leading-relaxed text-emerald-950">
                  &ldquo;{confirmedReceipt.message}&rdquo;
                </dd>
              </div>
            ) : null}
          </dl>

          <button
            type="button"
            onClick={() => setConfirmedReceipt(null)}
            className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center rounded-lg border border-emerald-300 bg-white px-4 text-xs font-medium text-emerald-900 transition-colors hover:bg-emerald-100/60"
          >
            Send Another RSVP
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="relative mt-6 space-y-4 rounded-xl border p-5"
          style={{
            backgroundColor: theme.elevatedBg,
            borderColor: theme.hairline,
            boxShadow:
              '0 14px 30px -12px rgba(28, 22, 18, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
          }}
          noValidate
        >
          <span
            className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l opacity-65"
            style={{ borderColor: theme.goldFoil }}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r opacity-65"
            style={{ borderColor: theme.goldFoil }}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l opacity-65"
            style={{ borderColor: theme.goldFoil }}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute right-2 bottom-2 h-2 w-2 border-r border-b opacity-65"
            style={{ borderColor: theme.goldFoil }}
            aria-hidden="true"
          />
          <div>
            <label
              htmlFor="rsvp-name"
              className="block text-xs font-medium"
              style={{ color: theme.inkPrimary }}
            >
              Full Name <span className="text-rose-700">*</span>
            </label>
            <input
              id="rsvp-name"
              type="text"
              disabled={isSubmitting}
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (error) {
                  setError('');
                  setIsSlowNetworkError(false);
                }
              }}
              onBlur={() => setGuestName((prev) => prev.replace(/\s+/g, ' ').trim())}
              placeholder="e.g. Nurul Huda & Family"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border px-3.5 py-2 text-sm transition-colors focus:outline-none focus-visible:outline-2 disabled:opacity-65"
              style={{
                borderColor: theme.hairline,
                backgroundColor: theme.canvasBg,
                color: theme.inkPrimary,
                outlineColor: theme.accent,
              }}
            />
          </div>

          {/* Attendance Segmented Control */}
          <div>
            <span className="block text-xs font-medium" style={{ color: theme.inkPrimary }}>
              Attendance
            </span>
            <div
              className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg p-1"
              style={{ backgroundColor: theme.surfaceBg }}
            >
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStatus('attending')}
                className="min-h-[40px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-65"
                style={{
                  backgroundColor: status === 'attending' ? theme.elevatedBg : 'transparent',
                  color: status === 'attending' ? theme.inkPrimary : theme.inkMuted,
                  boxShadow: status === 'attending' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                Joyfully Attending
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStatus('declined')}
                className="min-h-[40px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-65"
                style={{
                  backgroundColor: status === 'declined' ? theme.elevatedBg : 'transparent',
                  color: status === 'declined' ? theme.inkPrimary : theme.inkMuted,
                  boxShadow: status === 'declined' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                Unable to Attend
              </button>
            </div>
          </div>

          {/* Guest Count Stepper when Attending */}
          {status === 'attending' ? (
            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="block text-xs font-medium" style={{ color: theme.inkPrimary }}>
                  Number of Guests
                </span>
                <span className="text-[11px]" style={{ color: theme.inkMuted }}>
                  Up to 5 guests per party
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  aria-label="Decrease guest count"
                  onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors disabled:opacity-65"
                  style={{
                    borderColor: theme.hairline,
                    backgroundColor: theme.canvasBg,
                    color: theme.inkPrimary,
                  }}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span
                  className="w-7 text-center text-sm font-semibold tabular-nums"
                  style={{ color: theme.inkPrimary }}
                >
                  {guestCount}
                </span>
                <button
                  type="button"
                  disabled={isSubmitting}
                  aria-label="Increase guest count"
                  onClick={() => setGuestCount((c) => Math.min(5, c + 1))}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors disabled:opacity-65"
                  style={{
                    borderColor: theme.hairline,
                    backgroundColor: theme.canvasBg,
                    color: theme.inkPrimary,
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}

          {/* Celebratory Wish */}
          <div>
            <label
              htmlFor="rsvp-wish"
              className="block text-xs font-medium"
              style={{ color: theme.inkPrimary }}
            >
              Celebratory Wish <span className="font-normal opacity-70">(Optional)</span>
            </label>
            <textarea
              id="rsvp-wish"
              rows={3}
              disabled={isSubmitting}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) {
                  setError('');
                  setIsSlowNetworkError(false);
                }
              }}
              placeholder={`Write a blessing or note for ${coupleLabel}...`}
              className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed focus:outline-none focus-visible:outline-2 disabled:opacity-65"
              style={{
                borderColor: theme.hairline,
                backgroundColor: theme.canvasBg,
                color: theme.inkPrimary,
                outlineColor: theme.accent,
              }}
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
                  <span className="font-medium">{error}</span>
                </div>
                {isSlowNetworkError ? (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void submitCurrentRsvp()}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-md border border-rose-300 bg-white px-2.5 text-[11px] font-semibold text-rose-900 hover:bg-rose-100/60"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry</span>
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: theme.accent,
              color: theme.accentInk,
              outlineColor: theme.accent,
              boxShadow:
                '0 8px 18px -6px rgba(28, 22, 18, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
            }}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                <span>Saving your RSVP...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4 shrink-0" />
                <span>Send RSVP &amp; Wish</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* Scrolling Guestbook Feed */}
      <div className="mt-8">
        <p
          className="mb-3 text-center text-[11px] font-medium tracking-[0.2em] uppercase"
          style={{ color: theme.inkMuted }}
        >
          Guestbook Wishes
        </p>

        <div
          className="editorial-scroll max-h-[340px] divide-y overflow-y-auto rounded-xl border"
          style={{
            backgroundColor: theme.elevatedBg,
            borderColor: theme.hairline,
            boxShadow:
              '0 12px 26px -12px rgba(28, 22, 18, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
          }}
        >
          {safeWishes.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs" style={{ color: theme.inkMuted }}>
              Be the first to leave a wish for the couple.
            </p>
          ) : (
            safeWishes.map((item) => (
              <article
                key={item.id}
                className="relative px-4 py-4"
                style={{ borderColor: theme.hairline }}
              >
                <span
                  className="pointer-events-none absolute top-2 right-4 font-serif-editorial text-4xl leading-none opacity-20 select-none"
                  style={{ color: theme.goldFoil }}
                  aria-hidden="true"
                >
                  &ldquo;
                </span>
                <div className="flex flex-col gap-1 pr-5">
                  <h4
                    className="font-serif-editorial text-lg font-medium leading-snug"
                    style={{ color: theme.inkPrimary }}
                  >
                    {item.guestName}
                  </h4>
                  <div
                    className="flex flex-wrap items-center gap-1.5 text-[11px]"
                    style={{ color: theme.inkMuted }}
                  >
                    <span style={{ color: item.status === 'attending' ? theme.accent : theme.inkMuted }}>
                      {item.status === 'attending' ? 'Attending' : 'Unable to attend'}
                    </span>
                    {item.status === 'attending' ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {item.guestCount} {item.guestCount === 1 ? 'Guest' : 'Guests'}
                        </span>
                      </>
                    ) : null}
                    <span aria-hidden="true">·</span>
                    <span>{formatWishDate(item.createdAt)}</span>
                  </div>
                  {item.message ? (
                    <p
                      className="mt-1.5 text-sm leading-relaxed"
                      style={{ color: theme.inkPrimary }}
                    >
                      {item.message}
                    </p>
                  ) : null}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </motion.section>
  );
}
