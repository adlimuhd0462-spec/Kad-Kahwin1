import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Disc3, VolumeX } from 'lucide-react';
import { resolveEffectiveTheme } from './data/themes';
import {
  DEFAULT_WEDDING_DATA,
  INITIAL_WISHES,
  RsvpWish,
  WeddingData,
} from './types/wedding';
import { decodeWeddingData } from './utils/shareCodec';
import { ambientMusic } from './utils/ambientMusic';
import {
  fetchApprovedWishes,
  fetchInvitationBySlug,
  normalizeSlug,
  submitRsvpToSupabase,
  subscribeToRsvps,
} from './lib/supabaseService';
import { CoverReveal } from './components/CoverReveal';
import { CoupleAndParents } from './components/CoupleAndParents';
import { CeremonyCountdown } from './components/CeremonyCountdown';
import { VenueLocation } from './components/VenueLocation';
import { RsvpAndWishes } from './components/RsvpAndWishes';
import { NaturalSideBorders } from './components/NaturalSideBorders';
import { AmbientParticles } from './components/AmbientParticles';
import { RoyalDoorsReveal } from './components/RoyalDoorsReveal';
import { PinPromptModal } from './components/PinPromptModal';
import { AdminEditorDrawer } from './components/AdminEditorDrawer';
import { CoupleRsvpDashboard } from './components/CoupleRsvpDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';

