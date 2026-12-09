import { useId } from 'react';
import { ThemePalette } from '../data/themes';

interface NaturalSideBordersProps {
  theme: ThemePalette;
}

/**
 * Seamless repeating botanical vine & olive leaf SVG border rendered along the
 * left and right edges throughout the entire invitation card.
 */
export function NaturalSideBorders({ theme }: NaturalSideBordersProps) {
  const uid = useId().replace(/:/g, '');
  const leftPatternId = `nature-left-${uid}`;
  const rightPatternId = `nature-right-${uid}`;

  const leafPrimary = theme.accent;
  const leafSecondary = theme.goldFoil;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Left edge botanical vine */}
      <svg
        className="absolute top-0 bottom-0 left-0 h-full w-8 sm:w-9"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={leftPatternId}
            width="36"
            height="220"
            patternUnits="userSpaceOnUse"
          >
            {/* Subtle outer hairline stem */}
            <path
              d="M6 0 C11 55, 3 110, 8 165 C11 190, 5 208, 6 220"
              fill="none"
              stroke={leafPrimary}
              strokeWidth="0.9"
              strokeOpacity="0.42"
            />
            {/* Delicate secondary gold tendril */}
            <path
              d="M8 28 C18 42, 16 64, 9 78 M7 132 C20 148, 17 174, 8 192"
              fill="none"
              stroke={leafSecondary}
              strokeWidth="0.75"
              strokeOpacity="0.5"
            />

            {/* Olive & eucalyptus leaves */}
            <path
              d="M8 22 C16 14, 24 18, 22 26 C18 30, 11 28, 8 22Z"
              fill={leafPrimary}
              fillOpacity="0.16"
              stroke={leafPrimary}
              strokeWidth="0.8"
              strokeOpacity="0.48"
            />
            <path
              d="M9 48 C18 44, 26 50, 22 57 C17 60, 11 55, 9 48Z"
              fill={leafSecondary}
              fillOpacity="0.16"
              stroke={leafSecondary}
              strokeWidth="0.8"
              strokeOpacity="0.52"
            />
            <path
              d="M6 74 C13 69, 19 74, 16 81 C12 83, 7 79, 6 74Z"
              fill={leafPrimary}
              fillOpacity="0.18"
              stroke={leafPrimary}
              strokeWidth="0.75"
              strokeOpacity="0.45"
            />

            {/* Small botanical blossom / berry */}
            <circle cx="19" cy="102" r="2.2" fill={leafSecondary} fillOpacity="0.45" />
            <circle cx="15" cy="107" r="1.4" fill={leafPrimary} fillOpacity="0.4" />
            <path
              d="M6 104 C12 103, 15 103, 17 102"
              fill="none"
              stroke={leafPrimary}
              strokeWidth="0.7"
              strokeOpacity="0.4"
            />

            {/* Lower cluster */}
            <path
              d="M7 130 C16 122, 25 127, 22 135 C18 139, 10 137, 7 130Z"
              fill={leafPrimary}
              fillOpacity="0.15"
              stroke={leafPrimary}
              strokeWidth="0.8"
              strokeOpacity="0.48"
            />
            <path
              d="M9 158 C19 153, 27 160, 23 167 C18 170, 11 165, 9 158Z"
              fill={leafSecondary}
              fillOpacity="0.15"
              stroke={leafSecondary}
              strokeWidth="0.8"
              strokeOpacity="0.5"
            />
            <path
              d="M7 188 C14 184, 21 188, 18 195 C13 197, 8 193, 7 188Z"
              fill={leafPrimary}
              fillOpacity="0.18"
              stroke={leafPrimary}
              strokeWidth="0.75"
              strokeOpacity="0.45"
            />
            <circle cx="15" cy="208" r="1.7" fill={leafSecondary} fillOpacity="0.45" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${leftPatternId})`} />
      </svg>

      {/* Right edge botanical vine (mirrored seamlessly) */}
      <svg
        className="absolute top-0 right-0 bottom-0 h-full w-8 -scale-x-100 sm:w-9"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={rightPatternId}
            width="36"
            height="220"
            patternUnits="userSpaceOnUse"
            patternTransform="translate(0, 95)"
          >
            <path
              d="M6 0 C11 55, 3 110, 8 165 C11 190, 5 208, 6 220"
              fill="none"
              stroke={leafPrimary}
              strokeWidth="0.9"
              strokeOpacity="0.42"
            />
            <path
              d="M8 28 C18 42, 16 64, 9 78 M7 132 C20 148, 17 174, 8 192"
              fill="none"
              stroke={leafSecondary}
              strokeWidth="0.75"
              strokeOpacity="0.5"
            />
            <path
              d="M8 22 C16 14, 24 18, 22 26 C18 30, 11 28, 8 22Z"
              fill={leafPrimary}
              fillOpacity="0.16"
              stroke={leafPrimary}
              strokeWidth="0.8"
              strokeOpacity="0.48"
            />
            <path
              d="M9 48 C18 44, 26 50, 22 57 C17 60, 11 55, 9 48Z"
              fill={leafSecondary}
              fillOpacity="0.16"
              stroke={leafSecondary}
              strokeWidth="0.8"
              strokeOpacity="0.52"
            />
            <path
              d="M6 74 C13 69, 19 74, 16 81 C12 83, 7 79, 6 74Z"
              fill={leafPrimary}
              fillOpacity="0.18"
              stroke={leafPrimary}
              strokeWidth="0.75"
              strokeOpacity="0.45"
            />
            <circle cx="19" cy="102" r="2.2" fill={leafSecondary} fillOpacity="0.45" />
            <circle cx="15" cy="107" r="1.4" fill={leafPrimary} fillOpacity="0.4" />
            <path
              d="M6 104 C12 103, 15 103, 17 102"
              fill="none"
              stroke={leafPrimary}
              strokeWidth="0.7"
              strokeOpacity="0.4"
            />
            <path
              d="M7 130 C16 122, 25 127, 22 135 C18 139, 10 137, 7 130Z"
              fill={leafPrimary}
              fillOpacity="0.15"
              stroke={leafPrimary}
              strokeWidth="0.8"
              strokeOpacity="0.48"
            />
            <path
              d="M9 158 C19 153, 27 160, 23 167 C18 170, 11 165, 9 158Z"
              fill={leafSecondary}
              fillOpacity="0.15"
              stroke={leafSecondary}
              strokeWidth="0.8"
              strokeOpacity="0.5"
            />
            <path
              d="M7 188 C14 184, 21 188, 18 195 C13 197, 8 193, 7 188Z"
              fill={leafPrimary}
              fillOpacity="0.18"
              stroke={leafPrimary}
              strokeWidth="0.75"
              strokeOpacity="0.45"
            />
            <circle cx="15" cy="208" r="1.7" fill={leafSecondary} fillOpacity="0.45" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${rightPatternId})`} />
      </svg>
    </div>
  );
}
