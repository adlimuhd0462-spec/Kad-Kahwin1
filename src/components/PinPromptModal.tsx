import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';
import { THEME_PRESETS, ThemePalette } from '../data/themes';

interface PinPromptModalProps {
  theme?: ThemePalette | null;
  mode?: 'admin' | 'rsvp';
  expectedPin?: string;
  coupleLabel?: string;
  fullScreenBackdrop?: boolean;
  cancelLabel?: string;
  onUnlock: () => void;
  onClose: () => void;
}

const DEFAULT_ADMIN_PIN = '1234';

export function PinPromptModal({
  theme,
  mode = 'admin',
  expectedPin,
  coupleLabel,
  fullScreenBackdrop = false,
  cancelLabel = 'Cancel',
  onUnlock,
  onClose,
}: PinPromptModalProps) {
  const safeTheme = theme ?? THEME_PRESETS.champagne;
  const targetPin = (expectedPin ?? '').trim() || DEFAULT_ADMIN_PIN;

  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const isRsvpMode = mode === 'rsvp';
  const title = isRsvpMode ? 'Couple RSVP Lock' : 'Editor Password Lock';
  const subtitle = isRsvpMode
    ? coupleLabel
      ? `Enter 4-digit PIN for ${coupleLabel}'s RSVPs`
      : 'Enter couple PIN to view live RSVPs'
    : 'Enter Editor PIN or password to unlock';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === targetPin) {
      setError('');
      onUnlock();
    } else {
      setError(
        isRsvpMode
          ? 'Incorrect PIN. Please try again.'
          : 'Incorrect password or PIN. Please try again.',
      );
      setPin('');
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        fullScreenBackdrop ? 'bg-[#FAF8F5]' : 'bg-black/55 backdrop-blur-xs'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[350px] rounded-2xl border p-6 shadow-xl"
        style={{
          backgroundColor: fullScreenBackdrop ? '#FFFFFF' : safeTheme.elevatedBg,
          borderColor: fullScreenBackdrop ? '#E7E5E4' : safeTheme.hairline,
          color: fullScreenBackdrop ? '#1C1917' : safeTheme.inkPrimary,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: safeTheme.accentSoft, color: safeTheme.accent }}
            >
              {isRsvpMode ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
            </div>
            <div>
              <h2 id="pin-modal-title" className="text-sm font-semibold">
                {title}
              </h2>
              <p
                className="text-xs"
                style={{ color: fullScreenBackdrop ? '#78716C' : safeTheme.inkMuted }}
              >
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close passcode dialog"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg transition-colors hover:bg-black/5"
            style={{ color: fullScreenBackdrop ? '#78716C' : safeTheme.inkMuted }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="relative">
            <label htmlFor="pin-modal-input" className="sr-only">
              Passcode
            </label>
            <input
              id="pin-modal-input"
              type={showPin ? 'text' : 'password'}
              inputMode={isRsvpMode ? 'numeric' : 'text'}
              autoComplete="current-password"
              autoFocus
              maxLength={isRsvpMode ? 8 : 24}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder={isRsvpMode ? 'Enter 4-digit PIN' : 'Enter password or PIN'}
              className="min-h-[44px] w-full rounded-lg border px-10 py-2 text-center text-base tracking-[0.2em] focus:outline-none focus-visible:outline-2"
              style={{
                borderColor: fullScreenBackdrop ? '#D6D3D1' : safeTheme.hairline,
                backgroundColor: fullScreenBackdrop ? '#FAF8F5' : safeTheme.canvasBg,
                color: fullScreenBackdrop ? '#1C1917' : safeTheme.inkPrimary,
                outlineColor: safeTheme.accent,
              }}
            />
            <button
              type="button"
              onClick={() => setShowPin((prev) => !prev)}
              aria-label={showPin ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-1 flex min-w-[38px] items-center justify-center rounded-md opacity-70 hover:opacity-100"
              style={{ color: fullScreenBackdrop ? '#78716C' : safeTheme.inkMuted }}
            >
              {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error ? (
            <p className="text-center text-xs font-medium text-rose-700" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] flex-1 rounded-lg border px-3 text-xs font-medium"
              style={{
                borderColor: fullScreenBackdrop ? '#D6D3D1' : safeTheme.hairline,
                color: fullScreenBackdrop ? '#1C1917' : safeTheme.inkPrimary,
              }}
            >
              {cancelLabel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-lg px-3 text-xs font-medium"
              style={{
                backgroundColor: safeTheme.accent,
                color: safeTheme.accentInk,
              }}
            >
              Unlock
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
