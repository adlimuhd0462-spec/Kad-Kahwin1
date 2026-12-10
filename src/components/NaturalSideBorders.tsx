import { useId } from 'react';
import { ThemePalette } from '../data/themes';
import { InnerBorderId } from '../types/wedding';

interface NaturalSideBordersProps {
  theme: ThemePalette;
  borderId?: InnerBorderId;
  breezeMotion?: boolean;
}

/* -------------------------------------------------------------------------- */
/* 1. Rattan & Botanical Vine (Default)                                       */
/* -------------------------------------------------------------------------- */
function CornerRattanBotanical({
  caneColor,
  leafColor,
  flipX = false,
  flipY = false,
  breezeMotion = false,
}: {
  caneColor: string;
  leafColor: string;
  flipX?: boolean;
  flipY?: boolean;
  breezeMotion?: boolean;
}) {
  const transformClass = [
    flipX ? '-scale-x-100' : '',
    flipY ? '-scale-y-100' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={transformClass}>
      <svg
        viewBox="0 0 112 112"
        className={`h-24 w-24 sm:h-28 sm:w-28 ${
          breezeMotion ? 'animate-botanical-sway' : ''
        }`}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5 112 V16 C5 9.5 9.5 5 16 5 H112"
          stroke={caneColor}
          strokeWidth="0.75"
          strokeOpacity="0.45"
        />
        <path
          d="M9 112 V18 C9 12.5 12.5 9 18 9 H112"
          stroke={caneColor}
          strokeWidth="0.6"
          strokeOpacity="0.34"
        />
        <path
          d="M5 30 L9 24 M5 42 L9 36 M5 54 L9 48 M5 66 L9 60 M5 78 L9 72 M5 90 L9 84 M5 102 L9 96"
          stroke={caneColor}
          strokeWidth="0.6"
          strokeOpacity="0.4"
        />
        <path
          d="M24 9 L30 5 M36 9 L42 5 M48 9 L54 5 M60 9 L66 5 M72 9 L78 5 M84 9 L90 5 M96 9 L102 5"
          stroke={caneColor}
          strokeWidth="0.6"
          strokeOpacity="0.4"
        />
        <path
          d="M9 16 L16 9 L19 12 L12 19 Z"
          fill={caneColor}
          fillOpacity="0.14"
          stroke={caneColor}
          strokeWidth="0.65"
          strokeOpacity="0.48"
        />
        <path
          d="M14 96 C14 58 21 30 34 20 C48 11 72 13 98 14"
          stroke={leafColor}
          strokeWidth="0.9"
          strokeOpacity="0.52"
          strokeLinecap="round"
        />
        <path
          d="M19 66 C26 42 36 28 56 20"
          stroke={caneColor}
          strokeWidth="0.7"
          strokeOpacity="0.44"
          strokeLinecap="round"
        />
        <path
          d="M15 80 C21 73 25 65 25 58 C19 63 16 71 15 80 Z"
          fill={leafColor}
          fillOpacity="0.14"
          stroke={leafColor}
          strokeWidth="0.75"
          strokeOpacity="0.5"
        />
        <path
          d="M15 79 Q20 69 24 60"
          stroke={leafColor}
          strokeWidth="0.45"
          strokeOpacity="0.38"
        />
        <path
          d="M17 55 C12 48 11 40 13 33 C17 39 18 47 17 55 Z"
          fill={caneColor}
          fillOpacity="0.13"
          stroke={caneColor}
          strokeWidth="0.7"
          strokeOpacity="0.48"
        />
        <path
          d="M22 39 C29 34 36 29 41 24 C34 24 27 30 22 39 Z"
          fill={leafColor}
          fillOpacity="0.16"
          stroke={leafColor}
          strokeWidth="0.75"
          strokeOpacity="0.5"
        />
        <path
          d="M23 38 Q31 31 39 25"
          stroke={leafColor}
          strokeWidth="0.45"
          strokeOpacity="0.38"
        />
        <path
          d="M44 15 C51 20 59 22 66 20 C59 15 51 14 44 15 Z"
          fill={leafColor}
          fillOpacity="0.14"
          stroke={leafColor}
          strokeWidth="0.75"
          strokeOpacity="0.48"
        />
        <path
          d="M68 14 C74 10 82 9 89 12 C82 14 75 15 68 14 Z"
          fill={caneColor}
          fillOpacity="0.14"
          stroke={caneColor}
          strokeWidth="0.7"
          strokeOpacity="0.46"
        />
        <g transform="translate(27, 25) rotate(-42)">
          <path
            d="M0 4 C-3.5 0 -3 -5.5 0 -8 C3 -5.5 3.5 0 0 4 Z"
            fill={caneColor}
            fillOpacity="0.2"
            stroke={caneColor}
            strokeWidth="0.7"
            strokeOpacity="0.58"
          />
          <path
            d="M-1 3 C-5 1 -6 -3.5 -4 -6.5 C-2 -4.5 -1 -1 -1 3 Z"
            fill={leafColor}
            fillOpacity="0.15"
            stroke={leafColor}
            strokeWidth="0.65"
            strokeOpacity="0.48"
          />
          <path
            d="M1 3 C5 1 6 -3.5 4 -6.5 C2 -4.5 1 -1 1 3 Z"
            fill={leafColor}
            fillOpacity="0.15"
            stroke={leafColor}
            strokeWidth="0.65"
            strokeOpacity="0.48"
          />
        </g>
        <path
          d="M57 20 C60 18 63 19 64 21 C61 22 59 22 57 20 Z"
          fill={caneColor}
          fillOpacity="0.28"
          stroke={caneColor}
          strokeWidth="0.6"
          strokeOpacity="0.55"
        />
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Classic Double Gold Hairline Corner Knot                                */
/* -------------------------------------------------------------------------- */
function CornerDoubleGold({
  caneColor,
  flipX = false,
  flipY = false,
}: {
  caneColor: string;
  flipX?: boolean;
  flipY?: boolean;
}) {
  const transformClass = [
    flipX ? '-scale-x-100' : '',
    flipY ? '-scale-y-100' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      viewBox="0 0 96 96"
      className={`h-24 w-24 ${transformClass}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M6 96 V6 H96" stroke={caneColor} strokeWidth="0.95" strokeOpacity="0.56" />
      <path d="M11 96 V11 H96" stroke={caneColor} strokeWidth="0.65" strokeOpacity="0.4" />
      {/* Vintage Art Deco stepped corner knot */}
      <path
        d="M6 22 H22 V6 M11 16 H16 V11"
        stroke={caneColor}
        strokeWidth="0.75"
        strokeOpacity="0.58"
      />
      <rect
        x="14"
        y="14"
        width="5"
        height="5"
        transform="rotate(45 16.5 16.5)"
        fill={caneColor}
        fillOpacity="0.2"
        stroke={caneColor}
        strokeWidth="0.7"
        strokeOpacity="0.6"
      />
      <circle cx="34" cy="8.5" r="1.3" fill={caneColor} fillOpacity="0.48" />
      <circle cx="8.5" cy="34" r="1.3" fill={caneColor} fillOpacity="0.48" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Malay Songket / Islamic Geometric Lattice Corner                        */
/* -------------------------------------------------------------------------- */
function CornerSongketMedallion({
  caneColor,
  leafColor,
  flipX = false,
  flipY = false,
}: {
  caneColor: string;
  leafColor: string;
  flipX?: boolean;
  flipY?: boolean;
}) {
  const transformClass = [
    flipX ? '-scale-x-100' : '',
    flipY ? '-scale-y-100' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      viewBox="0 0 96 96"
      className={`h-24 w-24 ${transformClass}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M5 96 V5 H96" stroke={caneColor} strokeWidth="0.9" strokeOpacity="0.55" />
      <path d="M14 96 V14 H96" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.36" />
      {/* 8-point Songket corner medallion */}
      <g transform="translate(20 20)">
        <rect
          x="-8"
          y="-8"
          width="16"
          height="16"
          fill={caneColor}
          fillOpacity="0.12"
          stroke={caneColor}
          strokeWidth="0.75"
          strokeOpacity="0.65"
        />
        <rect
          x="-8"
          y="-8"
          width="16"
          height="16"
          transform="rotate(45)"
          stroke={leafColor}
          strokeWidth="0.7"
          strokeOpacity="0.5"
        />
        <circle cx="0" cy="0" r="2.2" fill={caneColor} fillOpacity="0.5" />
      </g>
      {/* Pucuk rebung diamond accents */}
      <path
        d="M36 9.5 L42 6 L48 9.5 L42 13 Z M56 9.5 L62 6 L68 9.5 L62 13 Z"
        fill={caneColor}
        fillOpacity="0.14"
        stroke={caneColor}
        strokeWidth="0.6"
        strokeOpacity="0.45"
      />
      <path
        d="M9.5 36 L6 42 L9.5 48 L13 42 Z M9.5 56 L6 62 L9.5 68 L13 62 Z"
        fill={caneColor}
        fillOpacity="0.14"
        stroke={caneColor}
        strokeWidth="0.6"
        strokeOpacity="0.45"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Pressed Wildflower & Fern Corner                                        */
/* -------------------------------------------------------------------------- */
function CornerWildflowerFern({
  caneColor,
  leafColor,
  flipX = false,
  flipY = false,
  breezeMotion = false,
}: {
  caneColor: string;
  leafColor: string;
  flipX?: boolean;
  flipY?: boolean;
  breezeMotion?: boolean;
}) {
  const transformClass = [
    flipX ? '-scale-x-100' : '',
    flipY ? '-scale-y-100' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={transformClass}>
      <svg
        viewBox="0 0 112 112"
        className={`h-24 w-24 sm:h-28 sm:w-28 ${
          breezeMotion ? 'animate-botanical-sway' : ''
        }`}
        fill="none"
        aria-hidden="true"
      >
        {/* Subtle outer hairline */}
        <path
          d="M7 112 V14 C7 10 10 7 14 7 H112"
          stroke={caneColor}
          strokeWidth="0.55"
          strokeOpacity="0.32"
        />
        {/* Feathery fern stem arching through corner */}
        <path
          d="M15 98 C16 64 22 36 36 22 C52 12 76 14 96 15"
          stroke={leafColor}
          strokeWidth="0.8"
          strokeOpacity="0.52"
          strokeLinecap="round"
        />
        {/* Delicate fern pinnae along curve */}
        <path
          d="M16 82 L22 77 M16 82 L11 76 M18 68 L25 63 M18 68 L12 62 M21 53 L28 49 M21 53 L15 47 M26 39 L34 36 M26 39 L20 33 M48 18 L53 24 M48 18 L52 12 M64 15 L69 21 M64 15 L68 10 M80 15 L84 20 M80 15 L84 10"
          stroke={leafColor}
          strokeWidth="0.7"
          strokeOpacity="0.46"
          strokeLinecap="round"
        />
        {/* Pressed 5-petal wildflower bloom */}
        <g transform="translate(30, 27)">
          <circle cx="0" cy="-5" r="2.6" fill={caneColor} fillOpacity="0.2" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.55" />
          <circle cx="4.8" cy="-1.5" r="2.6" fill={caneColor} fillOpacity="0.2" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.55" />
          <circle cx="3" cy="4.2" r="2.6" fill={caneColor} fillOpacity="0.2" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.55" />
          <circle cx="-3" cy="4.2" r="2.6" fill={caneColor} fillOpacity="0.2" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.55" />
          <circle cx="-4.8" cy="-1.5" r="2.6" fill={caneColor} fillOpacity="0.2" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.55" />
          <circle cx="0" cy="0" r="1.8" fill={leafColor} fillOpacity="0.5" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Full-height continuous stationery border framing the entire inner invitation container
 * from top header down past parents, countdown, venue map, RSVP, and footer.
 */
export function NaturalSideBorders({
  theme,
  borderId = 'rattan-vine',
  breezeMotion = false,
}: NaturalSideBordersProps) {
  const uid = useId().replace(/:/g, '');

  if (borderId === 'clean-minimal') {
    return null;
  }

  const leftPatternId = `inner-border-left-${borderId}-${uid}`;
  const rightPatternId = `inner-border-right-${borderId}-${uid}`;
  const leafColor = theme.accent;
  const caneColor = theme.goldFoil;

  const renderRattanVineTile = () => (
    <>
      <line x1="5" y1="0" x2="5" y2="240" stroke={caneColor} strokeWidth="0.75" strokeOpacity="0.42" />
      <line x1="9" y1="0" x2="9" y2="240" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.32" />
      <path
        d="M5 12 L9 6 M5 28 L9 22 M5 44 L9 38 M5 60 L9 54 M5 76 L9 70 M5 92 L9 86 M5 108 L9 102 M5 124 L9 118 M5 140 L9 134 M5 156 L9 150 M5 172 L9 166 M5 188 L9 182 M5 204 L9 198 M5 220 L9 214 M5 236 L9 230"
        stroke={caneColor}
        strokeWidth="0.55"
        strokeOpacity="0.36"
      />
      <path d="M3.5 60 H10.5 M3.5 180 H10.5" stroke={caneColor} strokeWidth="0.75" strokeOpacity="0.45" />
      <path
        d="M13 0 C17 30, 11 60, 15 90 C19 120, 12 150, 15 180 C18 210, 11 225, 13 240"
        fill="none"
        stroke={leafColor}
        strokeWidth="0.85"
        strokeOpacity="0.44"
      />
      <path
        d="M15 44 C22 52, 22 68, 15 78 M14 152 C22 162, 21 178, 15 188"
        fill="none"
        stroke={caneColor}
        strokeWidth="0.6"
        strokeOpacity="0.38"
      />
      <path
        d="M14 26 C18 18, 24 13, 27 8 C21 10, 16 17, 14 26 Z"
        fill={leafColor}
        fillOpacity="0.14"
        stroke={leafColor}
        strokeWidth="0.75"
        strokeOpacity="0.46"
      />
      <path d="M15 24 Q20 16 25 10" fill="none" stroke={leafColor} strokeWidth="0.45" strokeOpacity="0.34" />
      <path
        d="M14 40 C10 34, 10 27, 11 22 C13 27, 15 33, 14 40 Z"
        fill={caneColor}
        fillOpacity="0.14"
        stroke={caneColor}
        strokeWidth="0.65"
        strokeOpacity="0.42"
      />
      <path
        d="M15 58 C20 53, 25 49, 28 43 C22 44, 17 50, 15 58 Z"
        fill={caneColor}
        fillOpacity="0.14"
        stroke={caneColor}
        strokeWidth="0.7"
        strokeOpacity="0.46"
      />
      <path
        d="M15 76 C20 71, 24 67, 26 62 C21 63, 17 68, 15 76 Z"
        fill={leafColor}
        fillOpacity="0.16"
        stroke={leafColor}
        strokeWidth="0.7"
        strokeOpacity="0.44"
      />
      <path d="M15 112 C18 109, 21 107, 23 105" fill="none" stroke={leafColor} strokeWidth="0.65" strokeOpacity="0.42" />
      <g transform="translate(24, 104) rotate(32)">
        <path d="M0 2 C-2.2 0 -2 -4 0 -6 C2 -4 2.2 0 0 2 Z" fill={caneColor} fillOpacity="0.22" stroke={caneColor} strokeWidth="0.65" strokeOpacity="0.54" />
        <path d="M-0.5 2 C-3 0.5 -3.5 -2.5 -2.2 -4.5 C-1 -3 -0.5 -0.5 -0.5 2 Z" fill={leafColor} fillOpacity="0.16" stroke={leafColor} strokeWidth="0.55" strokeOpacity="0.45" />
        <path d="M0.5 2 C3 0.5 3.5 -2.5 2.2 -4.5 C1 -3 0.5 -0.5 0.5 2 Z" fill={leafColor} fillOpacity="0.16" stroke={leafColor} strokeWidth="0.55" strokeOpacity="0.45" />
      </g>
      <path
        d="M15 138 C20 131, 25 126, 28 120 C22 122, 17 129, 15 138 Z"
        fill={leafColor}
        fillOpacity="0.14"
        stroke={leafColor}
        strokeWidth="0.75"
        strokeOpacity="0.46"
      />
      <path d="M16 136 Q21 128 26 122" fill="none" stroke={leafColor} strokeWidth="0.45" strokeOpacity="0.34" />
      <path
        d="M14 162 C19 157, 24 152, 27 146 C21 148, 16 154, 14 162 Z"
        fill={caneColor}
        fillOpacity="0.14"
        stroke={caneColor}
        strokeWidth="0.7"
        strokeOpacity="0.46"
      />
      <path
        d="M15 190 C19 184, 24 180, 26 175 C21 177, 17 182, 15 190 Z"
        fill={leafColor}
        fillOpacity="0.15"
        stroke={leafColor}
        strokeWidth="0.7"
        strokeOpacity="0.44"
      />
      <path d="M13 218 C17 215, 20 213, 22 211" fill="none" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.4" />
      <path
        d="M21 212 C23 209, 25.5 208, 27 207 C26 209.5, 24 211.5, 21 212 Z"
        fill={caneColor}
        fillOpacity="0.24"
        stroke={caneColor}
        strokeWidth="0.6"
        strokeOpacity="0.52"
      />
      <path
        d="M13 232 C10 227, 10 222, 11 218 C13 222, 14 227, 13 232 Z"
        fill={leafColor}
        fillOpacity="0.14"
        stroke={leafColor}
        strokeWidth="0.65"
        strokeOpacity="0.42"
      />
    </>
  );

  const renderDoubleGoldTile = () => (
    <>
      <line x1="6" y1="0" x2="6" y2="160" stroke={caneColor} strokeWidth="0.95" strokeOpacity="0.56" />
      <line x1="11" y1="0" x2="11" y2="160" stroke={caneColor} strokeWidth="0.65" strokeOpacity="0.4" />
      <rect
        x="6.5"
        y="78"
        width="4"
        height="4"
        transform="rotate(45 8.5 80)"
        fill={caneColor}
        fillOpacity="0.24"
        stroke={caneColor}
        strokeWidth="0.6"
        strokeOpacity="0.55"
      />
      <circle cx="8.5" cy="36" r="1" fill={caneColor} fillOpacity="0.42" />
      <circle cx="8.5" cy="124" r="1" fill={caneColor} fillOpacity="0.42" />
    </>
  );

  const renderSongketLatticeTile = () => (
    <>
      <line x1="5" y1="0" x2="5" y2="120" stroke={caneColor} strokeWidth="0.9" strokeOpacity="0.55" />
      <line x1="14" y1="0" x2="14" y2="120" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.38" />
      <path
        d="M9.5 0 L13.5 15 L9.5 30 L5.5 15 Z M9.5 30 L13.5 45 L9.5 60 L5.5 45 Z M9.5 60 L13.5 75 L9.5 90 L5.5 75 Z M9.5 90 L13.5 105 L9.5 120 L5.5 105 Z"
        fill={caneColor}
        fillOpacity="0.1"
        stroke={caneColor}
        strokeWidth="0.6"
        strokeOpacity="0.46"
      />
      <circle cx="9.5" cy="15" r="1.1" fill={leafColor} fillOpacity="0.42" />
      <circle cx="9.5" cy="45" r="1.1" fill={caneColor} fillOpacity="0.5" />
      <circle cx="9.5" cy="75" r="1.1" fill={leafColor} fillOpacity="0.42" />
      <circle cx="9.5" cy="105" r="1.1" fill={caneColor} fillOpacity="0.5" />
    </>
  );

  const renderWildflowerFernTile = () => (
    <>
      <line x1="7" y1="0" x2="7" y2="240" stroke={caneColor} strokeWidth="0.55" strokeOpacity="0.3" />
      <path
        d="M12 0 C15 40, 10 80, 14 120 C18 160, 11 200, 12 240"
        fill="none"
        stroke={leafColor}
        strokeWidth="0.75"
        strokeOpacity="0.42"
      />
      {/* Feathery fern pinnae */}
      <path
        d="M13 20 L21 15 M13 20 L8 15 M14 34 L22 29 M14 34 L8 30 M13 48 L20 44 M13 48 L8 44 M13 136 L21 131 M13 136 L8 131 M14 150 L22 145 M14 150 L9 146 M14 164 L21 160 M14 164 L9 160"
        stroke={leafColor}
        strokeWidth="0.65"
        strokeOpacity="0.46"
        strokeLinecap="round"
      />
      {/* Small pressed 5-petal blossom 1 */}
      <path d="M13 84 C17 81, 20 79, 23 77" fill="none" stroke={leafColor} strokeWidth="0.6" strokeOpacity="0.4" />
      <g transform="translate(24, 76)">
        <circle cx="0" cy="-3.2" r="1.8" fill={caneColor} fillOpacity="0.22" stroke={caneColor} strokeWidth="0.5" strokeOpacity="0.55" />
        <circle cx="3" cy="-1" r="1.8" fill={caneColor} fillOpacity="0.22" stroke={caneColor} strokeWidth="0.5" strokeOpacity="0.55" />
        <circle cx="1.9" cy="2.6" r="1.8" fill={caneColor} fillOpacity="0.22" stroke={caneColor} strokeWidth="0.5" strokeOpacity="0.55" />
        <circle cx="-1.9" cy="2.6" r="1.8" fill={caneColor} fillOpacity="0.22" stroke={caneColor} strokeWidth="0.5" strokeOpacity="0.55" />
        <circle cx="-3" cy="-1" r="1.8" fill={caneColor} fillOpacity="0.22" stroke={caneColor} strokeWidth="0.5" strokeOpacity="0.55" />
        <circle cx="0" cy="0" r="1.2" fill={leafColor} fillOpacity="0.5" />
      </g>
      {/* Small pressed blossom 2 */}
      <path d="M13 202 C17 199, 20 197, 23 195" fill="none" stroke={caneColor} strokeWidth="0.6" strokeOpacity="0.4" />
      <g transform="translate(24, 194)">
        <circle cx="0" cy="-2.8" r="1.6" fill={leafColor} fillOpacity="0.18" stroke={leafColor} strokeWidth="0.5" strokeOpacity="0.5" />
        <circle cx="2.7" cy="-0.8" r="1.6" fill={leafColor} fillOpacity="0.18" stroke={leafColor} strokeWidth="0.5" strokeOpacity="0.5" />
        <circle cx="1.7" cy="2.3" r="1.6" fill={leafColor} fillOpacity="0.18" stroke={leafColor} strokeWidth="0.5" strokeOpacity="0.5" />
        <circle cx="-1.7" cy="2.3" r="1.6" fill={leafColor} fillOpacity="0.18" stroke={leafColor} strokeWidth="0.5" strokeOpacity="0.5" />
        <circle cx="-2.7" cy="-0.8" r="1.6" fill={leafColor} fillOpacity="0.18" stroke={leafColor} strokeWidth="0.5" strokeOpacity="0.5" />
        <circle cx="0" cy="0" r="1.1" fill={caneColor} fillOpacity="0.55" />
      </g>
    </>
  );

  const tileHeight =
    borderId === 'double-gold' ? 160 : borderId === 'songket-lattice' ? 120 : 240;
  const tileWidth = borderId === 'double-gold' || borderId === 'songket-lattice' ? 20 : 32;

  const renderTileContent = () => {
    switch (borderId) {
      case 'double-gold':
        return renderDoubleGoldTile();
      case 'songket-lattice':
        return renderSongketLatticeTile();
      case 'wildflower-fern':
        return renderWildflowerFernTile();
      case 'rattan-vine':
      default:
        return renderRattanVineTile();
    }
  };

  const renderCorner = (flipX: boolean, flipY: boolean) => {
    switch (borderId) {
      case 'double-gold':
        return <CornerDoubleGold caneColor={caneColor} flipX={flipX} flipY={flipY} />;
      case 'songket-lattice':
        return (
          <CornerSongketMedallion
            caneColor={caneColor}
            leafColor={leafColor}
            flipX={flipX}
            flipY={flipY}
          />
        );
      case 'wildflower-fern':
        return (
          <CornerWildflowerFern
            caneColor={caneColor}
            leafColor={leafColor}
            flipX={flipX}
            flipY={flipY}
            breezeMotion={breezeMotion}
          />
        );
      case 'rattan-vine':
      default:
        return (
          <CornerRattanBotanical
            caneColor={caneColor}
            leafColor={leafColor}
            flipX={flipX}
            flipY={flipY}
            breezeMotion={breezeMotion}
          />
        );
    }
  };

  const topLineClass =
    borderId === 'double-gold'
      ? 'top-[6px] right-24 left-24'
      : borderId === 'songket-lattice'
        ? 'top-[5px] right-24 left-24'
        : 'top-[5px] right-24 left-24 sm:right-28 sm:left-28';

  const secondTopLineClass =
    borderId === 'double-gold'
      ? 'top-[11px] right-24 left-24'
      : borderId === 'songket-lattice'
        ? 'top-[14px] right-24 left-24'
        : 'top-[9px] right-24 left-24 sm:right-28 sm:left-28';

  const bottomLineClass =
    borderId === 'double-gold'
      ? 'right-24 bottom-[6px] left-24'
      : borderId === 'songket-lattice'
        ? 'right-24 bottom-[5px] left-24'
        : 'right-24 bottom-[5px] left-24 sm:right-28 sm:left-28';

  const secondBottomLineClass =
    borderId === 'double-gold'
      ? 'right-24 bottom-[11px] left-24'
      : borderId === 'songket-lattice'
        ? 'right-24 bottom-[14px] left-24'
        : 'right-24 bottom-[9px] left-24 sm:right-28 sm:left-28';

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      style={{
        filter: 'drop-shadow(0 1.5px 2px rgba(36, 31, 28, 0.14))',
      }}
      aria-hidden="true"
    >
      {/* Top & bottom connecting stationery hairlines */}
      <div
        className={`absolute h-px ${topLineClass}`}
        style={{ backgroundColor: caneColor, opacity: 0.42 }}
      />
      {borderId !== 'wildflower-fern' ? (
        <div
          className={`absolute h-px ${secondTopLineClass}`}
          style={{ backgroundColor: caneColor, opacity: 0.25 }}
        />
      ) : null}
      <div
        className={`absolute h-px ${bottomLineClass}`}
        style={{ backgroundColor: caneColor, opacity: 0.42 }}
      />
      {borderId !== 'wildflower-fern' ? (
        <div
          className={`absolute h-px ${secondBottomLineClass}`}
          style={{ backgroundColor: caneColor, opacity: 0.25 }}
        />
      ) : null}

      {/* Four classic corner flourishes */}
      <div className="absolute top-0 left-0">{renderCorner(false, false)}</div>
      <div className="absolute top-0 right-0">{renderCorner(true, false)}</div>
      <div className="absolute bottom-0 left-0">{renderCorner(false, true)}</div>
      <div className="absolute right-0 bottom-0">{renderCorner(true, true)}</div>

      {/* Full-Height Continuous Left Side Border (100% span between top & bottom corners) */}
      <div className="absolute top-24 bottom-24 left-0 w-7 sm:top-28 sm:bottom-28 sm:w-8">
        <svg className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <pattern
              id={leftPatternId}
              width={tileWidth}
              height={tileHeight}
              patternUnits="userSpaceOnUse"
            >
              {renderTileContent()}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${leftPatternId})`} />
        </svg>
      </div>

      {/* Full-Height Continuous Right Side Border (mirrored & staggered) */}
      <div className="absolute top-24 right-0 bottom-24 w-7 -scale-x-100 sm:top-28 sm:bottom-28 sm:w-8">
        <svg className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <pattern
              id={rightPatternId}
              width={tileWidth}
              height={tileHeight}
              patternUnits="userSpaceOnUse"
              patternTransform={
                borderId === 'rattan-vine' || borderId === 'wildflower-fern'
                  ? 'translate(0, 115)'
                  : undefined
              }
            >
              {renderTileContent()}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${rightPatternId})`} />
        </svg>
      </div>
    </div>
  );
}