interface InitialRouteState {
  coupleSlug: string;
  fetchSlugTarget: string;
  hasExplicitSlug: boolean;
  isEditParam: boolean;
  isRsvpDashboardParam: boolean;
  fallbackData: WeddingData;
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string,
) {
  if (typeof document === 'undefined') return;
  let tag = document.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`,
  );
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function formatMetaWeddingDescription(dateStr?: string, venueName?: string): string {
  let formattedDate = '';
  if (dateStr) {
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      formattedDate = parsed.toLocaleDateString('ms-MY', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  }
  const cleanVenue = (venueName ?? '').trim();
  if (formattedDate && cleanVenue) {
    return `Jemputan ke majlis perkahwinan pada ${formattedDate} di ${cleanVenue}. Klik untuk lihat butiran majlis, lokasi & RSVP.`;
  }
  if (cleanVenue) {
    return `Jemputan ke majlis perkahwinan di ${cleanVenue}. Klik untuk lihat butiran majlis, lokasi & RSVP.`;
  }
  if (formattedDate) {
    return `Jemputan ke majlis perkahwinan pada ${formattedDate}. Klik untuk lihat butiran majlis, lokasi & RSVP.`;
  }
  return 'Jemputan rasmi ke majlis perkahwinan. Klik untuk lihat aturcara, lokasi Waze/Maps & pengesahan kehadiran (RSVP).';
}

function getInitialRouteState(): InitialRouteState {
  if (typeof window === 'undefined') {
    return {
      coupleSlug: 'amira-hakim',
      fetchSlugTarget: '',
      hasExplicitSlug: false,
      isEditParam: false,
      isRsvpDashboardParam: false,
      fallbackData: DEFAULT_WEDDING_DATA,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const rawQuerySlug = params.get('c') || '';
  const cleanQuerySlug = normalizeSlug(rawQuerySlug);

  // Also support clean URL paths such as /kad-jemputan-amira-hakim
  const trimmedPath = window.location.pathname.replace(/^\/+|\/+$/g, '');
  const isSinglePathSegment =
    Boolean(trimmedPath) &&
    !trimmedPath.includes('/') &&
    !trimmedPath.includes('.') &&
    trimmedPath.toLowerCase() !== 'index.html';
  const cleanPathSlug = isSinglePathSegment ? normalizeSlug(trimmedPath) : '';

  const fetchSlugTarget = cleanQuerySlug || cleanPathSlug;
  const resolvedDefaultSlug = cleanQuerySlug
    ? cleanQuerySlug
    : cleanPathSlug.startsWith('kad-jemputan-')
      ? cleanPathSlug.replace(/^kad-jemputan-/, '') || cleanPathSlug
      : cleanPathSlug;

  // Support both ?edit=true and ?edit (as well as &edit / &edit=true)
  const isEditParam = params.has('edit') && params.get('edit') !== 'false';
  const isRsvpDashboardParam = params.has('rsvp') && params.get('rsvp') !== 'false';
  const legacyEncoded = params.get('d');

  let fallbackData = DEFAULT_WEDDING_DATA;
  if (legacyEncoded) {
    const decoded = decodeWeddingData(legacyEncoded);
    if (decoded) fallbackData = decoded;
  }

  return {
    coupleSlug: resolvedDefaultSlug || 'amira-hakim',
    fetchSlugTarget,
    hasExplicitSlug: Boolean(fetchSlugTarget),
    isEditParam,
    isRsvpDashboardParam,
    fallbackData,
  };
}

export default function App() {
  const initialRef = useRef(getInitialRouteState());
  const [coupleSlug, setCoupleSlug] = useState<string>(initialRef.current.coupleSlug);
  // Start as null when ?c=<slug> or /kad-jemputan-<slug> is present so default Amira & Hakim never flashes or sticks
  const [weddingData, setWeddingData] = useState<WeddingData | null>(
    initialRef.current.hasExplicitSlug ? null : initialRef.current.fallbackData,
  );
  const [wishes, setWishes] = useState<RsvpWish[]>(
    initialRef.current.hasExplicitSlug ? [] : INITIAL_WISHES,
  );
  const [isLoadingInvite, setIsLoadingInvite] = useState<boolean>(
    initialRef.current.hasExplicitSlug,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isOpened, setIsOpened] = useState(false);
  const [isDoorTransitioning, setIsDoorTransitioning] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Hidden Admin Editor & Couple RSVP Report view states
  // Never unlock Admin Editor automatically on ?edit / ?edit=true — always require PIN lock modal first
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [pendingEditUnlock, setPendingEditUnlock] = useState(
    initialRef.current.isEditParam && !initialRef.current.isRsvpDashboardParam,
  );
  const [showRsvpDashboard, setShowRsvpDashboard] = useState(
    initialRef.current.isRsvpDashboardParam,
  );
  const [rsvpUnlocked, setRsvpUnlocked] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);

  // Triple-tap tracking for secret footer trigger
  const tapTimestampsRef = useRef<number[]>([]);

  const resolvedData = weddingData ?? DEFAULT_WEDDING_DATA;
  const theme = resolveEffectiveTheme(resolvedData);
  const safeAmbientParticle =
    (resolvedData.ambientParticle as string) === 'fireflies-bokeh'
      ? 'soft-snowfall'
      : resolvedData.ambientParticle;

  useEffect(() => {
    if (isLoadingInvite || !weddingData) {
      document.title = 'Kad Jemputan Perkahwinan';
      return;
    }

    const dynamicTitle = `Kad Jemputan Perkahwinan ${weddingData.brideNickname} & ${weddingData.groomNickname}`;
    const dynamicDesc = formatMetaWeddingDescription(
      weddingData.ceremonyDate,
      weddingData.venueName,
    );

    document.title = dynamicTitle;
    upsertMetaTag('property', 'og:title', dynamicTitle);
    upsertMetaTag('name', 'twitter:title', dynamicTitle);
    upsertMetaTag('property', 'og:description', dynamicDesc);
    upsertMetaTag('name', 'twitter:description', dynamicDesc);
    upsertMetaTag('name', 'description', dynamicDesc);
  }, [isLoadingInvite, weddingData]);

  useEffect(() => {
    ambientMusic.configure(resolvedData.musicTrack, resolvedData.customMusicUrl);
  }, [resolvedData.musicTrack, resolvedData.customMusicUrl]);

  useEffect(() => {
    return () => {
      ambientMusic.stop();
    };
  }, []);

  const loadInviteFromSupabase = useCallback(async (slugToFetch: string) => {
    setIsLoadingInvite(true);
    setLoadError(null);
    try {
      const res = await fetchInvitationBySlug(slugToFetch);
      if (res.data) {
        if (res.matchedSlug) setCoupleSlug(res.matchedSlug);
        setWeddingData(res.data);
      } else if (res.error && !res.error.toLowerCase().includes('0 rows')) {
        // Real fetch error (network/permissions); allow retry or fallback
        setLoadError(res.error);
        setWeddingData(DEFAULT_WEDDING_DATA);
      } else {
        // Slug does not exist yet in Supabase — fall back to default template
        setWeddingData(DEFAULT_WEDDING_DATA);
      }
    } finally {
      setIsLoadingInvite(false);
    }
  }, []);

  // Load invitation config from Supabase when ?c=<slug> or /kad-jemputan-<slug> is present
  useEffect(() => {
    if (!initialRef.current.hasExplicitSlug) {
      setIsLoadingInvite(false);
      return;
    }

    let cancelled = false;
    setIsLoadingInvite(true);
    setLoadError(null);

    (async () => {
      try {
        const res = await fetchInvitationBySlug(initialRef.current.fetchSlugTarget);
        if (cancelled) return;
        if (res.data) {
          if (res.matchedSlug) setCoupleSlug(res.matchedSlug);
          setWeddingData(res.data);
        } else {
          if (res.error && !res.error.toLowerCase().includes('0 rows')) {
            setLoadError(res.error);
          }
          setWeddingData(DEFAULT_WEDDING_DATA);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingInvite(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load approved wishes from Supabase & subscribe to real-time updates
  const activeSlug = normalizeSlug(coupleSlug) || 'amira-hakim';

  const refreshApprovedWishes = useCallback(async () => {
    const res = await fetchApprovedWishes(activeSlug);
    if (!res.error) {
      if (res.wishes.length > 0 || initialRef.current.hasExplicitSlug) {
        setWishes(res.wishes);
      }
    }
  }, [activeSlug]);

  useEffect(() => {
    if (showRsvpDashboard) return;
    void refreshApprovedWishes();
    const unsubscribe = subscribeToRsvps(activeSlug, () => {
      void refreshApprovedWishes();
    });
    return unsubscribe;
  }, [activeSlug, refreshApprovedWishes, showRsvpDashboard]);

  const handleDataChange = (next: WeddingData) => {
    setWeddingData(next);
  };

  const handleResetData = () => {
    setWeddingData(DEFAULT_WEDDING_DATA);
  };

  const handleAddWish = async (
    wishInput: Omit<RsvpWish, 'id' | 'createdAt'>,
  ): Promise<{ ok: boolean; error?: string; isNetworkError?: boolean }> => {
    const res = await submitRsvpToSupabase(activeSlug, wishInput);
    if (res.error || !res.wish) {
      return {
        ok: false,
        error: res.error || 'Could not save RSVP to Supabase.',
        isNetworkError: res.isNetworkError,
      };
    }

    setWishes((prev) => {
      if (prev.some((item) => item.id === res.wish!.id)) return prev;
      return [res.wish!, ...prev];
    });
    return { ok: true };
  };

  const handleToggleMusic = () => {
    if (musicPlaying) {
      ambientMusic.stop();
      setMusicPlaying(false);
    } else {
      ambientMusic.configure(resolvedData.musicTrack, resolvedData.customMusicUrl);
      const started = ambientMusic.start();
      setMusicPlaying(started);
    }
  };

  const handleOpenInvitation = (withMusic: boolean) => {
    ambientMusic.configure(resolvedData.musicTrack, resolvedData.customMusicUrl);
    if (resolvedData.animationStyle === 'royal-doors') {
      setIsDoorTransitioning(true);
    }
    setIsOpened(true);
    if (withMusic && !musicPlaying) {
      const started = ambientMusic.start();
      setMusicPlaying(started);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFooterTap = () => {
    if (isEditorOpen) return;
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t < 900);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (recent.length >= 3) {
      tapTimestampsRef.current = [];
      setShowPinModal(true);
    }
  };

  const handleOpenRsvpReport = () => {
    setRsvpUnlocked(true);
    setShowRsvpDashboard(true);
    setIsEditorOpen(false);
    try {
      const url = new URL(window.location.href);
      if (!url.pathname.startsWith('/kad-jemputan-')) {
        url.searchParams.set('c', activeSlug);
      }
      url.searchParams.set('rsvp', 'true');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore URL update errors
    }
  };

  const handleCloseRsvpReport = () => {
    setShowRsvpDashboard(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('rsvp');
      if (activeSlug && !url.pathname.startsWith('/kad-jemputan-')) {
        url.searchParams.set('c', activeSlug);
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore URL update errors
    }
  };

  const handleDismissAdminPinModal = () => {
    setShowPinModal(false);
    setPendingEditUnlock(false);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('edit')) {
        url.searchParams.delete('edit');
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      // Ignore URL errors
    }
  };

  const ceremonyYear = resolvedData.ceremonyDate?.slice(0, 4) || '2027';
  const expectedAdminPin = (resolvedData.adminPin ?? '').trim() || '1234';
  const configuredRsvpPin = (resolvedData.coupleRsvpPin ?? '').trim();

  if (showRsvpDashboard) {
    if (isLoadingInvite || !weddingData) {
      return (
        <ErrorBoundary>
          <div className="flex min-h-screen w-full flex-col items-center justify-center gap-3.5 bg-[#FAF8F5] px-6 text-center text-stone-800">
            <div
              className="h-7 w-7 animate-spin rounded-full border-2 border-t-transparent"
              style={{ borderColor: '#B89450', borderTopColor: 'transparent' }}
            />
            <p className="font-serif-editorial text-xl italic text-stone-900">
              Loading RSVP Dashboard...
            </p>
          </div>
        </ErrorBoundary>
      );
    }

    if (configuredRsvpPin && !rsvpUnlocked) {
      return (
        <ErrorBoundary>
          <div className="min-h-screen w-full bg-[#FAF8F5] text-stone-800">
            <PinPromptModal
              theme={theme}
              mode="rsvp"
              expectedPin={configuredRsvpPin}
              coupleLabel={`${resolvedData.brideNickname} & ${resolvedData.groomNickname}`}
              fullScreenBackdrop
              cancelLabel="Back to Invitation"
              onUnlock={() => setRsvpUnlocked(true)}
              onClose={handleCloseRsvpReport}
            />
          </div>
        </ErrorBoundary>
      );
    }

    return (
      <ErrorBoundary>
        <CoupleRsvpDashboard
          slug={activeSlug}
          data={weddingData}
          fallbackWishes={wishes}
          theme={theme}
          onRsvpDeleted={(deletedId) =>
            setWishes((prev) => prev.filter((item) => item.id !== deletedId))
          }
          onBackToInvitation={handleCloseRsvpReport}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div
        className="min-h-[100dvh] w-full transition-colors duration-300 lg:flex lg:justify-center"
        style={{ backgroundColor: isLoadingInvite ? '#1F1B18' : theme.outerBackdrop }}
      >
        {/* Centered Mobile Frame (max-width 480px) with 3D Tactile Card Depth */}
        <main
          className={`paper-grain relative mx-auto min-h-[100dvh] w-full max-w-[480px] overflow-x-hidden transition-all duration-500 ${
            isEditorOpen ? 'lg:mr-[420px] lg:ml-auto' : ''
          }`}
          style={{
            backgroundColor: isLoadingInvite ? '#FAF7F2' : theme.canvasBg,
            color: isLoadingInvite ? '#241F1C' : theme.inkPrimary,
            boxShadow:
              '0 28px 64px -16px rgba(0, 0, 0, 0.45), 0 12px 28px -8px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
          }}
        >
          {isLoadingInvite || !weddingData ? (
            <div
              className="flex min-h-[100dvh] flex-col items-center justify-center gap-3.5 px-6 text-center"
              style={{ backgroundColor: '#FAF7F2', color: '#695E56' }}
            >
              <div
                className="h-7 w-7 animate-spin rounded-full border-2 border-t-transparent"
                style={{ borderColor: '#B89450', borderTopColor: 'transparent' }}
              />
              <p className="font-serif-editorial text-xl italic" style={{ color: '#241F1C' }}>
                Loading Invitation...
              </p>
            </div>
          ) : (
          <>
            {loadError && isEditorOpen ? (
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
                <span>Could not load saved row for “{activeSlug}”: {loadError}. </span>
                <button
                  type="button"
                  onClick={() => void loadInviteFromSupabase(activeSlug)}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            ) : null}

            <AnimatePresence mode={resolvedData.animationStyle === 'royal-doors' ? 'sync' : 'wait'}>
              {!isOpened ? (
                <CoverReveal
                  key="cover"
                  data={weddingData}
                  theme={theme}
                  musicPlaying={musicPlaying}
                  onToggleMusic={handleToggleMusic}
                  onOpen={handleOpenInvitation}
                />
              ) : (
                <motion.div
                  key="invitation-body"
                  initial={
                    weddingData.animationStyle === 'royal-doors'
                      ? { opacity: 1, y: 0 }
                      : weddingData.animationStyle === 'botanical-breeze'
                        ? { opacity: 0, scale: 0.975 }
                        : weddingData.animationStyle === 'editorial-slide'
                          ? { opacity: 0, y: 24 }
                          : { opacity: 0, y: 18 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration:
                      weddingData.animationStyle === 'royal-doors'
                        ? 0.25
                        : weddingData.animationStyle === 'editorial-slide'
                          ? 0.95
                          : 1.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    backgroundColor: theme.canvasBg,
                    color: theme.inkPrimary,
                    willChange: 'transform, opacity',
                  }}
                  className="relative"
                >
                  {/* Full-Height Continuous Stationery Borders (Top to Bottom) */}
                  <NaturalSideBorders
                    theme={theme}
                    borderId={weddingData.innerBorder}
                    breezeMotion={weddingData.animationStyle === 'botanical-breeze'}
                  />

                  {/* Subtle Non-Blocking Ambient Particle Effect */}
                  <AmbientParticles effect={safeAmbientParticle} theme={theme} />

                  {/* Invitation Sections */}
                  <div className="relative z-0">
                    <CoupleAndParents data={weddingData} theme={theme} />
                    <CeremonyCountdown data={weddingData} theme={theme} />
                    <VenueLocation data={weddingData} theme={theme} />
                    <RsvpAndWishes
                      wishes={wishes}
                      onAddWish={handleAddWish}
                      theme={theme}
                      coupleLabel={`${weddingData.brideNickname} & ${weddingData.groomNickname}`}
                      animationStyle={weddingData.animationStyle}
                    />
                  </div>

                  {/* Quiet Editorial Footer with Secret Triple-Tap Trigger */}
                  <footer
                    className="relative z-0 border-t px-10 pt-8 pb-12 text-center sm:px-11"
                    style={{
                      backgroundColor: theme.canvasBg,
                      borderColor: theme.hairline,
                    }}
                  >
                    <p
                      className="font-serif-editorial text-2xl italic"
                      style={{ color: theme.inkPrimary }}
                    >
                      {weddingData.brideNickname} &amp; {weddingData.groomNickname}
                    </p>
                    <p
                      onClick={handleFooterTap}
                      className="mt-2 select-none text-[11px] tracking-wider"
                      style={{ color: theme.inkMuted }}
                    >
                      &copy; {ceremonyYear} {weddingData.brideNickname} &amp;{' '}
                      {weddingData.groomNickname} · All Rights Reserved
                    </p>
                  </footer>

                  {/* Luxury Floating Vinyl / Music Player Toggle (bottom-right) */}
                  <div className="pointer-events-none sticky bottom-4 z-30 -mt-16 flex justify-end px-4 pb-4">
                    <button
                      type="button"
                      onClick={handleToggleMusic}
                      aria-label={musicPlaying ? 'Pause background music' : 'Play background music'}
                      aria-pressed={musicPlaying}
                      className="pointer-events-auto relative inline-flex h-[46px] w-[46px] items-center justify-center rounded-full border backdrop-blur-md transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{
                        borderColor: musicPlaying ? theme.goldFoil : theme.hairline,
                        backgroundColor: 'rgba(255, 255, 255, 0.92)',
                        color: musicPlaying ? theme.accent : theme.inkMuted,
                        outlineColor: theme.accent,
                        boxShadow:
                          '0 8px 20px -6px rgba(28, 22, 18, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
                      }}
                    >
                      {musicPlaying ? (
                        <Disc3 className="h-5 w-5 animate-vinyl-spin" />
                      ) : (
                        <VolumeX className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isDoorTransitioning ? (
              <RoyalDoorsReveal
                data={weddingData}
                onComplete={() => setIsDoorTransitioning(false)}
              />
            ) : null}
          </>
        )}
      </main>

      {/* Admin PIN Lock Modal (triggered via ?edit=true / &edit=true or secret footer triple-tap) */}
      <AnimatePresence>
        {(showPinModal || (pendingEditUnlock && !isLoadingInvite && Boolean(weddingData))) &&
        !isEditorOpen ? (
          <PinPromptModal
            theme={theme}
            mode="admin"
            expectedPin={expectedAdminPin}
            onUnlock={() => {
              setShowPinModal(false);
              setPendingEditUnlock(false);
              setIsEditorOpen(true);
            }}
            onClose={handleDismissAdminPinModal}
          />
        ) : null}
      </AnimatePresence>

      {/* Hidden Admin Editor Panel (only mounted when unlocked via ?edit=true or PIN) */}
      <AnimatePresence>
        {isEditorOpen && !showRsvpDashboard && !isLoadingInvite && weddingData ? (
          <AdminEditorDrawer
            slug={coupleSlug}
            data={weddingData}
            theme={theme}
            musicPlaying={musicPlaying}
            onToggleMusic={handleToggleMusic}
            onSlugChange={setCoupleSlug}
            onChange={handleDataChange}
            onReset={handleResetData}
            onPreviewCover={() => {
              setIsDoorTransitioning(false);
              setIsOpened((prev) => !prev);
            }}
            onOpenRsvpReport={handleOpenRsvpReport}
            onClose={() => setIsEditorOpen(false)}
          />
        ) : null}
      </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}
