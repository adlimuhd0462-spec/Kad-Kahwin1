import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { Lock, X } from 'lucide-react';
import { ThemePalette } from '../data/themes';

interface PinPromptModalProps {
  theme: ThemePalette;
  onUnlock: () => void;
  onClose: () => void;
}

const EDITOR_PIN = '1234';

export function PinPromptModal({ theme, onUnlock, onClose }: PinPromptModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === EDITOR_PIN) {
      setError('');
      onUnlock();
    } else {
      setError('Incorrect PIN. Please try again.');
      setPin('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[340px] rounded-2xl border p-6 shadow-xl"
        style={{
          backgroundColor: theme.elevatedBg,
          borderColor: theme.hairline,
          color: theme.inkPrimary,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
            >
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2 id="pin-modal-title" className="text-sm font-semibold">
                Editor Access
              </h2>
              <p className="text-xs" style={{ color: theme.inkMuted }}>
                Enter passcode to customize
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close passcode dialog"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg transition-colors hover:bg-black/5"
            style={{ color: theme.inkMuted }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="editor-pin-input" className="sr-only">
              Passcode
            </label>
            <input
              id="editor-pin-input"
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={8}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter 4-digit PIN"
              className="min-h-[44px] w-full rounded-lg border px-3.5 py-2 text-center text-base tracking-[0.35em] focus:outline-none focus-visible:outline-2"
              style={{
                borderColor: theme.hairline,
                backgroundColor: theme.canvasBg,
                color: theme.inkPrimary,
                outlineColor: theme.accent,
              }}
            />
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
                borderColor: theme.hairline,
                color: theme.inkPrimary,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-lg px-3 text-xs font-medium"
              style={{
                backgroundColor: theme.accent,
                color: theme.accentInk,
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
