import { MouseEvent as ReactMouseEvent, useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  resolveEffectiveCoverBg,
  ThemePalette,
} from '../data/themes';
import { WeddingData } from '../types/wedding';
import { BotanicalImage } from './BotanicalImage';
import { WaxSealEmblem } from './WaxSealEmblem';

interface CoverRevealProps {
  data: WeddingData;
  theme: ThemePalette;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onOpen: (startMusic: boolean) => void;
}

function getInitial(name: string, fallback: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : fallback;
}

function formatCoverDate(dateStr: string): string {
  if (!dateStr) return 'Date to be announced';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function SongketCornerSvg({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      className="h-16 w-16 sm:h-20 sm:w-20"
      aria-hidden="true"
    >
      <path d="M2 2H64M2 2V64" stroke={color} strokeWidth="1.2" />
      <path d="M9 9H46M9 9V46" stroke={color} strokeWidth="0.8" strokeOpacity="0.7" />
      {/* Geometric 8-point Songket star rosette */}
      <g transform="translate(22 22)" stroke={color} strokeWidth="1">
        <rect x="-8" y="-8" width="16" height="16" strokeOpacity="0.85" />
        <rect
          x="-8"
          y="-8"
          width="16"
          height="16"
          transform="rotate(45)"
          strokeOpacity="0.85"
        />
        <circle cx="0" cy="0" r="2.5" fill={color} fillOpacity="0.7" />
      </g>
      <path d="M46 9L52 15L46 21" stroke={color} strokeWidth="0.9" strokeOpacity="0.75" />
      <path d="M9 46L15 52L21 46" stroke={color} strokeWidth="0.9" strokeOpacity="0.75" />
    </svg>
  );
}

export function CoverReveal({
  data,
  theme,
  musicPlaying,
  onToggleMusic,
  onOpen,
}: CoverRevealProps) {
  const [customImgError, setCustomImgError] = useState(false);

  // Subtle GPU-accelerated 3D tilt micro-interaction for cover crest & seal
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 120, damping: 20 });
  const tiltY = useSpring(rawTiltY, { stiffness: 120, damping: 20 });

  const handlePointerMove = (e: ReactMouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawTiltY.set(nx * 6);
    rawTiltX.set(-ny * 6);
  };

  const handlePointerLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  useEffect(() => {
    setCustomImgError(false);
  }, [data.customCoverImage]);

  const coverBg = resolveEffectiveCoverBg(data);

  const autoMonogramLeft = getInitial(data.brideNickname || data.brideFullName, 'A');
  const autoMonogramRight = getInitial(data.groomNickname || data.groomFullName, 'H');
  const monogramText = data.coverMonogram?.trim() || `${autoMonogramLeft} & ${autoMonogramRight}`;
  const hasAmpersand = monogramText.includes('&');
  const [leftMono, rightMono] = hasAmpersand
    ? monogramText.split('&').map((s) => s.trim())
    : [monogramText, ''];

  const formattedDate = formatCoverDate(data.ceremonyDate);
  const subtitleText = data.coverSubtitle?.trim() || 'Wedding Invitation';
  const venueTeaser = data.coverVenueTeaser?.trim() || data.venueName;

  const isCustomPhotoMode = data.coverFrame === 'custom-image';
  const hasValidCustomImage =
    isCustomPhotoMode && isSafeImageSrc(data.customCoverImage) && !customImgError;

  // On dark midnight backgrounds, botanical watercolor needs an ivory paper card backing so mix-blend-multiply stays crisp
  const botanicalNeedsIvoryBacking =
    data.coverFrame === 'botanical-arch' && coverBg.isDark;

  const effectiveTextPrimary = hasValidCustomImage
    ? '#241F1C'
    : botanicalNeedsIvoryBacking
      ? '#241F1C'
      : coverBg.textPrimary;

  const effectiveTextMuted = hasValidCustomImage
    ? '#63584F'
    : botanicalNeedsIvoryBacking
      ? '#665B52'
      : coverBg.textMuted;

  const effectiveGold = hasValidCustomImage
    ? '#A68342'
    : botanicalNeedsIvoryBacking
      ? '#A68342'
      : coverBg.goldAccent;

  const outerTextPrimary = hasValidCustomImage ? '#FAF7F2' : coverBg.textPrimary;
  const outerTextMuted = hasValidCustomImage ? 'rgba(250, 247, 242, 0.85)' : coverBg.textMuted;
  const outerGold = hasValidCustomImage ? '#E2C585' : coverBg.goldAccent;
  const outerBorder = hasValidCustomImage ? 'rgba(255, 255, 255, 0.35)' : coverBg.borderColor;

  const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

  const exitVariant =
    data.animationStyle === 'royal-doors'
      ? { opacity: 0 }
      : data.animationStyle === 'botanical-breeze'
        ? { opacity: 0, scale: 1.03 }
        : data.animationStyle === 'editorial-slide'
          ? { opacity: 0, y: -40 }
          : { opacity: 0, y: -32, scale: 0.98 };

  const exitDuration =
    data.animationStyle === 'royal-doors'
      ? 0.01
      : data.animationStyle === 'editorial-slide'
        ? 0.55
        : 0.78;

  return (
    <motion.section
      key="cover-reveal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={exitVariant}
      transition={{ duration: exitDuration, ease: EASE_LUXURY }}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className={`absolute inset-x-0 top-0 z-30 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden px-5 py-6 ${
        coverBg.hasGrain && !hasValidCustomImage ? 'paper-grain' : ''
      }`}
      style={{
        backgroundColor: coverBg.bg,
        color: outerTextPrimary,
        perspective: '1200px',
        willChange: 'transform, opacity',
        transformOrigin: 'center top',
      }}
      aria-label="Wedding Invitation Cover"
    >
      {/* Optional Custom Cover Background Image + Measured Scrim */}
      {hasValidCustomImage ? (
        <>
          <img
            src={data.customCoverImage}
            alt="Custom wedding cover background"
            referrerPolicy="no-referrer"
            onError={() => setCustomImgError(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/65"
            aria-hidden="true"
          />
        </>
      ) : null}

      {/* Frame Perimeter Borders */}
      {data.coverFrame !== 'editorial-typo' ? (
        <>
          <div
            className="pointer-events-none absolute inset-3.5 border"
            style={{ borderColor: outerBorder }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-5 border opacity-65"
            style={{ borderColor: outerGold }}
            aria-hidden="true"
          />
        </>
      ) : null}

      {/* Islamic / Songket Geometric Corner Filigree */}
      {data.coverFrame === 'songket-corner' ? (
        <div className="pointer-events-none absolute inset-5 z-10" aria-hidden="true">
          <div className="absolute top-0 left-0">
            <SongketCornerSvg color={outerGold} />
          </div>
          <div className="absolute top-0 right-0 -scale-x-100">
            <SongketCornerSvg color={outerGold} />
          </div>
          <div className="absolute bottom-0 left-0 -scale-y-100">
            <SongketCornerSvg color={outerGold} />
          </div>
          <div className="absolute right-0 bottom-0 -scale-100">
            <SongketCornerSvg color={outerGold} />
          </div>
        </div>
      ) : null}

      {/* Top row: subtitle with diamond flourishes & music toggle */}
      <div className="relative z-20 flex items-center justify-between px-3 pt-2">
        <span
          className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase"
          style={{ color: outerTextMuted }}
        >
          <span
            className="h-1.5 w-1.5 rotate-45 opacity-80"
            style={{ backgroundColor: outerGold }}
            aria-hidden="true"
          />
          <span>{subtitleText}</span>
        </span>
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicPlaying ? 'Mute ambient music' : 'Play ambient music'}
          aria-pressed={musicPlaying}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border backdrop-blur-xs transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            borderColor: outerBorder,
            backgroundColor: coverBg.isDark || hasValidCustomImage
              ? 'rgba(255, 255, 255, 0.14)'
              : 'rgba(255, 255, 255, 0.85)',
            color: musicPlaying ? outerGold : outerTextMuted,
            outlineColor: theme.accent,
          }}
        >
          {musicPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Center Envelope Focal Composition with Subtle 3D Tilt */}
      <motion.div
        style={{
          rotateX: tiltX,
          rotateY: tiltY,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        className="relative z-20 my-auto flex flex-col items-center px-3 py-4 text-center"
      >
        {/* 1. Botanical Floral Arch Preset */}
        {data.coverFrame === 'botanical-arch' ? (
          <div
            className={`relative flex w-full max-w-[356px] items-center justify-center ${
              botanicalNeedsIvoryBacking
                ? 'rounded-t-[180px] rounded-b-2xl border bg-[#FAF7F2] p-2 shadow-lg'
                : ''
            }`}
            style={{
              borderColor: botanicalNeedsIvoryBacking ? outerGold : 'transparent',
            }}
          >
            <BotanicalImage
              src="/src/assets/images/wedding_cover_floral_1796825395841.jpg"
              alt="Botanical garden rose floral arch"
              theme={theme}
              fallbackLabel="Floral Crest"
              className="h-auto w-full rounded-sm object-contain mix-blend-multiply select-none"
            />

            {/* Safe-Zone Inner Arch Card behind monogram/names/date so text never collides with floral wreath */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-10 pb-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 1.35, ease: EASE_LUXURY }}
                className="pointer-events-auto flex w-[58%] max-w-[205px] flex-col items-center rounded-t-[110px] rounded-b-2xl px-5 py-7"
                style={{
                  backgroundColor: botanicalNeedsIvoryBacking
                    ? 'rgba(250, 247, 242, 0.96)'
                    : coverBg.safeZoneBg,
                  boxShadow:
                    '0 14px 32px -10px rgba(36, 31, 28, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
                }}
              >
                <CoverCenterTypography
                  hasAmpersand={hasAmpersand}
                  leftMono={leftMono}
                  rightMono={rightMono}
                  brideNickname={data.brideNickname}
                  groomNickname={data.groomNickname}
                  formattedDate={formattedDate}
                  textPrimary={effectiveTextPrimary}
                  textMuted={effectiveTextMuted}
                  goldColor={effectiveGold}
                />
              </motion.div>
            </div>
          </div>
        ) : null}

        {/* 2. Minimalist Gold Line Arch Preset */}
        {data.coverFrame === 'gold-line-arch' ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 1.35, ease: EASE_LUXURY }}
            className="relative flex w-full max-w-[300px] flex-col items-center justify-center rounded-t-[160px] rounded-b-xl border px-8 pt-14 pb-12"
            style={{
              borderColor: outerGold,
              backgroundColor: coverBg.safeZoneBg,
              boxShadow:
                '0 18px 38px -14px rgba(36, 31, 28, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
            }}
          >
            {/* Inner fine hairline arch */}
            <div
              className="pointer-events-none absolute inset-2.5 rounded-t-[150px] rounded-b-lg border opacity-55"
              style={{ borderColor: outerGold }}
              aria-hidden="true"
            />
            {/* Top geometric diamond crest */}
            <div
              className="absolute -top-2 flex h-4 w-4 rotate-45 items-center justify-center border"
              style={{ borderColor: outerGold, backgroundColor: coverBg.bg }}
              aria-hidden="true"
            >
              <span className="h-1.5 w-1.5" style={{ backgroundColor: outerGold }} />
            </div>

            <CoverCenterTypography
              hasAmpersand={hasAmpersand}
              leftMono={leftMono}
              rightMono={rightMono}
              brideNickname={data.brideNickname}
              groomNickname={data.groomNickname}
              formattedDate={formattedDate}
              textPrimary={outerTextPrimary}
              textMuted={outerTextMuted}
              goldColor={outerGold}
            />
          </motion.div>
        ) : null}

        {/* 3. Modern Editorial Typography Preset */}
        {data.coverFrame === 'editorial-typo' ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 1.35, ease: EASE_LUXURY }}
            className="flex w-full max-w-[320px] flex-col items-center px-6 py-10"
          >
            <div
              className="mb-8 h-px w-16"
              style={{ backgroundColor: outerGold }}
              aria-hidden="true"
            />
            <CoverCenterTypography
              oversized
              hasAmpersand={hasAmpersand}
              leftMono={leftMono}
              rightMono={rightMono}
              brideNickname={data.brideNickname}
              groomNickname={data.groomNickname}
              formattedDate={formattedDate}
              textPrimary={outerTextPrimary}
              textMuted={outerTextMuted}
              goldColor={outerGold}
            />
            <div
              className="mt-8 h-px w-16"
              style={{ backgroundColor: outerGold }}
              aria-hidden="true"
            />
          </motion.div>
        ) : null}

        {/* 4. Islamic / Songket Geometric Corner Preset */}
        {data.coverFrame === 'songket-corner' ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 1.35, ease: EASE_LUXURY }}
            className="relative flex w-full max-w-[290px] flex-col items-center justify-center rounded-xl border px-7 py-11"
            style={{
              borderColor: outerBorder,
              backgroundColor: coverBg.safeZoneBg,
              boxShadow:
                '0 18px 38px -14px rgba(36, 31, 28, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
            }}
          >
            <CoverCenterTypography
              hasAmpersand={hasAmpersand}
              leftMono={leftMono}
              rightMono={rightMono}
              brideNickname={data.brideNickname}
              groomNickname={data.groomNickname}
              formattedDate={formattedDate}
              textPrimary={outerTextPrimary}
              textMuted={outerTextMuted}
              goldColor={outerGold}
            />
          </motion.div>
        ) : null}

        {/* 5. Custom Cover Image Preset */}
        {data.coverFrame === 'custom-image' ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 1.35, ease: EASE_LUXURY }}
            className="flex w-full max-w-[300px] flex-col items-center rounded-t-[140px] rounded-b-2xl border px-7 py-10 backdrop-blur-sm"
            style={{
              borderColor: hasValidCustomImage ? 'rgba(255,255,255,0.55)' : outerGold,
              backgroundColor: hasValidCustomImage
                ? 'rgba(250, 247, 242, 0.92)'
                : coverBg.safeZoneBg,
              boxShadow:
                '0 18px 38px -14px rgba(36, 31, 28, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.72)',
            }}
          >
            <CoverCenterTypography
              hasAmpersand={hasAmpersand}
              leftMono={leftMono}
              rightMono={rightMono}
              brideNickname={data.brideNickname}
              groomNickname={data.groomNickname}
              formattedDate={formattedDate}
              textPrimary={hasValidCustomImage ? effectiveTextPrimary : outerTextPrimary}
              textMuted={hasValidCustomImage ? effectiveTextMuted : outerTextMuted}
              goldColor={hasValidCustomImage ? effectiveGold : outerGold}
            />
          </motion.div>
        ) : null}

        {/* Handcrafted Wax Seal Accent (tappable to unseal & open invitation) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 1.25, ease: EASE_LUXURY }}
          className={`${data.coverFrame === 'botanical-arch' ? '-mt-4' : 'mt-5'} mb-3 flex flex-col items-center`}
        >
          <button
            type="button"
            onClick={() => onOpen(true)}
            aria-label="Tap wax seal to open invitation"
            className="rounded-full p-1 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              outlineColor: outerGold,
              filter: 'drop-shadow(0 8px 14px rgba(36, 31, 28, 0.24))',
            }}
          >
            <WaxSealEmblem colorId={data.waxSealColor} size={64} />
          </button>
        </motion.div>

        <p
          className="max-w-[300px] text-xs leading-relaxed tracking-wide"
          style={{ color: outerTextMuted }}
        >
          {venueTeaser}
        </p>
      </motion.div>

      {/* Bottom Envelope Action Zone */}
      <div className="relative z-20 flex flex-col items-center gap-2 px-4 pb-3">
        <button
          type="button"
          onClick={() => onOpen(true)}
          className="inline-flex min-h-[48px] w-full max-w-[280px] items-center justify-center rounded-lg px-6 py-3 text-sm font-medium tracking-wide transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: coverBg.buttonBg,
            color: coverBg.buttonInk,
            outlineColor: outerGold,
            boxShadow:
              '0 10px 24px -8px rgba(28, 22, 18, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
          }}
        >
          Open Invitation
        </button>

        <button
          type="button"
          onClick={() => onOpen(false)}
          className="inline-flex min-h-[44px] items-center justify-center px-4 text-xs font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: outerTextMuted, outlineColor: outerGold }}
        >
          Open without music
        </button>
      </div>
    </motion.section>
  );
}

