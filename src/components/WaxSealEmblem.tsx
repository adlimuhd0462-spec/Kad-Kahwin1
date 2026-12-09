import { useId } from 'react';
import { WAX_SEAL_PRESETS } from '../data/themes';
import { WaxSealColorId } from '../types/wedding';

interface WaxSealEmblemProps {
  colorId: WaxSealColorId;
  size?: number;
  className?: string;
}

export function WaxSealEmblem({
  colorId,
  size = 64,
  className = '',
}: WaxSealEmblemProps) {
  const palette = WAX_SEAL_PRESETS[colorId] ?? WAX_SEAL_PRESETS['antique-gold'];
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={`select-none drop-shadow-sm ${className}`}
      aria-label={`${palette.name} botanical wax seal`}
    >
      <defs>
        <radialGradient id={`wax-body-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="55%" stopColor={palette.base} />
          <stop offset="100%" stopColor={palette.shadow} />
        </radialGradient>
        <radialGradient id={`wax-inner-${uid}`} cx="65%" cy="70%" r="65%">
          <stop offset="0%" stopColor={palette.highlight} stopOpacity="0.45" />
          <stop offset="60%" stopColor={palette.base} stopOpacity="0.9" />
          <stop offset="100%" stopColor={palette.shadow} />
        </radialGradient>
      </defs>

      {/* Organic uneven poured wax perimeter */}
      <path
        d="M41.5 4.2C49.6 4.4 58.2 7.1 64.5 12.6C70.6 18 75.5 26 75.8 34.8C76.2 44.3 73.1 53.7 66.8 61.1C60.5 68.5 51.3 74.6 41.2 75.6C31.2 76.6 20.6 72.7 13.7 65.5C6.8 58.2 3.9 47.4 4.5 37.2C5.1 26.8 9.8 16.4 17.8 10.6C24.9 5.5 33.4 4 41.5 4.2Z"
        fill={`url(#wax-body-${uid})`}
      />

      {/* Pressed outer wax lip */}
      <circle
        cx="40"
        cy="40"
        r="26"
        fill={`url(#wax-inner-${uid})`}
        stroke={palette.rim}
        strokeWidth="1.6"
      />
      <circle
        cx="40"
        cy="40"
        r="22.5"
        stroke={palette.highlight}
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />

      {/* Embossed olive branch motif */}
      <g stroke={palette.emboss} strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 55C40 45 40 35 42 25" strokeWidth="1.7" />
        <path
          d="M40.3 46C35.5 45 32.3 41.8 31 37.5C35.2 38.2 38.6 41.2 40.3 46Z"
          fill={palette.emboss}
          fillOpacity="0.32"
          strokeWidth="1.3"
        />
        <path
          d="M40.7 41.5C45.3 40.3 48.8 37.1 50.2 32.8C45.8 33.5 42.3 36.7 40.7 41.5Z"
          fill={palette.emboss}
          fillOpacity="0.32"
          strokeWidth="1.3"
        />
        <path
          d="M41.1 35C36.8 33.8 34.1 30.8 33.1 26.8C37 27.6 39.8 30.5 41.1 35Z"
          fill={palette.emboss}
          fillOpacity="0.32"
          strokeWidth="1.3"
        />
        <path
          d="M41.6 30.2C45.4 29 48.2 26.4 49.4 22.8C45.7 23.6 42.9 26.2 41.6 30.2Z"
          fill={palette.emboss}
          fillOpacity="0.32"
          strokeWidth="1.3"
        />
        <circle cx="37.2" cy="48.5" r="1.6" fill={palette.emboss} fillOpacity="0.55" strokeWidth="0.8" />
        <circle cx="44.2" cy="43.8" r="1.5" fill={palette.emboss} fillOpacity="0.55" strokeWidth="0.8" />
        <circle cx="38.2" cy="37.2" r="1.4" fill={palette.emboss} fillOpacity="0.55" strokeWidth="0.8" />
      </g>
    </svg>
  );
}
