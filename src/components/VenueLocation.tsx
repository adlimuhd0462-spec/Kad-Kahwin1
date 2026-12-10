import { motion } from 'motion/react';
import { MapPin, Navigation } from 'lucide-react';
import { getSectionMotionConfig, ThemePalette } from '../data/themes';
import { WeddingData } from '../types/wedding';

interface VenueLocationProps {
  data: WeddingData;
  theme: ThemePalette;
}

function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function VenueLocation({ data, theme }: VenueLocationProps) {
  const validEmbed = isSafeExternalUrl(data.googleMapsEmbedUrl);
  const validGoogleMaps = isSafeExternalUrl(data.googleMapsUrl);
  const validWaze = isSafeExternalUrl(data.wazeUrl);

  const reveal = getSectionMotionConfig(data.animationStyle);

  return (
    <motion.section
      initial={reveal.initial}
      whileInView={reveal.visible}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="px-10 py-10 sm:px-11"
      style={{ backgroundColor: theme.canvasBg }}
    >
      <div className="text-center">
        <p
          className="text-[11px] font-medium tracking-[0.2em] uppercase"
          style={{ color: theme.inkMuted }}
        >
          Venue &amp; Directions
        </p>
        <h3
          className="mt-2 font-serif-editorial text-3xl font-medium text-balance"
          style={{ color: theme.inkPrimary }}
        >
          {data.venueName}
        </h3>
        <p
          className="mx-auto mt-2 max-w-[330px] text-sm leading-relaxed text-balance"
          style={{ color: theme.inkMuted }}
        >
          {data.venueAddress}
        </p>
      </div>

      {/* Embedded Map Preview with Luxury Frame */}
      <div
        className="relative mt-6 overflow-hidden rounded-xl border p-1"
        style={{
          borderColor: theme.hairline,
          backgroundColor: theme.elevatedBg,
          boxShadow:
            '0 14px 30px -12px rgba(28, 22, 18, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
        }}
      >
        <div className="overflow-hidden rounded-lg">
        {validEmbed ? (
          <iframe
            title={`Map preview of ${data.venueName}`}
            src={data.googleMapsEmbedUrl}
            className="h-[220px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <div
            className="flex h-[200px] flex-col items-center justify-center gap-2 px-4 text-center"
            style={{ color: theme.inkMuted }}
          >
            <MapPin className="h-5 w-5" style={{ color: theme.accent }} />
            <p className="text-xs">Add a valid Google Maps embed URL in the editor to preview the map.</p>
          </div>
        )}
        </div>
      </div>

      {/* One-tap Navigation Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <a
          href={validGoogleMaps ? data.googleMapsUrl : '#'}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!validGoogleMaps}
          onClick={(e) => {
            if (!validGoogleMaps) e.preventDefault();
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-sm"
          style={{
            borderColor: theme.hairline,
            backgroundColor: theme.elevatedBg,
            color: theme.inkPrimary,
            outlineColor: theme.accent,
            boxShadow:
              '0 6px 14px -8px rgba(28, 22, 18, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
          }}
        >
          <MapPin className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
          <span className="truncate">Open in Google Maps</span>
        </a>

        <a
          href={validWaze ? data.wazeUrl : '#'}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!validWaze}
          onClick={(e) => {
            if (!validWaze) e.preventDefault();
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-sm"
          style={{
            borderColor: theme.hairline,
            backgroundColor: theme.elevatedBg,
            color: theme.inkPrimary,
            outlineColor: theme.accent,
            boxShadow:
              '0 6px 14px -8px rgba(28, 22, 18, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
          }}
        >
          <Navigation className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
          <span className="truncate">Open in Waze</span>
        </a>
      </div>
    </motion.section>
  );
}
