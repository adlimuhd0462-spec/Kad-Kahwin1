import { ChangeEvent, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  ClipboardList,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  Music2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import {
  AMBIENT_PARTICLE_PRESETS,
  ANIMATION_STYLE_PRESETS,
  COVER_BACKGROUND_PRESETS,
  COVER_FRAME_PRESETS,
  INNER_BORDER_PRESETS,
  MUSIC_TRACK_PRESETS,
  THEME_PRESETS,
  ThemePalette,
  WAX_SEAL_PRESETS,
} from '../data/themes';
import {
  CoverBackgroundId,
  CoverFrameId,
  InnerBorderId,
  ScheduleItem,
  ThemePresetId,
  WaxSealColorId,
  WeddingData,
} from '../types/wedding';
import {
  buildClientInviteUrl,
  buildCoupleRsvpDashboardUrl,
  buildShortGuestUrl,
  normalizeSlug,
  SUPABASE_SETUP_SQL,
  upsertInvitation,
} from '../lib/supabaseService';
import { WaxSealEmblem } from './WaxSealEmblem';

interface AdminEditorDrawerProps {
  slug: string;
  data: WeddingData;
  theme: ThemePalette;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
  onSlugChange: (nextSlug: string) => void;
  onChange: (next: WeddingData) => void;
  onReset: () => void;
  onPreviewCover: () => void;
  onOpenRsvpReport: () => void;
  onClose: () => void;
}

type EditorTab = 'cover' | 'couple' | 'parents' | 'schedule' | 'venue' | 'security';

function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function InnerBorderThumbnail({
  borderId,
  accentColor,
  goldColor,
}: {
  borderId: InnerBorderId;
  accentColor: string;
  goldColor: string;
}) {
  if (borderId === 'clean-minimal') {
    return (
      <div className="flex h-10 w-full items-center justify-center rounded-md border border-stone-200 bg-[#FAF7F2]">
        <span className="text-[10px] tracking-widest text-stone-400 uppercase">Paper</span>
      </div>
    );
  }

  if (borderId === 'double-gold') {
    return (
      <div className="flex h-10 w-full items-center justify-center rounded-md border border-stone-200 bg-[#FAF7F2]">
        <svg viewBox="0 0 64 40" className="h-8 w-12" fill="none" aria-hidden="true">
          <rect x="6" y="4" width="52" height="32" stroke={goldColor} strokeWidth="1" />
          <rect x="10" y="8" width="44" height="24" stroke={goldColor} strokeWidth="0.6" strokeOpacity="0.65" />
          <path d="M6 12 H14 V4 M50 4 V12 H58 M6 28 H14 V36 M50 36 V28 H58" stroke={goldColor} strokeWidth="0.9" />
        </svg>
      </div>
    );
  }

  if (borderId === 'songket-lattice') {
    return (
      <div className="flex h-10 w-full items-center justify-center rounded-md border border-stone-200 bg-[#FAF7F2]">
        <svg viewBox="0 0 64 40" className="h-8 w-12" fill="none" aria-hidden="true">
          <rect x="6" y="4" width="52" height="32" stroke={goldColor} strokeWidth="0.9" />
          <path
            d="M8 10 L11 16 L8 22 L5 16 Z M8 22 L11 28 L8 34 L5 28 Z M56 10 L59 16 L56 22 L53 16 Z M56 22 L59 28 L56 34 L53 28 Z"
            fill={goldColor}
            fillOpacity="0.2"
            stroke={goldColor}
            strokeWidth="0.65"
          />
          <rect x="11" y="7" width="6" height="6" transform="rotate(45 14 10)" stroke={goldColor} strokeWidth="0.7" />
        </svg>
      </div>
    );
  }

  if (borderId === 'wildflower-fern') {
    return (
      <div className="flex h-10 w-full items-center justify-center rounded-md border border-stone-200 bg-[#FAF7F2]">
        <svg viewBox="0 0 64 40" className="h-8 w-12" fill="none" aria-hidden="true">
          <path d="M9 36 C11 22 10 12 16 6" stroke={accentColor} strokeWidth="0.9" strokeLinecap="round" />
          <path d="M10 26 L15 22 M10 26 L6 22 M11 17 L16 14 M11 17 L7 13" stroke={accentColor} strokeWidth="0.7" strokeLinecap="round" />
          <path d="M55 36 C53 22 54 12 48 6" stroke={accentColor} strokeWidth="0.9" strokeLinecap="round" />
          <path d="M54 26 L49 22 M54 26 L58 22 M53 17 L48 14 M53 17 L57 13" stroke={accentColor} strokeWidth="0.7" strokeLinecap="round" />
          <circle cx="17" cy="9" r="2.2" fill={goldColor} fillOpacity="0.45" />
          <circle cx="47" cy="9" r="2.2" fill={goldColor} fillOpacity="0.45" />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex h-10 w-full items-center justify-center rounded-md border border-stone-200 bg-[#FAF7F2]">
      <svg viewBox="0 0 64 40" className="h-8 w-12" fill="none" aria-hidden="true">
        <line x1="7" y1="4" x2="7" y2="36" stroke={goldColor} strokeWidth="1" />
        <line x1="10" y1="4" x2="10" y2="36" stroke={goldColor} strokeWidth="0.6" strokeOpacity="0.6" />
        <line x1="57" y1="4" x2="57" y2="36" stroke={goldColor} strokeWidth="1" />
        <line x1="54" y1="4" x2="54" y2="36" stroke={goldColor} strokeWidth="0.6" strokeOpacity="0.6" />
        <path d="M10 34 C14 24 10 14 17 7" stroke={accentColor} strokeWidth="0.9" />
        <path d="M54 34 C50 24 54 14 47 7" stroke={accentColor} strokeWidth="0.9" />
        <ellipse cx="14" cy="18" rx="3" ry="1.4" transform="rotate(-35 14 18)" fill={accentColor} fillOpacity="0.35" />
        <ellipse cx="50" cy="18" rx="3" ry="1.4" transform="rotate(35 50 18)" fill={accentColor} fillOpacity="0.35" />
      </svg>
    </div>
  );
}

function CoverFrameThumbnail({
  frameId,
  accentColor,
}: {
  frameId: CoverFrameId;
  accentColor: string;
}) {
  if (frameId === 'botanical-arch') {
    return (
      <div className="relative flex h-12 w-full items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-[#FAF7F2]">
        <svg viewBox="0 0 64 48" className="h-10 w-12" fill="none" aria-hidden="true">
          <path
            d="M16 42C16 24 22 10 32 10C42 10 48 24 48 42"
            stroke="#6C7E61"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="2 3"
          />
          <circle cx="20" cy="18" r="3" fill="#E8DFCE" stroke="#8F9E7F" strokeWidth="0.9" />
          <circle cx="44" cy="18" r="3" fill="#E8DFCE" stroke="#8F9E7F" strokeWidth="0.9" />
          <circle cx="32" cy="10" r="3.4" fill="#F4EFE6" stroke="#8F9E7F" strokeWidth="0.9" />
          <rect x="23" y="19" width="18" height="19" rx="9" fill="#FAF7F2" />
          <text x="32" y="31" textAnchor="middle" fontSize="7" fontFamily="serif" fill="#241F1C">
            A&amp;H
          </text>
        </svg>
      </div>
    );
  }

  if (frameId === 'gold-line-arch') {
    return (
      <div className="relative flex h-12 w-full items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-[#FAF7F2]">
        <svg viewBox="0 0 64 48" className="h-10 w-12" fill="none" aria-hidden="true">
          <path
            d="M18 42V23C18 14.5 24 8 32 8C40 8 46 14.5 46 23V42H18Z"
            stroke={accentColor}
            strokeWidth="1.2"
          />
          <path
            d="M21 40V23.5C21 16.5 25.8 11 32 11C38.2 11 43 16.5 43 23.5V40H21Z"
            stroke={accentColor}
            strokeWidth="0.6"
            strokeOpacity="0.6"
          />
          <text x="32" y="29" textAnchor="middle" fontSize="7" fontFamily="serif" fill="#241F1C">
            A&amp;H
          </text>
        </svg>
      </div>
    );
  }

  if (frameId === 'editorial-typo') {
    return (
      <div className="relative flex h-12 w-full items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-[#FAF7F2]">
        <div className="flex flex-col items-center">
          <span className="h-px w-6" style={{ backgroundColor: accentColor }} />
          <span className="my-0.5 font-serif-editorial text-base leading-none text-stone-900">
            A&amp;H
          </span>
          <span className="h-px w-6" style={{ backgroundColor: accentColor }} />
        </div>
      </div>
    );
  }

  if (frameId === 'songket-corner') {
    return (
      <div className="relative flex h-12 w-full items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-[#FAF7F2]">
        <svg viewBox="0 0 64 48" className="h-10 w-12" fill="none" aria-hidden="true">
          <rect x="10" y="6" width="44" height="36" stroke={accentColor} strokeWidth="0.8" />
          <path
            d="M10 15H19V6M45 6V15H54M10 33H19V42M45 42V33H54"
            stroke={accentColor}
            strokeWidth="1.1"
          />
          <text x="32" y="27" textAnchor="middle" fontSize="7" fontFamily="serif" fill="#241F1C">
            A&amp;H
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-12 w-full items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-gradient-to-br from-stone-700 to-stone-900">
      <ImagePlus className="h-4 w-4 text-white/90" />
    </div>
  );
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 720;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminEditorDrawer({
  slug,
  data,
  theme,
  musicPlaying = false,
  onToggleMusic,
  onSlugChange,
  onChange,
  onReset,
  onPreviewCover,
  onOpenRsvpReport,
  onClose,
}: AdminEditorDrawerProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('cover');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [clientLinkCopied, setClientLinkCopied] = useState(false);
  const [rsvpCopied, setRsvpCopied] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isPermissionError, setIsPermissionError] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [shareUrlPreview, setShareUrlPreview] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateField = <K extends keyof WeddingData>(field: K, value: WeddingData[K]) => {
    onChange({ ...data, [field]: value });
  };

  const updateScheduleItem = (id: string, patch: Partial<ScheduleItem>) => {
    const next = data.schedule.map((item) => (item.id === id ? { ...item, ...patch } : item));
    updateField('schedule', next);
  };

  const addScheduleItem = () => {
    const nextItem: ScheduleItem = {
      id: `evt-${Date.now()}`,
      title: 'Evening Celebration',
      timeRange: '05:00 PM – 07:00 PM',
      note: '',
    };
    updateField('schedule', [...data.schedule, nextItem]);
  };

  const removeScheduleItem = (id: string) => {
    if (data.schedule.length <= 1) return;
    updateField(
      'schedule',
      data.schedule.filter((item) => item.id !== id),
    );
  };

  const handleAutoGenerateMapLinks = () => {
    const query = [data.venueName, data.venueAddress].filter(Boolean).join(' ').trim();
    if (!query) return;
    const encoded = encodeURIComponent(query);
    onChange({
      ...data,
      googleMapsUrl: `https://maps.google.com/?q=${encoded}`,
      wazeUrl: `https://waze.com/ul?q=${encoded}&navigate=yes`,
      googleMapsEmbedUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
    });
  };

  const handleCustomImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const compressedDataUrl = await resizeImageToDataUrl(file);
      onChange({
        ...data,
        coverFrame: 'custom-image',
        customCoverImage: compressedDataUrl,
      });
    } catch {
      setUploadError('Could not process that image file. Try another JPEG or PNG.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const cleanSlug = normalizeSlug(slug);
  const autoSuggestedSlug = normalizeSlug(`${data.brideNickname}-${data.groomNickname}`) || 'amira-hakim';

  const handleSaveAndCopyLink = async () => {
    const targetSlug = cleanSlug || autoSuggestedSlug;
    onSlugChange(targetSlug);
    setSaving(true);
    setSaveError(null);
    setIsPermissionError(false);

    const res = await upsertInvitation(targetSlug, data);
    setSaving(false);

    if (!res.ok) {
      setSaveError(res.error || 'Could not save invitation to Supabase.');
      setIsPermissionError(res.isPermissionError);
      return;
    }

    // Reflect clean /kad-jemputan-<slug> path in browser URL without losing ?edit
    try {
      const current = new URL(window.location.href);
      const cleanPathSlug = targetSlug.startsWith('kad-jemputan-')
        ? targetSlug
        : `kad-jemputan-${targetSlug}`;
      current.pathname = `/${cleanPathSlug}`;
      current.searchParams.delete('c');
      current.searchParams.delete('d');
      window.history.replaceState({}, '', current.toString());
    } catch {
      // Ignore history errors
    }

    const shareUrl = buildShortGuestUrl(targetSlug);
    setShareUrlPreview(shareUrl);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyClientInviteLink = async () => {
    const targetSlug = cleanSlug || autoSuggestedSlug;
    onSlugChange(targetSlug);
    const clientUrl = buildClientInviteUrl(targetSlug);
    setShareUrlPreview(clientUrl);
    try {
      await navigator.clipboard.writeText(clientUrl);
      setClientLinkCopied(true);
      window.setTimeout(() => setClientLinkCopied(false), 3000);
    } catch {
      setClientLinkCopied(false);
    }
  };

  const handleCopyRsvpLink = async () => {
    const targetSlug = cleanSlug || autoSuggestedSlug;
    onSlugChange(targetSlug);
    const rsvpUrl = buildCoupleRsvpDashboardUrl(targetSlug);
    setShareUrlPreview(rsvpUrl);
    try {
      await navigator.clipboard.writeText(rsvpUrl);
      setRsvpCopied(true);
      window.setTimeout(() => setRsvpCopied(false), 3000);
    } catch {
      setRsvpCopied(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setSqlCopied(true);
      window.setTimeout(() => setSqlCopied(false), 3000);
    } catch {
      setSqlCopied(false);
    }
  };

  const tabs: Array<{ id: EditorTab; label: string }> = [
    { id: 'cover', label: 'Cover & Style' },
    { id: 'couple', label: 'Couple' },
    { id: 'parents', label: 'Parents & Date' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'venue', label: 'Venue & Maps' },
    { id: 'security', label: 'Password & PIN' },
  ];

  const inputClass =
    'mt-1 min-h-[42px] w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-500 focus:outline-none';
  const labelClass = 'block text-xs font-medium text-stone-700';

  const autoInitials = `${(data.brideNickname || data.brideFullName || 'A').trim().charAt(0).toUpperCase()} & ${(data.groomNickname || data.groomFullName || 'H').trim().charAt(0).toUpperCase()}`;

  return (
    <motion.aside
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 bottom-0 z-50 flex max-h-[86dvh] flex-col rounded-t-2xl border-t border-stone-200 bg-[#FAF9F7] text-stone-900 shadow-2xl lg:inset-y-0 lg:right-0 lg:left-auto lg:max-h-none lg:w-[420px] lg:rounded-t-none lg:border-t-0 lg:border-l"
      aria-label="Invitation Editor Panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-stone-900">Invitation Editor</h2>
          <p className="text-xs text-stone-500">Live preview updates automatically</p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPreviewCover}
            title="Toggle between Cover and Invitation view"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Toggle Cover</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor panel"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-stone-500 hover:bg-stone-200/60 hover:text-stone-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-stone-200 bg-stone-100/70 px-4 py-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[36px] shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Fields */}
      <div className="editorial-scroll flex-1 space-y-6 overflow-y-auto px-5 py-5">
        {activeTab === 'cover' ? (
          <>
            {/* Cover Frame / Artwork Library */}
            <div>
              <span className={labelClass}>Cover Frame / Artwork Library</span>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Choose a minimalist or traditional frame for the first page cover
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                {COVER_FRAME_PRESETS.map((preset) => {
                  const selected = data.coverFrame === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateField('coverFrame', preset.id)}
                      className={`flex flex-col rounded-xl border p-2 text-left transition-all ${
                        selected
                          ? 'border-stone-900 bg-white ring-1 ring-stone-900'
                          : 'border-stone-200 bg-white/80 hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      <CoverFrameThumbnail frameId={preset.id} accentColor={theme.goldFoil} />
                      <span className="mt-2 text-xs font-semibold text-stone-900">
                        {preset.name}
                      </span>
                      <span className="text-[11px] text-stone-500">{preset.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Cover Image Upload / URL */}
            {data.coverFrame === 'custom-image' ? (
              <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className={labelClass}>Custom Cover Image</span>
                  {data.customCoverImage ? (
                    <button
                      type="button"
                      onClick={() => updateField('customCoverImage', '')}
                      className="text-[11px] font-medium text-rose-700 hover:underline"
                    >
                      Clear image
                    </button>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="ed-cover-img-url" className="block text-[11px] text-stone-600">
                    Paste Image URL
                  </label>
                  <input
                    id="ed-cover-img-url"
                    type="url"
                    value={data.customCoverImage.startsWith('data:') ? '' : data.customCoverImage}
                    onChange={(e) => updateField('customCoverImage', e.target.value)}
                    placeholder="https://example.com/couple-photo.jpg"
                    className={inputClass}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCustomImageUpload}
                    className="hidden"
                    id="ed-cover-file-upload"
                  />
                  <label
                    htmlFor="ed-cover-file-upload"
                    className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-stone-300 bg-stone-50 px-3 text-xs font-medium text-stone-700 hover:border-stone-400 hover:bg-stone-100"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>
                      {data.customCoverImage.startsWith('data:')
                        ? 'Replace Uploaded Photo'
                        : 'Upload Cover Photo'}
                    </span>
                  </label>
                </div>

                {uploadError ? <p className="text-[11px] text-rose-700">{uploadError}</p> : null}
              </div>
            ) : null}

            {/* Paper & Background Texture Library (Applies to both Cover & Inner Pages) */}
            <div>
              <span className={labelClass}>Paper &amp; Background Color (Cover &amp; Inner)</span>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Updates both the cover and second invitation page immediately
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(COVER_BACKGROUND_PRESETS) as CoverBackgroundId[]).map((id) => {
                  const bgPreset = COVER_BACKGROUND_PRESETS[id];
                  const selected = !data.customBgColor && data.coverBackground === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          coverBackground: id,
                          customBgColor: '',
                        })
                      }
                      className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
                        selected
                          ? 'border-stone-900 bg-white ring-1 ring-stone-900'
                          : 'border-stone-200 bg-white/80 hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      <span
                        className={`h-6 w-6 shrink-0 rounded-md border ${
                          bgPreset.hasGrain ? 'paper-grain' : ''
                        }`}
                        style={{
                          backgroundColor: bgPreset.bg,
                          borderColor: bgPreset.borderColor,
                        }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-xs font-medium text-stone-900">
                        {bgPreset.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Background Color Swatch Picker */}
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2">
                <label htmlFor="ed-custom-bg-color" className="text-xs font-medium text-stone-700">
                  Custom Background Color
                </label>
                <div className="flex items-center gap-2">
                  {data.customBgColor ? (
                    <button
                      type="button"
                      onClick={() => updateField('customBgColor', '')}
                      className="text-[11px] font-medium text-stone-500 hover:text-stone-900 hover:underline"
                    >
                      Reset
                    </button>
                  ) : null}
                  <input
                    id="ed-custom-bg-color"
                    type="color"
                    value={
                      data.customBgColor && /^#[0-9a-fA-F]{6}$/.test(data.customBgColor)
                        ? data.customBgColor
                        : COVER_BACKGROUND_PRESETS[data.coverBackground]?.bg ?? '#FAF7F2'
                    }
                    onChange={(e) => updateField('customBgColor', e.target.value)}
                    aria-label="Choose custom background color for cover and inner invitation"
                    className="h-7 w-10 cursor-pointer rounded border border-stone-200 bg-transparent p-0.5"
                  />
                </div>
              </div>
            </div>

            {/* Theme Accent Color Preset */}
            <div>
              <span className={labelClass}>Theme Accent Color</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
                  const preset = THEME_PRESETS[id];
                  const selected = data.theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => updateField('theme', id)}
                      className={`flex min-h-[42px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all ${
                        selected
                          ? 'border-stone-900 bg-white ring-1 ring-stone-900'
                          : 'border-stone-200 bg-white/80 hover:bg-white'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.swatch }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wax Seal Color Picker */}
            <div>
              <span className={labelClass}>Wax Seal Color</span>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {(Object.keys(WAX_SEAL_PRESETS) as WaxSealColorId[]).map((id) => {
                  const seal = WAX_SEAL_PRESETS[id];
                  const selected = data.waxSealColor === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => updateField('waxSealColor', id)}
                      title={seal.name}
                      className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 transition-all ${
                        selected
                          ? 'border-stone-900 bg-white ring-1 ring-stone-900'
                          : 'border-stone-200 bg-white/80 hover:bg-white'
                      }`}
                    >
                      <WaxSealEmblem colorId={id} size={30} />
                      <span className="w-full truncate text-center text-[10px] font-medium text-stone-700">
                        {seal.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inner Page Border Design (Second Page) */}
            <div className="border-t border-stone-200 pt-4">
              <span className={labelClass}>Inner Page Border Design</span>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Full-height stationery border framing the opened invitation
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {INNER_BORDER_PRESETS.map((preset) => {
                  const selected = (data.innerBorder ?? 'rattan-vine') === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateField('innerBorder', preset.id)}
                      className={`flex flex-col rounded-xl border p-2 text-left transition-all ${
                        selected
                          ? 'border-stone-900 bg-white ring-1 ring-stone-900'
                          : 'border-stone-200 bg-white/80 hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      <InnerBorderThumbnail
                        borderId={preset.id}
                        accentColor={theme.accent}
                        goldColor={theme.goldFoil}
                      />
                      <span className="mt-1.5 text-xs font-semibold text-stone-900">
                        {preset.name}
                      </span>
                      <span className="text-[10px] leading-tight text-stone-500">
                        {preset.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Entrance & Scroll Animation Library */}
            <div className="border-t border-stone-200 pt-4">
              <span className={labelClass}>Entrance &amp; Scroll Animation</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {ANIMATION_STYLE_PRESETS.map((preset) => {
                  const selected = (data.animationStyle ?? 'envelope-unfold') === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateField('animationStyle', preset.id)}
                      className={`flex flex-col rounded-xl border px-3 py-2.5 text-left transition-all ${
                        selected
                          ? 'border-stone-900 bg-white ring-1 ring-stone-900'
                          : 'border-stone-200 bg-white/80 hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      <span className="text-xs font-semibold text-stone-900">{preset.name}</span>
                      <span className="mt-0.5 text-[10px] leading-tight text-stone-500">
                        {preset.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ambient Particle Effects */}
            <div className="border-t border-stone-200 pt-4">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-stone-500" />
                <span className={labelClass}>Ambient Particle Effect</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {AMBIENT_PARTICLE_PRESETS.map((preset) => {
                  const normalizedParticle =
                    (data.ambientParticle as string) === 'fireflies-bokeh'
                      ? 'soft-snowfall'
                      : (data.ambientParticle ?? 'gold-dust');
                  const selected = normalizedParticle === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateField('ambientParticle', preset.id)}
                      className={`flex flex-col rounded-xl border px-3 py-2.5 text-left transition-all ${
                        selected
                          ? 'border-stone-900 bg-white ring-1 ring-stone-900'
                          : 'border-stone-200 bg-white/80 hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      <span className="text-xs font-semibold text-stone-900">{preset.name}</span>
                      <span className="mt-0.5 text-[10px] leading-tight text-stone-500">
                        {preset.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Background Music Selector */}
            <div className="space-y-3 border-t border-stone-200 pt-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Music2 className="h-3.5 w-3.5 text-stone-500" />
                  <span className={labelClass}>Background Music</span>
                </div>
                {onToggleMusic ? (
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 text-[11px] font-medium text-stone-700 hover:bg-stone-50"
                  >
                    {musicPlaying ? (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>Stop Preview</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        <span>Test Music</span>
                      </>
                    )}
                  </button>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {MUSIC_TRACK_PRESETS.map((preset) => {
                  const normalizedMusic =
                    data.musicTrack === 'malay-gambus'
                      ? 'warm-cello'
                      : (data.musicTrack ?? 'piano-romance');
                  const selected = normalizedMusic === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateField('musicTrack', preset.id)}
                      className={`flex flex-col rounded-xl border px-3 py-2.5 text-left transition-all ${
                        selected
                          ? 'border-stone-900 bg-white ring-1 ring-stone-900'
                          : 'border-stone-200 bg-white/80 hover:border-stone-300 hover:bg-white'
                      }`}
                    >
                      <span className="text-xs font-semibold text-stone-900">{preset.name}</span>
                      <span className="mt-0.5 text-[10px] leading-tight text-stone-500">
                        {preset.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              {data.musicTrack === 'custom-url' ? (
                <div>
                  <label htmlFor="ed-custom-music-url" className={labelClass}>
                    Direct MP3 Audio URL
                  </label>
                  <input
                    id="ed-custom-music-url"
                    type="url"
                    value={data.customMusicUrl ?? ''}
                    onChange={(e) => updateField('customMusicUrl', e.target.value)}
                    placeholder="https://example.com/wedding-song.mp3"
                    className={inputClass}
                  />
                  {data.customMusicUrl && !isValidHttpUrl(data.customMusicUrl) ? (
                    <p className="mt-1 text-[11px] text-rose-700">
                      Please enter a valid https:// or http:// audio URL.
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-stone-500">
                      Paste a direct .mp3 link; falls back softly to piano if blocked by CORS.
                    </p>
                  )}
                </div>
              ) : null}
            </div>

            {/* Cover Copy Fields */}
            <div className="space-y-3.5 border-t border-stone-200 pt-4">
              <div>
                <label htmlFor="ed-cover-subtitle" className={labelClass}>
                  Cover Subtitle / Header Title
                </label>
                <input
                  id="ed-cover-subtitle"
                  type="text"
                  value={data.coverSubtitle}
                  onChange={(e) => updateField('coverSubtitle', e.target.value)}
                  placeholder="e.g. Walimatulurus or The Wedding of"
                  className={inputClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="ed-cover-monogram" className={labelClass}>
                    Cover Monogram
                  </label>
                  <button
                    type="button"
                    onClick={() => updateField('coverMonogram', autoInitials)}
                    className="text-[11px] font-medium text-stone-600 underline-offset-2 hover:underline"
                  >
                    Use {autoInitials}
                  </button>
                </div>
                <input
                  id="ed-cover-monogram"
                  type="text"
                  value={data.coverMonogram}
                  onChange={(e) => updateField('coverMonogram', e.target.value)}
                  placeholder={autoInitials}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="ed-cover-teaser" className={labelClass}>
                  Bottom Venue Teaser Text
                </label>
                <input
                  id="ed-cover-teaser"
                  type="text"
                  value={data.coverVenueTeaser}
                  onChange={(e) => updateField('coverVenueTeaser', e.target.value)}
                  placeholder="e.g. Glasshouse Seputeh · Kuala Lumpur"
                  className={inputClass}
                />
              </div>
            </div>
          </>
        ) : null}

        {activeTab === 'couple' ? (
          <>
            {/* Theme Color Preset */}
            <div>
              <span className={labelClass}>Invitation Section Theme Preset</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
                  const preset = THEME_PRESETS[id];
                  const selected = data.theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => updateField('theme', id)}
                      className={`flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        selected
                          ? 'border-stone-900 bg-white text-stone-900'
                          : 'border-stone-200 bg-white/70 text-stone-700 hover:bg-white'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.swatch }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              <div>
                <label htmlFor="ed-bride-full" className={labelClass}>
                  Bride Full Name
                </label>
                <input
                  id="ed-bride-full"
                  type="text"
                  value={data.brideFullName}
                  onChange={(e) => updateField('brideFullName', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="ed-bride-nick" className={labelClass}>
                  Bride Nickname
                </label>
                <input
                  id="ed-bride-nick"
                  type="text"
                  value={data.brideNickname}
                  onChange={(e) => updateField('brideNickname', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="ed-groom-full" className={labelClass}>
                  Groom Full Name
                </label>
                <input
                  id="ed-groom-full"
                  type="text"
                  value={data.groomFullName}
                  onChange={(e) => updateField('groomFullName', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="ed-groom-nick" className={labelClass}>
                  Groom Nickname
                </label>
                <input
                  id="ed-groom-nick"
                  type="text"
                  value={data.groomNickname}
                  onChange={(e) => updateField('groomNickname', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Quick pointer to Security tab */}
            <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-stone-500" />
                <span className="text-xs font-medium text-stone-700">
                  Editor Password &amp; Couple RSVP PIN
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('security')}
                className="text-xs font-semibold text-stone-900 underline underline-offset-2"
              >
                Change Password
              </button>
            </div>
          </>
        ) : null}

        {activeTab === 'security' ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-4">
              <div className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-stone-600" />
                <div>
                  <h3 className="text-xs font-semibold text-stone-900">
                    Editor View Password / PIN
                  </h3>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    Change the password required when opening ?edit or triple-tapping the footer.
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="ed-admin-pin" className={labelClass}>
                  Editor Password or PIN
                </label>
                <div className="relative mt-1">
                  <input
                    id="ed-admin-pin"
                    type={showAdminPass ? 'text' : 'password'}
                    maxLength={24}
                    value={data.adminPin ?? '1234'}
                    onChange={(e) => updateField('adminPin', e.target.value.slice(0, 24))}
                    placeholder="Default: 1234"
                    className="min-h-[42px] w-full rounded-lg border border-stone-200 bg-white pr-10 pl-3 py-2 text-sm text-stone-900 focus:border-stone-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPass((prev) => !prev)}
                    aria-label={showAdminPass ? 'Hide editor password' : 'Show editor password'}
                    className="absolute inset-y-0 right-1 flex min-w-[36px] items-center justify-center text-stone-500 hover:text-stone-800"
                  >
                    {showAdminPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-stone-500">
                  Supports numbers or text (up to 24 characters). Defaults to 1234 if left blank.
                  Click &ldquo;Save &amp; Copy Guest Link&rdquo; below to persist to Supabase.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-3">
              <div>
                <h3 className="text-xs font-semibold text-stone-900">
                  Couple RSVP Dashboard PIN (Optional)
                </h3>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  Set a 4-digit PIN so guests cannot open this couple&apos;s live &amp;rsvp=true dashboard.
                </p>
              </div>

              <div>
                <label htmlFor="ed-couple-rsvp-pin" className={labelClass}>
                  Couple RSVP PIN (4 digits)
                </label>
                <input
                  id="ed-couple-rsvp-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={data.coupleRsvpPin ?? ''}
                  onChange={(e) =>
                    updateField(
                      'coupleRsvpPin',
                      e.target.value.replace(/\D/g, '').slice(0, 4),
                    )
                  }
                  placeholder="Optional (e.g. 4321)"
                  className={inputClass}
                />
                <p className="mt-1 text-[11px] text-stone-500">
                  Leave blank if the couple prefers direct RSVP dashboard access without a PIN.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'parents' ? (
          <div className="space-y-4">
            <div>
              <label htmlFor="ed-greeting" className={labelClass}>
                Formal Greeting
              </label>
              <input
                id="ed-greeting"
                type="text"
                value={data.formalGreeting}
                onChange={(e) => updateField('formalGreeting', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="ed-subtext" className={labelClass}>
                Invitation Note
              </label>
              <textarea
                id="ed-subtext"
                rows={3}
                value={data.invitationSubtext}
                onChange={(e) => updateField('invitationSubtext', e.target.value)}
                className={`${inputClass} min-h-[80px]`}
              />
            </div>

            <div>
              <label htmlFor="ed-bride-parents" className={labelClass}>
                Bride&apos;s Parents&apos; Names
              </label>
              <input
                id="ed-bride-parents"
                type="text"
                value={data.brideParents}
                onChange={(e) => updateField('brideParents', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="ed-groom-parents" className={labelClass}>
                Groom&apos;s Parents&apos; Names
              </label>
              <input
                id="ed-groom-parents"
                type="text"
                value={data.groomParents}
                onChange={(e) => updateField('groomParents', e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ed-date" className={labelClass}>
                  Ceremony Date
                </label>
                <input
                  id="ed-date"
                  type="date"
                  value={data.ceremonyDate}
                  onChange={(e) => updateField('ceremonyDate', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-time" className={labelClass}>
                  Countdown Start Time
                </label>
                <input
                  id="ed-time"
                  type="time"
                  value={data.countdownTime}
                  onChange={(e) => updateField('countdownTime', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'schedule' ? (
          <div className="space-y-4">
            {data.schedule.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-2.5 rounded-xl border border-stone-200 bg-white p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-600">Event {idx + 1}</span>
                  {data.schedule.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeScheduleItem(item.id)}
                      aria-label={`Remove event ${idx + 1}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-stone-400 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                <div>
                  <label className={labelClass}>Event Title</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateScheduleItem(item.id, { title: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Time Range</label>
                  <input
                    type="text"
                    value={item.timeRange}
                    onChange={(e) => updateScheduleItem(item.id, { timeRange: e.target.value })}
                    placeholder="e.g. 09:30 AM – 11:00 AM"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Note (Optional)</label>
                  <input
                    type="text"
                    value={item.note ?? ''}
                    onChange={(e) => updateScheduleItem(item.id, { note: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addScheduleItem}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-stone-300 bg-white px-3 text-xs font-medium text-stone-700 hover:border-stone-400 hover:bg-stone-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Schedule Item</span>
            </button>
          </div>
        ) : null}

        {activeTab === 'venue' ? (
          <div className="space-y-4">
            <div>
              <label htmlFor="ed-venue-name" className={labelClass}>
                Venue Name
              </label>
              <input
                id="ed-venue-name"
                type="text"
                value={data.venueName}
                onChange={(e) => updateField('venueName', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="ed-venue-addr" className={labelClass}>
                Full Address
              </label>
              <textarea
                id="ed-venue-addr"
                rows={2}
                value={data.venueAddress}
                onChange={(e) => updateField('venueAddress', e.target.value)}
                className={`${inputClass} min-h-[68px]`}
              />
            </div>

            <button
              type="button"
              onClick={handleAutoGenerateMapLinks}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>Auto-fill Map &amp; Embed Links from Venue</span>
            </button>

            <div>
              <label htmlFor="ed-gmaps-link" className={labelClass}>
                Google Maps Link
              </label>
              <input
                id="ed-gmaps-link"
                type="url"
                value={data.googleMapsUrl}
                onChange={(e) => updateField('googleMapsUrl', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="ed-waze-link" className={labelClass}>
                Waze Link
              </label>
              <input
                id="ed-waze-link"
                type="url"
                value={data.wazeUrl}
                onChange={(e) => updateField('wazeUrl', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="ed-embed-url" className={labelClass}>
                Google Maps Embed URL (&lt;iframe&gt; src)
              </label>
              <input
                id="ed-embed-url"
                type="url"
                value={data.googleMapsEmbedUrl}
                onChange={(e) => updateField('googleMapsEmbedUrl', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        ) : null}

        {/* Reset & Couple RSVP Report */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-4">
          {confirmReset ? (
            <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2">
              <span className="text-xs font-medium text-rose-800">Restore default invitation?</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[34px] rounded-md px-2.5 text-xs font-medium text-stone-700 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                    setShareUrlPreview(null);
                  }}
                  className="min-h-[34px] rounded-md bg-rose-700 px-2.5 text-xs font-medium text-white"
                >
                  Confirm
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Default</span>
              </button>

              <button
                type="button"
                onClick={onOpenRsvpReport}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <ClipboardList className="h-3.5 w-3.5" />
                <span>Couple RSVP Report</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Footer Slug & Save Bar */}
      <div className="space-y-2.5 border-t border-stone-200 bg-white px-5 py-3.5">
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="ed-couple-slug" className="text-xs font-medium text-stone-700">
              Couple URL Slug
            </label>
            <span className="text-[11px] text-stone-500">
              /kad-jemputan-{(cleanSlug || autoSuggestedSlug).replace(/^kad-jemputan-/, '')}
            </span>
          </div>
          <input
            id="ed-couple-slug"
            type="text"
            value={slug}
            onChange={(e) => {
              setSaveError(null);
              onSlugChange(e.target.value);
            }}
            onBlur={() => onSlugChange(cleanSlug || autoSuggestedSlug)}
            placeholder={autoSuggestedSlug}
            className="mt-1 min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-900 focus:border-stone-500 focus:bg-white focus:outline-none"
          />
        </div>

        {saveError ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-800">
            <p className="font-medium">
              {isPermissionError
                ? 'Supabase needs table/RLS permissions enabled before saving.'
                : saveError}
            </p>
            {isPermissionError ? (
              <button
                type="button"
                onClick={handleCopySql}
                className="mt-1.5 inline-flex min-h-[32px] items-center gap-1 rounded border border-rose-300 bg-white px-2.5 text-[11px] font-medium text-rose-800 hover:bg-rose-50"
              >
                {sqlCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{sqlCopied ? 'Setup SQL Copied' : 'Copy Supabase Setup SQL'}</span>
              </button>
            ) : null}
          </div>
        ) : null}

        {shareUrlPreview ? (
          <input
            type="text"
            readOnly
            value={shareUrlPreview}
            onFocus={(e) => e.target.select()}
            aria-label="Generated guest share link"
            className="min-h-[36px] w-full rounded-md border border-stone-200 bg-stone-50 px-2.5 text-xs text-stone-600"
          />
        ) : null}

        <button
          type="button"
          onClick={() => void handleSaveAndCopyLink()}
          disabled={saving}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-transform active:scale-[0.98] disabled:opacity-70"
          style={{ backgroundColor: theme.accent }}
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              <span>Saving to Supabase...</span>
            </>
          ) : copied ? (
            <>
              <Check className="h-4 w-4 shrink-0" />
              <span>Saved &amp; Guest Link Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" />
              <span>Save &amp; Copy Guest Link</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleCopyClientInviteLink()}
          className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-50 active:scale-[0.98]"
        >
          {clientLinkCopied ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>Client Invite Link Copied</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              <span>Copy Client Invite Link</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleCopyRsvpLink()}
          className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-100 active:scale-[0.98]"
        >
          {rsvpCopied ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>Couple RSVP Link Copied</span>
            </>
          ) : (
            <>
              <ClipboardList className="h-3.5 w-3.5 shrink-0" />
              <span>Copy Couple RSVP Link</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
