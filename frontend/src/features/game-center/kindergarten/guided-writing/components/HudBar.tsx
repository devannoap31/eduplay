import React from 'react';
import { GUIDED_WRITING_ASSETS } from '../assets';

interface HudBarProps {
  musicEnabled: boolean;
  onHomeClick: () => void;
  onToggleMusic: () => void;
  onOpenSettings: () => void;
  onOpenStudentList: () => void;
}

export const HudBar: React.FC<HudBarProps> = ({
  musicEnabled,
  onHomeClick,
  onToggleMusic,
  onOpenSettings,
  onOpenStudentList,
}) => {
  const { icons, titleFrame } = GUIDED_WRITING_ASSETS;

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-10 pt-7">
      {/* Pojok Kiri Atas: Tombol Home */}
      <div className="pointer-events-auto flex items-center">
        <button
          type="button"
          onClick={onHomeClick}
          aria-label="Kembali ke menu utama"
          className="flex h-[136px] w-[136px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-90 hover:scale-105 focus:outline-none"
        >
          <img
            src={icons.home}
            alt="Home"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>
      </div>

      {/* Tengah Atas: Papan Judul */}
      <div className="relative -mt-2 flex h-[142px] w-[620px] items-center justify-center">
        <img
          src={titleFrame}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-full w-full object-contain drop-shadow-xl"
        />
        <h1
          className="gw-font-latin pointer-events-none absolute inset-0 flex items-center justify-center pb-1 text-[44px] font-bold tracking-wide text-white"
          style={{
            textShadow: '0 4px 0 #1e3a8a, 0 6px 12px rgba(15, 23, 42, 0.45)',
          }}
        >
          Guided Writing
        </h1>
      </div>

      {/* Pojok Kanan Atas: Suara, Pengaturan, Daftar Murid */}
      <div className="pointer-events-auto flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicEnabled ? 'Matikan suara musik' : 'Nyalakan suara musik'}
          className="flex h-[136px] w-[136px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-90 hover:scale-105 focus:outline-none"
        >
          <img
            src={musicEnabled ? icons.soundOn : icons.soundOff}
            alt={musicEnabled ? 'Suara Aktif' : 'Suara Mati'}
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Buka pengaturan"
          className="flex h-[136px] w-[136px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-90 hover:scale-105 focus:outline-none"
        >
          <img
            src={icons.settings}
            alt="Pengaturan"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>

        <button
          type="button"
          onClick={onOpenStudentList}
          aria-label="Lihat daftar murid"
          className="flex h-[136px] w-[136px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-90 hover:scale-105 focus:outline-none"
        >
          <img
            src={icons.studentList}
            alt="Daftar Murid"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>
      </div>
    </header>
  );
};
