import { motion } from 'motion/react';
import { ThemePalette } from '../data/themes';
import { WeddingData } from '../types/wedding';

interface CoupleAndParentsProps {
  data: WeddingData;
  theme: ThemePalette;
}

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function CoupleAndParents({ data, theme }: CoupleAndParentsProps) {
  return (
    <section className="px-9 pt-12 pb-10 text-center sm:px-10">
      {/* Formal Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 1.2, ease: EASE_EDITORIAL }}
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

      {/* Parents Block */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 1.2, ease: EASE_EDITORIAL }}
        className="mx-auto mt-8 space-y-5 border-y py-6"
        style={{ borderColor: theme.hairline }}
      >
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
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 1.3, ease: EASE_EDITORIAL }}
        className="mt-9 space-y-3"
      >
        <div>
          <h1
            className="font-serif-editorial text-[27px] font-medium leading-tight text-balance sm:text-[31px]"
            style={{ color: theme.inkPrimary }}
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
            style={{ color: theme.inkPrimary }}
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
