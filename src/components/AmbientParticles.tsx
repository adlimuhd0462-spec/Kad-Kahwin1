import type { CSSProperties } from 'react';
import { ThemePalette } from '../data/themes';
import { AmbientParticleId } from '../types/wedding';

interface AmbientParticlesProps {
  effect?: AmbientParticleId;
  theme: ThemePalette;
}

interface ParticleSpec {
  left: string;
  top?: string;
  size: number;
  dur: string;
  delay: string;
  drift: string;
  opacity: number;
  blurPx?: number;
}

const GOLD_DUST_SPECS: ParticleSpec[] = [
  { left: '6%', top: '18%', size: 3, dur: '9.5s', delay: '0s', drift: '10px', opacity: 0.45 },
  { left: '11%', top: '42%', size: 2.5, dur: '11.2s', delay: '1.4s', drift: '-8px', opacity: 0.35 },
  { left: '5%', top: '68%', size: 3.5, dur: '10.4s', delay: '2.8s', drift: '14px', opacity: 0.42 },
  { left: '9%', top: '86%', size: 2.5, dur: '12s', delay: '0.6s', drift: '-10px', opacity: 0.38 },
  { left: '92%', top: '22%', size: 3, dur: '10.1s', delay: '1.1s', drift: '-12px', opacity: 0.45 },
  { left: '88%', top: '48%', size: 2.5, dur: '11.5s', delay: '3.2s', drift: '9px', opacity: 0.36 },
  { left: '94%', top: '72%', size: 3.5, dur: '9.8s', delay: '2.1s', drift: '-10px', opacity: 0.44 },
  { left: '90%', top: '90%', size: 2.5, dur: '11.8s', delay: '4.0s', drift: '8px', opacity: 0.34 },
  { left: '24%', top: '34%', size: 2, dur: '12.5s', delay: '2.5s', drift: '6px', opacity: 0.24 },
  { left: '76%', top: '60%', size: 2, dur: '12.2s', delay: '0.9s', drift: '-6px', opacity: 0.24 },
];

const ROSE_PETAL_SPECS: ParticleSpec[] = [
  { left: '7%', size: 11, dur: '13.5s', delay: '0s', drift: '18px', opacity: 0.44 },
  { left: '15%', size: 9, dur: '15.5s', delay: '3.2s', drift: '-14px', opacity: 0.36 },
  { left: '83%', size: 10, dur: '14.2s', delay: '1.5s', drift: '-18px', opacity: 0.42 },
  { left: '91%', size: 12, dur: '16s', delay: '4.6s', drift: '14px', opacity: 0.4 },
  { left: '10%', size: 9, dur: '14.8s', delay: '6.8s', drift: '12px', opacity: 0.35 },
  { left: '88%', size: 10, dur: '13.9s', delay: '8.1s', drift: '-15px', opacity: 0.38 },
  { left: '28%', size: 8, dur: '17s', delay: '2.3s', drift: '10px', opacity: 0.25 },
  { left: '72%', size: 8, dur: '16.5s', delay: '5.5s', drift: '-10px', opacity: 0.25 },
];

const SNOWFLAKE_SPECS: ParticleSpec[] = [
  { left: '6%', size: 9, dur: '14s', delay: '0s', drift: '18px', opacity: 0.72, blurPx: 0.6 },
  { left: '14%', size: 5, dur: '17.5s', delay: '2.1s', drift: '-14px', opacity: 0.6, blurPx: 0.3 },
  { left: '22%', size: 11, dur: '15.2s', delay: '5.4s', drift: '20px', opacity: 0.52, blurPx: 1.4 },
  { left: '34%', size: 4, dur: '18.5s', delay: '1.3s', drift: '-11px', opacity: 0.55, blurPx: 0.2 },
  { left: '48%', size: 7, dur: '16.2s', delay: '7.6s', drift: '15px', opacity: 0.48, blurPx: 0.8 },
  { left: '62%', size: 5, dur: '17s', delay: '3.8s', drift: '-16px', opacity: 0.52, blurPx: 0.3 },
  { left: '74%', size: 10, dur: '14.8s', delay: '6.2s', drift: '19px', opacity: 0.58, blurPx: 1.2 },
  { left: '84%', size: 6, dur: '16.8s', delay: '0.7s', drift: '-15px', opacity: 0.65, blurPx: 0.5 },
  { left: '91%', size: 8, dur: '15.4s', delay: '4.3s', drift: '17px', opacity: 0.7, blurPx: 0.8 },
  { left: '95%', size: 4.5, dur: '18.2s', delay: '8.9s', drift: '-12px', opacity: 0.58, blurPx: 0.3 },
  { left: '11%', size: 7, dur: '16s', delay: '9.5s', drift: '14px', opacity: 0.62, blurPx: 0.6 },
  { left: '87%', size: 11, dur: '13.8s', delay: '10.6s', drift: '-18px', opacity: 0.5, blurPx: 1.3 },
];

export function AmbientParticles({
  effect = 'gold-dust',
  theme,
}: AmbientParticlesProps) {
  if (!effect || effect === 'none') {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 mx-auto max-w-[480px] overflow-hidden"
      aria-hidden="true"
    >
      {effect === 'gold-dust'
        ? GOLD_DUST_SPECS.map((p, idx) => (
            <span
              key={`dust-${idx}`}
              className="animate-ambient-float absolute rounded-full"
              style={
                {
                  left: p.left,
                  top: p.top,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: theme.goldFoil,
                  boxShadow: `0 0 ${p.size * 2}px ${theme.goldFoil}`,
                  '--dur': p.dur,
                  '--delay': p.delay,
                  '--drift-x': p.drift,
                  '--particle-opacity': p.opacity,
                } as CSSProperties
              }
            />
          ))
        : null}

      {effect === 'rose-petals'
        ? ROSE_PETAL_SPECS.map((p, idx) => (
            <svg
              key={`petal-${idx}`}
              viewBox="0 0 16 16"
              className="animate-ambient-petal absolute -top-6"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--dur': p.dur,
                  '--delay': p.delay,
                  '--drift-x': p.drift,
                  '--particle-opacity': p.opacity,
                } as CSSProperties
              }
              fill="none"
            >
              <path
                d="M8 1 C12 3, 14 8, 11 13 C8 15, 4 14, 3 10 C2 6, 4 3, 8 1 Z"
                fill="#D4959B"
                fillOpacity="0.65"
                stroke="#B8747B"
                strokeWidth="0.6"
                strokeOpacity="0.4"
              />
            </svg>
          ))
        : null}

      {effect === 'soft-snowfall'
        ? SNOWFLAKE_SPECS.map((p, idx) => (
            <span
              key={`snow-${idx}`}
              className="animate-ambient-snow absolute -top-6 rounded-full"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  background:
                    'radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.62) 45%, rgba(255,255,255,0) 76%)',
                  boxShadow: '0 0 6px rgba(255, 255, 255, 0.55)',
                  filter: p.blurPx ? `blur(${p.blurPx}px)` : undefined,
                  '--dur': p.dur,
                  '--delay': p.delay,
                  '--drift-x': p.drift,
                  '--particle-opacity': p.opacity,
                } as CSSProperties
              }
            />
          ))
        : null}
    </div>
  );
}
