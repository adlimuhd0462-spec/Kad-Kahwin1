import { useEffect } from 'react';
import { motion } from 'motion/react';
import { COVER_BACKGROUND_PRESETS } from '../data/themes';
import { WeddingData } from '../types/wedding';
import { WaxSealEmblem } from './WaxSealEmblem';

interface RoyalDoorsRevealProps {
  data: WeddingData;
  onComplete: () => void;
}

export function RoyalDoorsReveal({ data, onComplete }: RoyalDoorsRevealProps) {
  const coverBg =
    COVER_BACKGROUND_PRESETS[data.coverBackground] ??
    COVER_BACKGROUND_PRESETS['cotton-paper'];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className="pointer-events-none fixed inset-y-0 left-1/2 z-40 flex w-full max-w-[480px] -translate-x-1/2 overflow-hidden"
      aria-hidden="true"
    >
      {/* Left Palace Door */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: '-100%' }}
        transition={{ duration: 1.0, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="relative h-full w-1/2 border-r shadow-xl"
        style={{
          backgroundColor: coverBg.bg,
          borderColor: coverBg.goldAccent,
        }}
      >
        <div
          className="absolute inset-y-4 right-2 left-4 border opacity-55"
          style={{ borderColor: coverBg.goldAccent }}
        />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 opacity-90">
          <div className="overflow-hidden" style={{ width: 32, height: 64 }}>
            <WaxSealEmblem colorId={data.waxSealColor} size={64} />
          </div>
        </div>
      </motion.div>

      {/* Right Palace Door */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: '100%' }}
        transition={{ duration: 1.0, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="relative h-full w-1/2 border-l shadow-xl"
        style={{
          backgroundColor: coverBg.bg,
          borderColor: coverBg.goldAccent,
        }}
      >
        <div
          className="absolute inset-y-4 right-4 left-2 border opacity-55"
          style={{ borderColor: coverBg.goldAccent }}
        />
        <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 opacity-90">
          <div className="overflow-hidden" style={{ width: 32, height: 64 }}>
            <div style={{ transform: 'translateX(-32px)' }}>
              <WaxSealEmblem colorId={data.waxSealColor} size={64} />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
