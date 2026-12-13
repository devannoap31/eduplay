import React from 'react';
import { GUIDED_WRITING_ASSETS } from '../assets';

interface HudBarProps {
  title: string;
  musicEnabled: boolean;
  studentProgressBadge?: string;
  onHomeClick: () => void;
  onBackClick: () => void;
  onToggleMusic: () => void;
  onOpenSettings: () => void;
  onOpenStudentList: () => void;
}

export const HudBar: React.FC<HudBarProps> = ({
  title,
  musicEnabled,
  studentProgressBadge,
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

      {/* Tengah Atas: Papan Judul proporsional di tengah layar */}
      <div className="relative flex h-[66px] w-[280px] items-center justify-center justify-self-center sm:w-[325px] lg:h-[78px] lg:w-[370px] xl:h-[88px] xl:w-[410px]">
        <img
          src={titleFrame}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-[160px] w-[280px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[186px] sm:w-[325px] lg:h-[210px] lg:w-[370px] xl:h-[234px] xl:w-[410px]"
        />
        <h1
          className="gw-font-latin pointer-events-none absolute inset-0 flex items-center justify-center px-5 text-center text-[19px] leading-none font-bold tracking-wide text-white sm:text-[22px] lg:text-[25px] xl:text-[28px]"
          style={{
            textShadow: '0 3px 0 #1e3a8a, 0 5px 12px rgba(15, 23, 42, 0.45)',
          }}
        >
          {title}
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
          className="relative flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[90px] lg:w-[90px]"
        >
          <img
            src={icons.studentList}
            alt="Daftar Murid"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
          {studentProgressBadge && (
            <span className="gw-font-latin pointer-events-none absolute right-0 bottom-0 rounded-full border-2 border-white bg-[#facc15] px-2 py-0.5 text-xs leading-tight font-extrabold text-[#0f2942] shadow">
              {studentProgressBadge}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
