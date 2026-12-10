import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarPlus, ExternalLink } from 'lucide-react';
import { getSectionMotionConfig, ThemePalette } from '../data/themes';
import { WeddingData } from '../types/wedding';
import { buildGoogleCalendarUrl, downloadWeddingIcs } from '../utils/calendar';

interface CeremonyCountdownProps {
  data: WeddingData;
  theme: ThemePalette;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calculateRemaining(dateStr: string, timeStr: string): TimeRemaining {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  const [hh, mm] = (timeStr || '09:30').split(':').map(Number);

  if (!y || !m || !d) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }

  const target = new Date(y, m - 1, d, hh || 9, mm || 30, 0).getTime();
  const diff = target - Date.now();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isPast: false };
}

function formatFullCeremonyDate(dateStr: string): { weekday: string; fullDate: string } {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  if (!y || !m || !d) {
    return { weekday: 'Date Pending', fullDate: dateStr };
  }
  const dt = new Date(y, m - 1, d);
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'long' }),
    fullDate: dt.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}

export function CeremonyCountdown({ data, theme }: CeremonyCountdownProps) {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    calculateRemaining(data.ceremonyDate, data.countdownTime),
  );
  const [calendarSaved, setCalendarSaved] = useState(false);

  useEffect(() => {
    setRemaining(calculateRemaining(data.ceremonyDate, data.countdownTime));
    const timer = window.setInterval(() => {
      setRemaining(calculateRemaining(data.ceremonyDate, data.countdownTime));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data.ceremonyDate, data.countdownTime]);

  const { weekday, fullDate } = useMemo(
    () => formatFullCeremonyDate(data.ceremonyDate),
    [data.ceremonyDate],
  );

  const googleCalUrl = useMemo(() => buildGoogleCalendarUrl(data), [data]);

  const handleDownloadIcs = () => {
    downloadWeddingIcs(data);
    setCalendarSaved(true);
    window.setTimeout(() => setCalendarSaved(false), 3000);
  };

  const units = [
    { label: 'Days', value: String(remaining.days).padStart(2, '0') },
    { label: 'Hours', value: String(remaining.hours).padStart(2, '0') },
    { label: 'Minutes', value: String(remaining.minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(remaining.seconds).padStart(2, '0') },
  ];

  const reveal = getSectionMotionConfig(data.animationStyle);

  return (
    <motion.section
      initial={reveal.initial}
      whileInView={reveal.visible}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="px-10 py-10 sm:px-11"
      style={{ backgroundColor: theme.surfaceBg }}
    >
      {/* Section Header */}
      <div className="text-center">
        <p
          className="text-[11px] font-medium tracking-[0.2em] uppercase"
          style={{ color: theme.inkMuted }}
        >
          Save the Date
        </p>
        <h3
          className="mt-2 font-serif-editorial text-3xl font-medium text-balance"
          style={{ color: theme.inkPrimary }}
        >
          {weekday}
        </h3>
        <p
          className="mt-1 font-serif-editorial text-xl italic"
          style={{ color: theme.accent }}
        >
          {fullDate}
        </p>
      </div>

      {/* Live Countdown Grid with Gold Foil Corner Brackets */}
      <div
        className="relative mt-7 rounded-xl border p-4"
        style={{
          backgroundColor: theme.elevatedBg,
          borderColor: theme.hairline,
          boxShadow:
            '0 12px 28px -12px rgba(28, 22, 18, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        }}
      >
        <span
          className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l opacity-70"
          style={{ borderColor: theme.goldFoil }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r opacity-70"
          style={{ borderColor: theme.goldFoil }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l opacity-70"
          style={{ borderColor: theme.goldFoil }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute right-2 bottom-2 h-2 w-2 border-r border-b opacity-70"
          style={{ borderColor: theme.goldFoil }}
          aria-hidden="true"
        />
        {remaining.isPast ? (
          <div className="py-3 text-center">
            <p className="font-serif-editorial text-xl font-medium" style={{ color: theme.inkPrimary }}>
              The Celebration Has Begun
            </p>
            <p className="mt-1 text-xs" style={{ color: theme.inkMuted }}>
              Thank you for being part of our joyful day
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 divide-x" style={{ borderColor: theme.hairline }}>
            {units.map((unit) => (
              <div
                key={unit.label}
                className="flex flex-col items-center px-1 py-1.5"
                style={{ borderColor: theme.hairline }}
              >
                <span
                  className="font-serif-editorial text-3xl font-semibold tabular-nums leading-none"
                  style={{ color: theme.inkPrimary }}
                >
                  {unit.value}
                </span>
                <span
                  className="mt-2 text-[11px] font-medium tracking-wider uppercase"
                  style={{ color: theme.inkMuted }}
                >
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Event Schedule with Luxury Vertical Diamond Timeline */}
      <div className="mt-8">
        <p
          className="mb-4 text-center text-[11px] font-medium tracking-[0.2em] uppercase"
          style={{ color: theme.inkMuted }}
        >
          Order of Events
        </p>

        <div
          className="divide-y rounded-xl border"
          style={{
            backgroundColor: theme.elevatedBg,
            borderColor: theme.hairline,
            boxShadow:
              '0 12px 28px -12px rgba(28, 22, 18, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
          }}
        >
          {data.schedule.map((item) => (
            <div
              key={item.id}
              className="relative flex gap-3.5 px-4 py-4"
              style={{ borderColor: theme.hairline }}
            >
              <div className="mt-1.5 flex shrink-0 flex-col items-center" aria-hidden="true">
                <span
                  className="h-2.5 w-2.5 rotate-45 border"
                  style={{
                    borderColor: theme.goldFoil,
                    backgroundColor: theme.accentSoft,
                  }}
                />
                <span
                  className="mt-1.5 w-px flex-1 opacity-45"
                  style={{ backgroundColor: theme.goldFoil }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <span
                  className="text-xs font-medium tabular-nums tracking-wide"
                  style={{ color: theme.accent }}
                >
                  {item.timeRange}
                </span>
                <h4
                  className="font-serif-editorial text-xl font-medium leading-snug"
                  style={{ color: theme.inkPrimary }}
                >
                  {item.title}
                </h4>
                {item.note ? (
                  <p className="text-xs leading-relaxed" style={{ color: theme.inkMuted }}>
                    {item.note}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add to Calendar Actions */}
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={handleDownloadIcs}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: theme.accent,
            color: theme.accentInk,
            outlineColor: theme.accent,
            boxShadow:
              '0 8px 18px -6px rgba(28, 22, 18, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
          }}
        >
          <CalendarPlus className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">
            {calendarSaved ? 'Calendar File Saved' : 'Add to Calendar'}
          </span>
        </button>

        <a
          href={googleCalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            borderColor: theme.hairline,
            backgroundColor: theme.elevatedBg,
            color: theme.inkPrimary,
            outlineColor: theme.accent,
            boxShadow:
              '0 6px 14px -8px rgba(28, 22, 18, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
          }}
        >
          <span className="whitespace-nowrap">Google Calendar</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
        </a>
      </div>
    </motion.section>
  );
}