interface CoverCenterTypographyProps {
  oversized?: boolean;
  hasAmpersand: boolean;
  leftMono: string;
  rightMono: string;
  brideNickname: string;
  groomNickname: string;
  formattedDate: string;
  textPrimary: string;
  textMuted: string;
  goldColor: string;
}

function CoverCenterTypography({
  oversized = false,
  hasAmpersand,
  leftMono,
  rightMono,
  brideNickname,
  groomNickname,
  formattedDate,
  textPrimary,
  textMuted,
  goldColor,
}: CoverCenterTypographyProps) {
  return (
    <div className="flex flex-col items-center text-center">
      {hasAmpersand ? (
        <div
          className={`flex items-baseline justify-center gap-2 font-serif-editorial font-normal tracking-tight ${
            oversized ? 'text-6xl sm:text-7xl' : 'text-[44px] sm:text-5xl'
          }`}
          style={{ color: textPrimary }}
        >
          <span>{leftMono}</span>
          <span
            className={`font-serif-editorial italic ${
              oversized ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-[34px]'
            }`}
            style={{ color: goldColor }}
          >
            &amp;
          </span>
          <span>{rightMono}</span>
        </div>
      ) : (
        <div
          className={`font-serif-editorial font-normal tracking-tight ${
            oversized ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl'
          }`}
          style={{ color: textPrimary }}
        >
          {leftMono}
        </div>
      )}

      <div
        className="my-3.5 h-px w-12"
        style={{ backgroundColor: goldColor }}
        aria-hidden="true"
      />

      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
        className="font-serif-editorial text-xl font-medium tracking-wide text-balance sm:text-[22px]"
        style={{ color: textPrimary }}
      >
        {brideNickname} &amp; {groomNickname}
      </motion.p>

      <p
        className="mt-2 text-[11px] font-medium tracking-[0.18em] uppercase"
        style={{ color: textMuted }}
      >
        {formattedDate}
      </p>
    </div>
  );
}
