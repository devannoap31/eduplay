import React, { useState } from 'react';
import { Volume2, Music, RotateCcw } from 'lucide-react';
import { GUIDED_WRITING_ASSETS } from '../assets';
import { GuidedWritingSettings } from '../types';
import { Button } from '@/components/ui/Button';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GuidedWritingSettings;
  onClose: () => void;
  onUpdateSettings: (partial: Partial<GuidedWritingSettings>) => void;
  onResetStudents: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdateSettings,
  onResetStudents,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmingReset(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Game"
    >
      <div className="gw-modal-pop relative w-[760px] rounded-[44px] border-8 border-amber-400 bg-gradient-to-b from-amber-50 to-orange-50 p-10 shadow-2xl">
        {/* Tombol Close */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup pengaturan"
          className="absolute -top-9 -right-9 flex h-[136px] w-[136px] cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90 hover:scale-105 focus:outline-none"
        >
          <img
            src={GUIDED_WRITING_ASSETS.icons.close}
            alt="Tutup"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
        </button>

        <h2 className="gw-font-latin mb-8 text-center text-[44px] font-bold text-amber-950">
          Pengaturan
        </h2>

        <div className="space-y-6">
          {/* Musik */}
          <div className="flex items-center justify-between rounded-3xl border-4 border-amber-200 bg-white px-7 py-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                <Music className="h-9 w-9" />
              </div>
              <span className="text-[30px] font-bold text-slate-800">Musik Latar</span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
              aria-label={settings.musicEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
              className={`min-h-[136px] min-w-[190px] cursor-pointer rounded-3xl border-4 px-6 text-[26px] font-bold transition-transform active:scale-95 ${
                settings.musicEnabled
                  ? 'border-emerald-500 bg-emerald-400 text-emerald-950'
                  : 'border-slate-300 bg-slate-200 text-slate-600'
              }`}
            >
              {settings.musicEnabled ? 'HIDUP' : 'MATI'}
            </button>
          </div>

          {/* Efek Suara */}
          <div className="flex items-center justify-between rounded-3xl border-4 border-amber-200 bg-white px-7 py-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Volume2 className="h-9 w-9" />
              </div>
              <span className="text-[30px] font-bold text-slate-800">Efek Suara</span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
              aria-label={settings.sfxEnabled ? 'Matikan efek suara' : 'Nyalakan efek suara'}
              className={`min-h-[136px] min-w-[190px] cursor-pointer rounded-3xl border-4 px-6 text-[26px] font-bold transition-transform active:scale-95 ${
                settings.sfxEnabled
                  ? 'border-emerald-500 bg-emerald-400 text-emerald-950'
                  : 'border-slate-300 bg-slate-200 text-slate-600'
              }`}
            >
              {settings.sfxEnabled ? 'HIDUP' : 'MATI'}
            </button>
          </div>

          {/* Volume */}
          <div className="rounded-3xl border-4 border-amber-200 bg-white px-7 py-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[28px] font-bold text-slate-800">Volume</span>
              <span className="text-[28px] font-bold text-amber-700">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.volume * 100)}
              onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) / 100 })}
              aria-label="Atur volume"
              className="h-8 w-full cursor-pointer accent-amber-500"
            />
          </div>

          {/* Reset Daftar Murid */}
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="flex min-h-[136px] w-full cursor-pointer items-center justify-center gap-3 rounded-3xl border-4 border-rose-400 bg-rose-100 px-6 py-4 text-[28px] font-bold text-rose-900 transition-transform active:scale-95 hover:bg-rose-200"
            >
              <RotateCcw className="h-8 w-8" />
              <span>Reset Daftar Murid</span>
            </button>
          ) : (
            <div className="rounded-3xl border-4 border-rose-400 bg-rose-50 p-6 text-center">
              <p className="mb-4 text-[24px] font-bold text-rose-950">
                Reset semua giliran murid dan mulai dari awal?
              </p>
              <div className="flex justify-center gap-5">
                <Button
                  variant="secondary"
                  size="kid-xl"
                  onClick={() => setConfirmingReset(false)}
                  className="min-h-[136px] min-w-[200px] rounded-3xl border-4 border-slate-300 text-[26px]"
                >
                  Batal
                </Button>
                <Button
                  variant="danger"
                  size="kid-xl"
                  onClick={() => {
                    setConfirmingReset(false);
                    onResetStudents();
                    onClose();
                  }}
                  className="min-h-[136px] min-w-[200px] rounded-3xl border-4 border-rose-700 text-[26px]"
                >
                  Ya, Reset
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
