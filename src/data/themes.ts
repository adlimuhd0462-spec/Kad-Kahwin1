import {
  AmbientParticleId,
  AnimationStyleId,
  CoverBackgroundId,
  CoverFrameId,
  InnerBorderId,
  MusicTrackId,
  ThemePresetId,
  WaxSealColorId,
  WeddingData,
} from '../types/wedding';

export interface ThemePalette {
  id: ThemePresetId;
  name: string;
  swatch: string;
  outerBackdrop: string;
  canvasBg: string;
  surfaceBg: string;
  elevatedBg: string;
  inkPrimary: string;
  inkMuted: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentInk: string;
  hairline: string;
  goldFoil: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePalette> = {
  champagne: {
    id: 'champagne',
    name: 'Champagne Gold',
    swatch: '#9C7A3C',
    outerBackdrop: '#1F1B18',
    canvasBg: '#FAF7F2',
    surfaceBg: '#F3EDE3',
    elevatedBg: '#FFFFFF',
    inkPrimary: '#241F1C',
    inkMuted: '#695E56',
    accent: '#8C6A2E',
    accentHover: '#745622',
    accentSoft: 'rgba(140, 106, 46, 0.10)',
    accentInk: '#FFFFFF',
    hairline: '#E3D9C8',
    goldFoil: '#B89450',
  },
  sage: {
    id: 'sage',
    name: 'Sage Green',
    swatch: '#4E6A52',
    outerBackdrop: '#1A201B',
    canvasBg: '#F7F8F5',
    surfaceBg: '#EDF1EB',
    elevatedBg: '#FFFFFF',
    inkPrimary: '#1D241E',
    inkMuted: '#586459',
    accent: '#46614A',
    accentHover: '#374D3A',
    accentSoft: 'rgba(70, 97, 74, 0.10)',
    accentInk: '#FFFFFF',
    hairline: '#D6DFD3',
    goldFoil: '#9B8456',
  },
  rose: {
    id: 'rose',
    name: 'Dusty Rose',
    swatch: '#9B535D',
    outerBackdrop: '#231A1C',
    canvasBg: '#FBF7F6',
    surfaceBg: '#F4EAE8',
    elevatedBg: '#FFFFFF',
    inkPrimary: '#281E20',
    inkMuted: '#6E5A5E',
    accent: '#914B55',
    accentHover: '#783B44',
    accentSoft: 'rgba(145, 75, 85, 0.10)',
    accentInk: '#FFFFFF',
    hairline: '#E6D6D4',
    goldFoil: '#B38A62',
  },
  emerald: {
    id: 'emerald',
    name: 'Classic Emerald',
    swatch: '#1E5B43',
    outerBackdrop: '#12201A',
    canvasBg: '#F6F8F7',
    surfaceBg: '#EBF0ED',
    elevatedBg: '#FFFFFF',
    inkPrimary: '#15231C',
    inkMuted: '#4F6158',
    accent: '#1E5B43',
    accentHover: '#164633',
    accentSoft: 'rgba(30, 91, 67, 0.10)',
    accentInk: '#FFFFFF',
    hairline: '#CFDCD5',
    goldFoil: '#A98A4F',
  },
};

export interface CoverFrameOption {
  id: CoverFrameId;
  name: string;
  description: string;
}

export const COVER_FRAME_PRESETS: CoverFrameOption[] = [
  {
    id: 'botanical-arch',
    name: 'Botanical Arch',
    description: 'Watercolor floral wreath',
  },
  {
    id: 'gold-line-arch',
    name: 'Gold Line Arch',
    description: 'Fine geometric hairline',
  },
  {
    id: 'editorial-typo',
    name: 'Editorial Type',
    description: 'Oversized serif monogram',
  },
  {
    id: 'songket-corner',
    name: 'Songket Filigree',
    description: 'Gold geometric corners',
  },
  {
    id: 'custom-image',
    name: 'Custom Photo',
    description: 'Upload or paste URL',
  },
];

export interface CoverBackgroundPalette {
  id: CoverBackgroundId;
  name: string;
  bg: string;
  safeZoneBg: string;
  textPrimary: string;
  textMuted: string;
  goldAccent: string;
  borderColor: string;
  buttonBg: string;
  buttonInk: string;
  hasGrain: boolean;
  isDark: boolean;
}

export const COVER_BACKGROUND_PRESETS: Record<CoverBackgroundId, CoverBackgroundPalette> = {
  'cotton-paper': {
    id: 'cotton-paper',
    name: 'Warm Cotton',
    bg: '#FAF7F2',
    safeZoneBg: 'rgba(250, 247, 242, 0.94)',
    textPrimary: '#241F1C',
    textMuted: '#685D55',
    goldAccent: '#B08B46',
    borderColor: '#E1D6C4',
    buttonBg: '#8C6A2E',
    buttonInk: '#FFFFFF',
    hasGrain: true,
    isDark: false,
  },
  'minimalist-ivory': {
    id: 'minimalist-ivory',
    name: 'Minimalist Ivory',
    bg: '#FDFCF9',
    safeZoneBg: 'rgba(253, 252, 249, 0.95)',
    textPrimary: '#1F1D1A',
    textMuted: '#66615B',
    goldAccent: '#A68342',
    borderColor: '#E8E2D6',
    buttonBg: '#2B2622',
    buttonInk: '#FDFCF9',
    hasGrain: false,
    isDark: false,
  },
  'sage-mist': {
    id: 'sage-mist',
    name: 'Soft Sage Mist',
    bg: '#ECEFE8',
    safeZoneBg: 'rgba(236, 239, 232, 0.93)',
    textPrimary: '#1C241D',
    textMuted: '#536054',
    goldAccent: '#8E7847',
    borderColor: '#CFD8CA',
    buttonBg: '#415A44',
    buttonInk: '#FFFFFF',
    hasGrain: true,
    isDark: false,
  },
  'blush-silk': {
    id: 'blush-silk',
    name: 'Blush Silk',
    bg: '#F7ECEA',
    safeZoneBg: 'rgba(247, 236, 234, 0.93)',
    textPrimary: '#2B1E20',
    textMuted: '#6E575C',
    goldAccent: '#A87D55',
    borderColor: '#E5D1CE',
    buttonBg: '#8C4852',
    buttonInk: '#FFFFFF',
    hasGrain: false,
    isDark: false,
  },
  'midnight-emerald': {
    id: 'midnight-emerald',
    name: 'Midnight Emerald',
    bg: '#13221C',
    safeZoneBg: 'rgba(19, 34, 28, 0.90)',
    textPrimary: '#F7F3EA',
    textMuted: '#C7C1B5',
    goldAccent: '#DFC07C',
    borderColor: '#2D473C',
    buttonBg: '#D4B26A',
    buttonInk: '#15201B',
    hasGrain: true,
    isDark: true,
  },
};

export interface WaxSealPalette {
  id: WaxSealColorId;
  name: string;
  base: string;
  highlight: string;
  shadow: string;
  emboss: string;
  rim: string;
}

export const WAX_SEAL_PRESETS: Record<WaxSealColorId, WaxSealPalette> = {
  'antique-gold': {
    id: 'antique-gold',
    name: 'Antique Gold',
    base: '#C5A25D',
    highlight: '#E2C789',
    shadow: '#8A6B2F',
    emboss: '#6C511F',
    rim: '#A9843E',
  },
  'sage-olive': {
    id: 'sage-olive',
    name: 'Sage Olive',
    base: '#6C7F63',
    highlight: '#8FA286',
    shadow: '#46563F',
    emboss: '#323F2D',
    rim: '#586A50',
  },
  'dusty-rose': {
    id: 'dusty-rose',
    name: 'Dusty Rose',
    base: '#B87B82',
    highlight: '#D39BA1',
    shadow: '#834D54',
    emboss: '#64373D',
    rim: '#9F6269',
  },
  burgundy: {
    id: 'burgundy',
    name: 'Burgundy',
    base: '#7B2B36',
    highlight: '#A04450',
    shadow: '#4E151D',
    emboss: '#3A0C13',
    rim: '#65202A',
  },
  'pearl-white': {
    id: 'pearl-white',
    name: 'Pearl White',
    base: '#EAE4D9',
    highlight: '#FAF7F1',
    shadow: '#BEB5A4',
    emboss: '#8B8170',
    rim: '#D3CBB9',
  },
};

export interface PresetOption<T extends string> {
  id: T;
  name: string;
  description: string;
}

export const INNER_BORDER_PRESETS: PresetOption<InnerBorderId>[] = [
  {
    id: 'rattan-vine',
    name: 'Rattan & Botanical Vine',
    description: 'Woven cane & eucalyptus leaves',
  },
  {
    id: 'double-gold',
    name: 'Classic Double Gold',
    description: 'Twin metallic lines & corner knots',
  },
  {
    id: 'songket-lattice',
    name: 'Malay Songket Lattice',
    description: 'Traditional geometric filigree',
  },
  {
    id: 'wildflower-fern',
    name: 'Wildflower & Fern',
    description: 'Scattered ferns & pressed blooms',
  },
  {
    id: 'clean-minimal',
    name: 'Clean Minimalist',
    description: 'Pure paper without borders',
  },
];

export const ANIMATION_STYLE_PRESETS: PresetOption<AnimationStyleId>[] = [
  {
    id: 'envelope-unfold',
    name: 'Classic Envelope Unfold',
    description: 'Soft seal dissolve & upward fade',
  },
  {
    id: 'royal-doors',
    name: 'Royal Double-Door Gate',
    description: 'Palace doors slide open from center',
  },
  {
    id: 'botanical-breeze',
    name: 'Botanical Breeze & Scale',
    description: 'Soft zoom with swaying corner flora',
  },
  {
    id: 'editorial-slide',
    name: 'Editorial Silk Slide',
    description: 'Crisp, swift luxury slide-up',
  },
];

export const AMBIENT_PARTICLE_PRESETS: PresetOption<AmbientParticleId>[] = [
  {
    id: 'gold-dust',
    name: 'Floating Gold Dust',
    description: 'Warm golden motes drifting up',
  },
  {
    id: 'rose-petals',
    name: 'Falling Rose Petals',
    description: 'Slow translucent sakura & rose petals',
  },
  {
    id: 'soft-snowfall',
    name: 'Soft Snowfall',
    description: 'Delicate glowing snow & gentle wind sway',
  },
  {
    id: 'none',
    name: 'None (Clean)',
    description: 'Still paper without particles',
  },
];

export const MUSIC_TRACK_PRESETS: PresetOption<MusicTrackId>[] = [
  {
    id: 'piano-romance',
    name: 'Romantic Piano',
    description: 'Warm felt piano wedding arpeggios',
  },
  {
    id: 'acoustic-guitar',
    name: 'Soft Acoustic Guitar & Harp',
    description: 'Gentle plucked strings with warm reverb',
  },
  {
    id: 'warm-cello',
    name: 'Warm Cello & Music Box',
    description: 'Slow emotional strings & crystal chimes',
  },
  {
    id: 'custom-url',
    name: 'Custom MP3 Audio URL',
    description: 'Play your own direct .mp3 link',
  },
];

function parseHexRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return hexA;
  const r = Math.round(a.r * (1 - ratioB) + b.r * ratioB);
  const g = Math.round(a.g * (1 - ratioB) + b.g * ratioB);
  const bl = Math.round(a.b * (1 - ratioB) + b.b * ratioB);
  return `#${[r, g, bl].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}

function isDarkHex(hex: string): boolean {
  const rgb = parseHexRgb(hex);
  if (!rgb) return false;
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance < 0.5;
}

export function resolveEffectiveCoverBg(data: WeddingData): CoverBackgroundPalette {
  const baseCover =
    COVER_BACKGROUND_PRESETS[data.coverBackground] ??
    COVER_BACKGROUND_PRESETS['cotton-paper'];
  const customHex = (data.customBgColor ?? '').trim();
  const rgb = parseHexRgb(customHex);
  if (!rgb) return baseCover;

  const dark = isDarkHex(customHex);
  const theme = THEME_PRESETS[data.theme] ?? THEME_PRESETS.champagne;
  return {
    ...baseCover,
    bg: customHex,
    safeZoneBg: dark
      ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.90)`
      : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.94)`,
    textPrimary: dark ? '#F7F3EA' : '#241F1C',
    textMuted: dark ? '#C7C1B5' : '#665B52',
    goldAccent: dark ? '#DFC07C' : theme.goldFoil,
    borderColor: dark ? mixHex(customHex, '#FFFFFF', 0.18) : mixHex(customHex, '#241F1C', 0.16),
    buttonBg: dark ? '#D4B26A' : theme.accent,
    buttonInk: dark ? '#15201B' : '#FFFFFF',
    isDark: dark,
  };
}

/**
 * Unifies the Admin Editor's Theme Color, Paper & Background Texture, and optional Custom Background Color
 * so that changing any background/theme control updates BOTH the cover and the entire second page immediately.
 */
export function resolveEffectiveTheme(data: WeddingData): ThemePalette {
  const baseTheme = THEME_PRESETS[data.theme] ?? THEME_PRESETS.champagne;
  const coverBg = resolveEffectiveCoverBg(data);
  const customHex = (data.customBgColor ?? '').trim();

  // If user chose default warm cotton & no custom color, preserve the exact curated theme surfaces
  if (!customHex && data.coverBackground === 'cotton-paper') {
    return baseTheme;
  }

  if (coverBg.isDark) {
    return {
      ...baseTheme,
      outerBackdrop: mixHex(coverBg.bg, '#000000', 0.32),
      canvasBg: coverBg.bg,
      surfaceBg: mixHex(coverBg.bg, '#FFFFFF', 0.055),
      elevatedBg: mixHex(coverBg.bg, '#FFFFFF', 0.1),
      inkPrimary: '#F7F3EA',
      inkMuted: '#C7C1B5',
      accent: '#DFC07C',
      accentHover: '#C9A861',
      accentSoft: 'rgba(223, 192, 124, 0.14)',
      accentInk: '#15201B',
      hairline: mixHex(coverBg.bg, '#FFFFFF', 0.18),
      goldFoil: '#DFC07C',
    };
  }

  return {
    ...baseTheme,
    canvasBg: coverBg.bg,
    surfaceBg: mixHex(coverBg.bg, baseTheme.accent, 0.065),
    elevatedBg: '#FFFFFF',
    inkPrimary: coverBg.textPrimary,
    inkMuted: coverBg.textMuted,
    hairline: mixHex(coverBg.bg, '#241F1C', 0.14),
  };
}

export function getSectionMotionConfig(style: AnimationStyleId = 'envelope-unfold') {
  switch (style) {
    case 'royal-doors':
      return {
        initial: { opacity: 0, y: 16, scale: 0.985 },
        visible: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 1.25, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'botanical-breeze':
      return {
        initial: { opacity: 0, y: 16, scale: 0.97 },
        visible: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 1.35, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'editorial-slide':
      return {
        initial: { opacity: 0, y: 24, scale: 1 },
        visible: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 'envelope-unfold':
    default:
      return {
        initial: { opacity: 0, y: 18, scale: 1 },
        visible: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 1.25, ease: [0.22, 1, 0.36, 1] as const },
      };
  }
}
