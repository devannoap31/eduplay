import React from 'react';
import { GUIDED_WRITING_ASSETS } from '../assets';

interface HudBarProps {
  musicEnabled: boolean;
  onHomeClick: () => void;
  onBackClick: () => void;
  onToggleMusic: () => void;
  onOpenSettings: () => void;
  onOpenStudentList: () => void;
}

export const HudBar: React.FC<HudBarProps> = ({
  musicEnabled,
  onHomeClick,
  onBackClick,
  onToggleMusic,
  onOpenSettings,
  onOpenStudentList,
}) => {
  const { icons, titleFrame } = GUIDED_WRITING_ASSETS;

  return (
    <header className="relative z-30 grid w-full shrink-0 grid-cols-[1fr_auto_1fr] items-center px-4 pt-3 sm:px-6 lg:px-7 lg:pt-4">
      {/* Pojok Kiri Atas: Tombol Home & Back rapat & setara */}
      <div className="flex items-center justify-self-start -space-x-1 lg:space-x-0.5">
        <button
          type="button"
          onClick={onHomeClick}
          aria-label="Kembali ke menu utama"
          className="flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[90px] lg:w-[90px]"
        >
          <img
            src={icons.home}
            alt="Home"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>

        <button
          type="button"
          onClick={onBackClick}
          aria-label="Kembali ke halaman sebelumnya"
          className="flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[90px] lg:w-[90px]"
        >
          <img
            src={icons.back}
            alt="Kembali"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>
      </div>

      {/* Tengah Atas: Papan Judul tepat di tengah layar (sejajar vertikal dengan konten tengah) */}
      <div className="relative flex h-[76px] w-[340px] items-center justify-center justify-self-center sm:w-[400px] lg:h-[92px] lg:w-[460px] xl:h-[104px] xl:w-[510px]">
        <img
          src={titleFrame}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-[195px] w-[340px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[228px] sm:w-[400px] lg:h-[256px] lg:w-[460px] xl:h-[284px] xl:w-[510px]"
        />
        <h1
          className="gw-font-latin pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-[22px] leading-none font-bold tracking-wide text-white sm:text-[26px] lg:text-[30px] xl:text-[34px]"
          style={{
            textShadow: '0 3px 0 #1e3a8a, 0 5px 12px rgba(15, 23, 42, 0.45)',
          }}
        >
          Belajar Bahasa Arab
        </h1>
      </div>

      {/* Pojok Kanan Atas: Suara, Pengaturan, Daftar Murid rapat & setara */}
      <div className="flex items-center justify-self-end -space-x-1 lg:space-x-0.5">
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicEnabled ? 'Matikan suara musik' : 'Nyalakan suara musik'}
          className="flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[90px] lg:w-[90px]"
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
          className="flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[90px] lg:w-[90px]"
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
          className="flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[90px] lg:w-[90px]"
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
