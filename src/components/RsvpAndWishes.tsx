import { FormEvent, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Loader2, Minus, Plus, Send } from 'lucide-react';
import { ThemePalette } from '../data/themes';
import { RsvpWish } from '../types/wedding';

interface RsvpAndWishesProps {
  wishes: RsvpWish[];
  onAddWish: (wish: Omit<RsvpWish, 'id' | 'createdAt'>) => Promise<{ ok: boolean; error?: string }>;
  theme: ThemePalette;
  coupleLabel: string;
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
}: RsvpAndWishesProps) {
  const [guestName, setGuestName] = useState('');
  const [status, setStatus] = useState<'attending' | 'declined'>('attending');
  const [guestCount, setGuestCount] = useState(2);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const attendingTotal = useMemo(
    () =>
      wishes
        .filter((w) => w.status === 'attending')
        .reduce((acc, item) => acc + item.guestCount, 0),
    [wishes],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = guestName.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!trimmedMsg) {
      setError('Please write a short wish or note for the couple.');
      return;
    }

    setSubmitting(true);
    setError('');

    const result = await onAddWish({
      guestName: trimmedName,
      status,
      guestCount: status === 'attending' ? guestCount : 0,
      message: trimmedMsg,
    });

    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Could not save your RSVP right now. Please try again.');
      return;
    }

    setGuestName('');
    setMessage('');
    setGuestCount(2);
    setStatus('attending');
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 3500);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
      className="px-9 py-10 sm:px-10"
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
          {attendingTotal} confirmed guests · {wishes.length} warm wishes
        </p>
      </div>

      {/* RSVP Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-xl border p-5"
        style={{
          backgroundColor: theme.elevatedBg,
          borderColor: theme.hairline,
        }}
        noValidate
      >
        <div>
          <label
            htmlFor="rsvp-name"
            className="block text-xs font-medium"
            style={{ color: theme.inkPrimary }}
          >
            Full Name
          </label>
          <input
            id="rsvp-name"
            type="text"
            value={guestName}
            onChange={(e) => {
              setGuestName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Nurul Huda & Family"
            className="mt-1.5 min-h-[44px] w-full rounded-lg border px-3.5 py-2 text-sm transition-colors focus:outline-none focus-visible:outline-2"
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
              onClick={() => setStatus('attending')}
              className="min-h-[40px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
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
              onClick={() => setStatus('declined')}
              className="min-h-[40px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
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
                aria-label="Decrease guest count"
                onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors"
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
                aria-label="Increase guest count"
                onClick={() => setGuestCount((c) => Math.min(5, c + 1))}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors"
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
            Celebratory Wish
          </label>
          <textarea
            id="rsvp-wish"
            rows={3}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError('');
            }}
            placeholder={`Write a blessing or note for ${coupleLabel}...`}
            className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed focus:outline-none focus-visible:outline-2"
            style={{
              borderColor: theme.hairline,
              backgroundColor: theme.canvasBg,
              color: theme.inkPrimary,
              outlineColor: theme.accent,
            }}
          />
        </div>

        {error ? (
          <p className="text-xs font-medium text-rose-700" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-transform active:scale-[0.98] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: theme.accent,
            color: theme.accentInk,
            outlineColor: theme.accent,
          }}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              <span>Sending RSVP...</span>
            </>
          ) : submitted ? (
            <>
              <Check className="h-4 w-4 shrink-0" />
              <span>Thank You — RSVP &amp; Wish Recorded</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4 shrink-0" />
              <span>Send RSVP &amp; Wish</span>
            </>
          )}
        </button>
      </form>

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
          }}
        >
          {wishes.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs" style={{ color: theme.inkMuted }}>
              Be the first to leave a wish for the couple.
            </p>
          ) : (
            wishes.map((item) => (
              <article
                key={item.id}
                className="px-4 py-4"
                style={{ borderColor: theme.hairline }}
              >
                <div className="flex flex-col gap-1">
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
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: theme.inkPrimary }}
                  >
                    {item.message}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </motion.section>
  );
}
