import { useEffect } from 'react';
import { motion } from 'motion/react';
import { resolveEffectiveCoverBg } from '../data/themes';
import { WeddingData } from '../types/wedding';
import { WaxSealEmblem } from './WaxSealEmblem';

interface RoyalDoorsRevealProps {
  data: WeddingData;
  onComplete: () => void;
}

const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

export function RoyalDoorsReveal({ data, onComplete }: RoyalDoorsRevealProps) {
  const coverBg = resolveEffectiveCoverBg(data);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1550);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className="pointer-events-none fixed inset-y-0 left-1/2 z-40 flex w-full max-w-[480px] -translate-x-1/2 overflow-hidden"
      style={{ perspective: '1200px' }}
      aria-hidden="true"
    >
      {/* Left Palace Door */}
      <motion.div
        initial={{ x: '0%', rotateY: 0, opacity: 1 }}
        animate={{ x: '-96%', rotateY: -68, opacity: [1, 1, 0] }}
        transition={{ duration: 1.45, delay: 0.05, ease: EASE_LUXURY }}
        className="relative h-full w-1/2 border-r"
        style={{
          backgroundColor: coverBg.bg,
          borderColor: coverBg.goldAccent,
          transformOrigin: 'left center',
          willChange: 'transform, opacity',
          boxShadow: '12px 0 36px rgba(0, 0, 0, 0.24)',
        }}
      >
        <div
          className="absolute inset-y-4 right-2 left-4 border opacity-55"
          style={{ borderColor: coverBg.goldAccent }}
        />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 opacity-95">
          <div className="overflow-hidden" style={{ width: 32, height: 64 }}>
            <WaxSealEmblem colorId={data.waxSealColor} size={64} />
          </div>
        </div>
      </motion.div>

      {/* Right Palace Door */}
      <motion.div
        initial={{ x: '0%', rotateY: 0, opacity: 1 }}
        animate={{ x: '96%', rotateY: 68, opacity: [1, 1, 0] }}
        transition={{ duration: 1.45, delay: 0.05, ease: EASE_LUXURY }}
        className="relative h-full w-1/2 border-l"
        style={{
          backgroundColor: coverBg.bg,
          borderColor: coverBg.goldAccent,
          transformOrigin: 'right center',
          willChange: 'transform, opacity',
          boxShadow: '-12px 0 36px rgba(0, 0, 0, 0.24)',
        }}
      >
        <div
          className="absolute inset-y-4 right-4 left-2 border opacity-55"
          style={{ borderColor: coverBg.goldAccent }}
        />
        <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 opacity-95">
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
