import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { getAssetUrl } from '@/utils/asset.util';
import { useGameAudioSettings } from '../../game-center/audio-settings.store';

interface LandingSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LandingSettingsModal: React.FC<LandingSettingsModalProps> = ({ isOpen, onClose }) => {
  const volume = useGameAudioSettings((s) => s.volume);
  const muted = useGameAudioSettings((s) => s.muted);
  const setVolume = useGameAudioSettings((s) => s.setVolume);
  const toggleMuted = useGameAudioSettings((s) => s.toggleMuted);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false,
  );

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  if (!isOpen) return null;

  const isSoundOn = !muted && volume > 0;
  const displayPercent = isSoundOn ? Math.round(volume * 100) : 0;
  const closeIcon = getAssetUrl('icons/btn-close.svg');
  const musicIcon = getAssetUrl('icons/btn-music.svg');

  const handleToggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Abaikan bila perangkat/browser tidak mengizinkan fullscreen otomatis
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-6 backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan TIRTANUSA"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[520px] flex-col items-center rounded-[42px] border-3 border-white/85 bg-gradient-to-b from-white/58 via-sky-100/36 to-cyan-200/46 px-7 pt-8 pb-7 backdrop-blur-md lg:px-9"
        style={{
          boxShadow:
            'inset 0 12px 28px rgba(255,255,255,0.88), inset 0 -10px 24px rgba(56,189,248,0.34), 0 26px 56px rgba(8,47,73,0.55)',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengaturan"
          className="absolute -top-5 -right-5 flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-90 focus:outline-none lg:h-[84px] lg:w-[84px]"
        >
          <img
            src={closeIcon}
            alt="Tutup"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
        </button>

        <h2
          className="font-kid-display mb-6 text-3xl font-extrabold text-white lg:text-4xl"
          style={{ textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.45)' }}
        >
          Pengaturan
        </h2>

        {/* Pengatur Volume Musik */}
        <div className="flex w-full items-center gap-4 rounded-[26px] border-2 border-white/95 bg-white/94 px-5 py-4 shadow-md">
          <img
            src={musicIcon}
            alt="Volume Musik"
            draggable={false}
            className="h-16 w-16 shrink-0 object-contain drop-shadow"
          />
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-base font-extrabold text-indigo-950 lg:text-lg">
                Volume Suara
              </span>
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-sm font-extrabold text-amber-800">
                {displayPercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={displayPercent}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              aria-label="Atur volume suara"
              className="h-7 w-full cursor-pointer accent-amber-500"
            />
          </div>
        </div>

        {/* Toggle Suara & Layar Penuh IFP */}
        <div className="mt-4 grid w-full grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={toggleMuted}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3.5 text-sm font-extrabold shadow-md transition-transform hover:scale-[1.03] active:scale-95 lg:text-base ${
              isSoundOn
                ? 'border-sky-300 bg-sky-50 text-sky-900'
                : 'border-rose-300 bg-rose-50 text-rose-800'
            }`}
          >
            {isSoundOn ? (
              <>
                <Volume2 className="h-5 w-5 shrink-0" />
                <span>Suara Aktif</span>
              </>
            ) : (
              <>
                <VolumeX className="h-5 w-5 shrink-0" />
                <span>Suara Mati</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3.5 text-sm font-extrabold text-amber-950 shadow-md transition-transform hover:scale-[1.03] active:scale-95 lg:text-base"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-5 w-5 shrink-0" />
                <span>Keluar Full</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-5 w-5 shrink-0" />
                <span>Layar Penuh</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

interface LandingExitModalProps {
  isOpen: boolean;
  onCancel: () => void;
}

export const LandingExitModal: React.FC<LandingExitModalProps> = ({ isOpen, onCancel }) => {
  const [exitBlocked, setExitBlocked] = useState(false);

  if (!isOpen) return null;

  const textboxBlue = getAssetUrl('icons/textbox-blue.svg');
  const textboxRed = getAssetUrl('icons/textbox-red.svg');
  const homeIcon = getAssetUrl('icons/btn-home.svg');

  const handleConfirmExit = () => {
    window.close();
    setExitBlocked(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-6 backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi Keluar Website"
    >
      <div
        className="relative flex w-full max-w-[470px] flex-col items-center rounded-[40px] border-3 border-white/85 bg-gradient-to-b from-white/55 via-sky-100/32 to-cyan-200/44 px-7 pt-14 pb-6 text-center backdrop-blur-md lg:max-w-[500px] lg:px-9 lg:pt-16 lg:pb-7"
        style={{
          boxShadow:
            'inset 0 12px 28px rgba(255,255,255,0.88), inset 0 -10px 24px rgba(56,189,248,0.34), 0 26px 56px rgba(8,47,73,0.55)',
        }}
      >
        <div className="pointer-events-none absolute -top-11 left-1/2 flex -translate-x-1/2 items-center justify-center lg:-top-12">
          <img
            src={homeIcon}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-[82px] w-[82px] object-contain drop-shadow-[0_12px_20px_rgba(8,47,73,0.45)] lg:h-[92px] lg:w-[92px]"
          />
        </div>

        <h2
          className="font-kid-display mb-5 text-3xl font-extrabold text-white lg:text-4xl"
          style={{ textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.45)' }}
        >
          {exitBlocked ? 'Sampai Jumpa!' : 'Keluar Website?'}
        </h2>

        {exitBlocked && (
          <p className="mb-5 rounded-2xl border-2 border-white/90 bg-white/94 px-5 py-3 text-sm font-bold text-indigo-950 shadow-sm lg:text-base">
            Browser membatasi penutupan tab otomatis. Silakan tutup tab ini atau klik Kembali untuk
            melanjutkan.
          </p>
        )}

        <div className="flex items-center justify-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              setExitBlocked(false);
              onCancel();
            }}
            className="relative flex h-[82px] w-[172px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-[186px]"
          >
            <img
              src={textboxBlue}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[96px] w-[172px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[104px] sm:w-[186px]"
            />
            <span
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center text-lg font-extrabold text-white"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(15, 23, 42, 0.65)',
              }}
            >
              {exitBlocked ? 'Kembali' : 'Batal'}
            </span>
          </button>

          {!exitBlocked && (
            <button
              type="button"
              onClick={handleConfirmExit}
              className="relative flex h-[82px] w-[172px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-[186px]"
            >
              <img
                src={textboxRed}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="h-[96px] w-[172px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[104px] sm:w-[186px]"
              />
              <span
                className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center text-lg font-extrabold text-white"
                style={{
                  top: '48.5%',
                  textShadow: '0 2px 0 rgba(127, 29, 29, 0.72)',
                }}
              >
                Ya, Keluar
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
