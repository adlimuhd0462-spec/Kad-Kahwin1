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
}

const GOLD_DUST_SPECS: ParticleSpec[] = [
  { left: '6%', top: '18%', size: 3, dur: '8.5s', delay: '0s', drift: '10px', opacity: 0.45 },
  { left: '11%', top: '42%', size: 2.5, dur: '10.2s', delay: '1.4s', drift: '-8px', opacity: 0.35 },
  { left: '5%', top: '68%', size: 3.5, dur: '9.4s', delay: '2.8s', drift: '14px', opacity: 0.42 },
  { left: '9%', top: '86%', size: 2.5, dur: '11s', delay: '0.6s', drift: '-10px', opacity: 0.38 },
  { left: '92%', top: '22%', size: 3, dur: '9.1s', delay: '1.1s', drift: '-12px', opacity: 0.45 },
  { left: '88%', top: '48%', size: 2.5, dur: '10.5s', delay: '3.2s', drift: '9px', opacity: 0.36 },
  { left: '94%', top: '72%', size: 3.5, dur: '8.8s', delay: '2.1s', drift: '-10px', opacity: 0.44 },
  { left: '90%', top: '90%', size: 2.5, dur: '10.8s', delay: '4.0s', drift: '8px', opacity: 0.34 },
  { left: '24%', top: '34%', size: 2, dur: '12s', delay: '2.5s', drift: '6px', opacity: 0.24 },
  { left: '76%', top: '60%', size: 2, dur: '11.4s', delay: '0.9s', drift: '-6px', opacity: 0.24 },
];

const ROSE_PETAL_SPECS: ParticleSpec[] = [
  { left: '7%', size: 11, dur: '12.5s', delay: '0s', drift: '18px', opacity: 0.44 },
  { left: '15%', size: 9, dur: '14.5s', delay: '3.2s', drift: '-14px', opacity: 0.36 },
  { left: '83%', size: 10, dur: '13.2s', delay: '1.5s', drift: '-18px', opacity: 0.42 },
  { left: '91%', size: 12, dur: '15s', delay: '4.6s', drift: '14px', opacity: 0.4 },
  { left: '10%', size: 9, dur: '13.8s', delay: '6.8s', drift: '12px', opacity: 0.35 },
  { left: '88%', size: 10, dur: '12.9s', delay: '8.1s', drift: '-15px', opacity: 0.38 },
  { left: '28%', size: 8, dur: '16s', delay: '2.3s', drift: '10px', opacity: 0.25 },
  { left: '72%', size: 8, dur: '15.5s', delay: '5.5s', drift: '-10px', opacity: 0.25 },
];

const FIREFLY_SPECS: ParticleSpec[] = [
  { left: '6%', top: '16%', size: 14, dur: '6.2s', delay: '0s', drift: '8px', opacity: 0.45 },
  { left: '11%', top: '38%', size: 18, dur: '7.4s', delay: '1.8s', drift: '-10px', opacity: 0.36 },
  { left: '7%', top: '62%', size: 12, dur: '5.8s', delay: '0.9s', drift: '9px', opacity: 0.42 },
  { left: '10%', top: '84%', size: 16, dur: '7.1s', delay: '2.7s', drift: '-8px', opacity: 0.38 },
  { left: '92%', top: '20%', size: 16, dur: '6.8s', delay: '1.2s', drift: '-9px', opacity: 0.44 },
  { left: '89%', top: '46%', size: 12, dur: '5.9s', delay: '3.1s', drift: '10px', opacity: 0.38 },
  { left: '93%', top: '70%', size: 18, dur: '7.6s', delay: '0.5s', drift: '-7px', opacity: 0.4 },
  { left: '88%', top: '88%', size: 14, dur: '6.4s', delay: '2.2s', drift: '8px', opacity: 0.34 },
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

      {effect === 'fireflies-bokeh'
        ? FIREFLY_SPECS.map((p, idx) => (
            <span
              key={`firefly-${idx}`}
              className="animate-ambient-firefly absolute rounded-full"
              style={
                {
                  left: p.left,
                  top: p.top,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  background: `radial-gradient(circle, ${theme.goldFoil} 0%, rgba(255,255,255,0) 72%)`,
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
