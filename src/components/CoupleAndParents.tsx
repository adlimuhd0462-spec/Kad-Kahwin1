import { motion } from 'motion/react';
import { ThemePalette } from '../data/themes';
import { WeddingData } from '../types/wedding';

interface CoupleAndParentsProps {
  data: WeddingData;
  theme: ThemePalette;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function CoupleAndParents({ data, theme }: CoupleAndParentsProps) {
  const monogram =
    data.coverMonogram?.trim() ||
    `${(data.brideNickname || 'A').trim().charAt(0).toUpperCase()} & ${(data.groomNickname || 'H').trim().charAt(0).toUpperCase()}`;

  return (
    <section className="px-10 pt-12 pb-10 text-center sm:px-11">
      {/* Bespoke Embossed Monogram Crest Medallion */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
        className="mb-6 flex flex-col items-center"
      >
        <div className="relative flex items-center justify-center">
          {/* Left botanical sprig */}
          <svg
            viewBox="0 0 38 24"
            className="h-5 w-8 opacity-75"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M36 14 C25 14, 15 10, 6 4"
              stroke={theme.goldFoil}
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <path
              d="M24 13 C22 8, 19 6, 16 5 C17 9, 20 11, 24 13 Z M15 10 C12 6, 9 5, 6 5 C8 8, 11 10, 15 10 Z"
              fill={theme.goldFoil}
              fillOpacity="0.22"
              stroke={theme.goldFoil}
              strokeWidth="0.7"
            />
          </svg>

          {/* Double Gold Hairline Medallion */}
          <div
            className="relative mx-2 flex h-16 w-16 items-center justify-center rounded-full border"
            style={{
              borderColor: theme.goldFoil,
              backgroundColor: theme.elevatedBg,
              boxShadow:
                '0 8px 20px -8px rgba(28, 22, 18, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
            }}
          >
            <div
              className="pointer-events-none absolute inset-1.5 rounded-full border opacity-65"
              style={{ borderColor: theme.goldFoil }}
              aria-hidden="true"
            />
            <span
              className="font-serif-editorial text-lg font-medium tracking-tight"
              style={{ color: theme.inkPrimary }}
            >
              {monogram}
            </span>
          </div>

          {/* Right mirrored botanical sprig */}
          <svg
            viewBox="0 0 38 24"
            className="h-5 w-8 -scale-x-100 opacity-75"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M36 14 C25 14, 15 10, 6 4"
              stroke={theme.goldFoil}
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <path
              d="M24 13 C22 8, 19 6, 16 5 C17 9, 20 11, 24 13 Z M15 10 C12 6, 9 5, 6 5 C8 8, 11 10, 15 10 Z"
              fill={theme.goldFoil}
              fillOpacity="0.22"
              stroke={theme.goldFoil}
              strokeWidth="0.7"
            />
          </svg>
        </div>

        <p
          className="mt-3 text-[10px] font-medium tracking-[0.26em] uppercase"
          style={{ color: theme.inkMuted }}
        >
          Bismillahirrahmanirrahim
        </p>
      </motion.div>

      {/* Formal Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06, duration: 0.55, ease: EASE_EDITORIAL }}
      >
        <p
          className="font-serif-editorial text-lg italic leading-relaxed text-balance"
          style={{ color: theme.accent }}
        >
          {data.formalGreeting}
        </p>

        <p
          className="mx-auto mt-3 max-w-[340px] text-sm leading-relaxed text-balance"
          style={{ color: theme.inkMuted }}
        >
          {data.invitationSubtext}
        </p>
      </motion.div>

      {/* Parents Block with Luxury Stationery Framing */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.6, ease: EASE_EDITORIAL }}
        className="relative mx-auto mt-8 space-y-5 rounded-xl border px-5 py-6"
        style={{
          borderColor: theme.hairline,
          backgroundColor: theme.elevatedBg,
          boxShadow:
            '0 10px 24px -12px rgba(28, 22, 18, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        }}
      >
        {/* Subtle Gold Corner Ticks */}
        <span
          className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l opacity-70"
          style={{ borderColor: theme.goldFoil }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t border-r opacity-70"
          style={{ borderColor: theme.goldFoil }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l opacity-70"
          style={{ borderColor: theme.goldFoil }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b opacity-70"
          style={{ borderColor: theme.goldFoil }}
          aria-hidden="true"
        />

        <div>
          <p
            className="text-[11px] font-medium tracking-[0.18em] uppercase"
            style={{ color: theme.inkMuted }}
          >
            Daughter of
          </p>
          <p
            className="mt-1.5 font-serif-editorial text-lg font-medium leading-snug text-balance"
            style={{ color: theme.inkPrimary }}
          >
            {data.brideParents}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px w-8" style={{ backgroundColor: theme.hairline }} />
          <span className="font-serif-editorial text-sm italic" style={{ color: theme.goldFoil }}>
            together with
          </span>
          <span className="h-px w-8" style={{ backgroundColor: theme.hairline }} />
        </div>

        <div>
          <p
            className="text-[11px] font-medium tracking-[0.18em] uppercase"
            style={{ color: theme.inkMuted }}
          >
            Son of
          </p>
          <p
            className="mt-1.5 font-serif-editorial text-lg font-medium leading-snug text-balance"
            style={{ color: theme.inkPrimary }}
          >
            {data.groomParents}
          </p>
        </div>
      </motion.div>

      {/* Bride & Groom Full Names */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.6, ease: EASE_EDITORIAL }}
        className="mt-9 space-y-3"
      >
        <div>
          <h1
            className="font-serif-editorial text-[27px] font-medium leading-tight text-balance sm:text-[31px]"
            style={{
              color: theme.inkPrimary,
              textShadow: '0 1px 1px rgba(36, 31, 28, 0.06)',
            }}
          >
            {data.brideFullName}
          </h1>
          <p className="mt-1 text-xs tracking-wider" style={{ color: theme.inkMuted }}>
            {data.brideNickname}
          </p>
        </div>

        <div
          className="font-serif-editorial text-3xl italic"
          style={{ color: theme.goldFoil }}
          aria-hidden="true"
        >
          &amp;
        </div>

        <div>
          <h2
            className="font-serif-editorial text-[27px] font-medium leading-tight text-balance sm:text-[31px]"
            style={{
              color: theme.inkPrimary,
              textShadow: '0 1px 1px rgba(36, 31, 28, 0.06)',
            }}
          >
            {data.groomFullName}
          </h2>
          <p className="mt-1 text-xs tracking-wider" style={{ color: theme.inkMuted }}>
            {data.groomNickname}
          </p>
        </div>
      </motion.div>
    </section>
  );
}
