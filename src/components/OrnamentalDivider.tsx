import { ThemePalette } from '../data/themes';

interface OrnamentalDividerProps {
  theme: ThemePalette;
  variant?: 'lotus' | 'diamond' | 'laurel';
  backgroundColor?: string;
}

export function OrnamentalDivider({
  theme,
  variant = 'diamond',
  backgroundColor,
}: OrnamentalDividerProps) {
  return (
    <div
      className="relative z-0 flex items-center justify-center px-12 py-3"
      style={{ backgroundColor: backgroundColor ?? theme.canvasBg }}
      aria-hidden="true"
    >
      <div className="flex w-full max-w-[260px] items-center gap-3">
        <span
          className="h-px flex-1"
          style={{
            background: `linear-gradient(to right, transparent, ${theme.goldFoil})`,
            opacity: 0.55,
          }}
        />

        {variant === 'lotus' ? (
          <svg viewBox="0 0 36 20" className="h-4 w-7 shrink-0" fill="none">
            <path
              d="M18 2 C20.5 6.5, 20.5 12, 18 17 C15.5 12, 15.5 6.5, 18 2 Z"
              fill={theme.goldFoil}
              fillOpacity="0.22"
              stroke={theme.goldFoil}
              strokeWidth="0.9"
            />
            <path
              d="M18 17 C13 15, 9 11, 8 6.5 C12 7.5, 15.5 11.5, 18 17 Z"
              fill={theme.accent}
              fillOpacity="0.14"
              stroke={theme.goldFoil}
              strokeWidth="0.8"
            />
            <path
              d="M18 17 C23 15, 27 11, 28 6.5 C24 7.5, 20.5 11.5, 18 17 Z"
              fill={theme.accent}
              fillOpacity="0.14"
              stroke={theme.goldFoil}
              strokeWidth="0.8"
            />
            <circle cx="4" cy="10" r="1.2" fill={theme.goldFoil} fillOpacity="0.65" />
            <circle cx="32" cy="10" r="1.2" fill={theme.goldFoil} fillOpacity="0.65" />
          </svg>
        ) : variant === 'laurel' ? (
          <svg viewBox="0 0 40 20" className="h-4 w-8 shrink-0" fill="none">
            <path
              d="M16 14 C12 13, 8 10, 6 6 M16 14 C13 10, 11 7, 11 4"
              stroke={theme.goldFoil}
              strokeWidth="0.85"
              strokeLinecap="round"
            />
            <path
              d="M24 14 C28 13, 32 10, 34 6 M24 14 C27 10, 29 7, 29 4"
              stroke={theme.goldFoil}
              strokeWidth="0.85"
              strokeLinecap="round"
            />
            <rect
              x="17.5"
              y="7.5"
              width="5"
              height="5"
              transform="rotate(45 20 10)"
              fill={theme.goldFoil}
              fillOpacity="0.28"
              stroke={theme.goldFoil}
              strokeWidth="0.9"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 32 16" className="h-3.5 w-7 shrink-0" fill="none">
            <rect
              x="13"
              y="5"
              width="6"
              height="6"
              transform="rotate(45 16 8)"
              fill={theme.goldFoil}
              fillOpacity="0.24"
              stroke={theme.goldFoil}
              strokeWidth="0.9"
            />
            <circle cx="6" cy="8" r="1.3" fill={theme.goldFoil} fillOpacity="0.6" />
            <circle cx="26" cy="8" r="1.3" fill={theme.goldFoil} fillOpacity="0.6" />
          </svg>
        )}

        <span
          className="h-px flex-1"
          style={{
            background: `linear-gradient(to left, transparent, ${theme.goldFoil})`,
            opacity: 0.55,
          }}
        />
      </div>
    </div>
  );
}
