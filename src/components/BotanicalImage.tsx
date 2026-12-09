import { useState } from 'react';
import { ThemePalette } from '../data/themes';

interface BotanicalImageProps {
  src: string;
  alt: string;
  className?: string;
  theme: ThemePalette;
  fallbackLabel?: string;
}

export function BotanicalImage({
  src,
  alt,
  className = '',
  theme,
  fallbackLabel,
}: BotanicalImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center border ${className}`}
        style={{
          borderColor: theme.hairline,
          backgroundColor: theme.surfaceBg,
          color: theme.inkMuted,
        }}
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-1.5 px-4 py-3 text-center">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke={theme.goldFoil}
            strokeWidth="1.25"
            aria-hidden="true"
          >
            <path d="M12 21c0-6-4-10-9-11 2-3 5-5 9-5s7 2 9 5c-5 1-9 5-9 11Z" />
            <path d="M12 21V5" />
          </svg>
          {fallbackLabel ? (
            <span className="font-serif-editorial text-xs italic">{fallbackLabel}</span>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
