/**
 * GameHeader.tsx — Bilah header atas game Sort It!.
 * - Kiri atas: tombol Home (btn-home.svg) & Back (btn-back.svg).
 * - Kanan atas: tombol Suara (btn-sound-on/off.svg), Pengaturan (btn-settings.svg),
 *   dan Daftar Murid (daftar-murid.svg) beserta lencana jumlah murid yang sudah selesai.
 */
import React from 'react'
import { getAssetUrl } from '@/utils/asset.util'
import { gameAudio, useAudioMuted } from '../services/audio'
import type { GameState } from '../types'

interface GameHeaderProps {
  gameState: GameState
  doneStudentCount: number
  totalStudentCount: number
  onHomeClick: () => void
  onBackClick: () => void
  onOpenSettings: () => void
  onOpenStudentList?: () => void
}

const HEADER_ASSETS = {
  home: getAssetUrl('icons/btn-home.svg'),
  back: getAssetUrl('icons/btn-back.svg'),
  soundOn: getAssetUrl('icons/btn-sound-on.svg'),
  soundOff: getAssetUrl('icons/btn-sound-off.svg'),
  settings: getAssetUrl('icons/btn-settings.svg'),
  studentList: getAssetUrl('icons/daftar-murid.svg'),
} as const

export const GameHeader: React.FC<GameHeaderProps> = ({
  gameState,
  doneStudentCount,
  totalStudentCount,
  onHomeClick,
  onBackClick,
  onOpenSettings,
  onOpenStudentList,
}) => {
  const isMuted = useAudioMuted()

  return (
    <header className="relative z-30 flex w-full shrink-0 items-center justify-between px-2.5 pt-2 sm:px-5 sm:pt-3 lg:px-7">
      {/* Pojok Kiri Atas: Tombol Home & Back */}
      <div className="flex items-center -space-x-1 sm:space-x-0.5">
        <button
          type="button"
          onClick={onHomeClick}
          aria-label="Kembali ke menu utama"
          className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px] lg:h-[80px] lg:w-[80px]"
        >
          <img
            src={HEADER_ASSETS.home}
            alt="Home"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>

        <button
          type="button"
          onClick={onBackClick}
          aria-label="Kembali ke halaman sebelumnya"
          className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px] lg:h-[80px] lg:w-[80px]"
        >
          <img
            src={HEADER_ASSETS.back}
            alt="Kembali"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>
      </div>

      {/* Pojok Kanan Atas: Suara, Pengaturan, & Daftar Murid sejajar */}
      <div className="flex items-center -space-x-1 sm:space-x-0.5">
        <button
          type="button"
          onClick={() => gameAudio.toggleMute()}
          aria-label={isMuted ? 'Nyalakan suara' : 'Matikan suara'}
          className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px] lg:h-[80px] lg:w-[80px]"
        >
          <img
            src={isMuted ? HEADER_ASSETS.soundOff : HEADER_ASSETS.soundOn}
            alt={isMuted ? 'Suara Mati' : 'Suara Aktif'}
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Buka pengaturan"
          className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px] lg:h-[80px] lg:w-[80px]"
        >
          <img
            src={HEADER_ASSETS.settings}
            alt="Pengaturan"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
        </button>

        {gameState !== 'welcome' && onOpenStudentList && (
          <button
            type="button"
            onClick={onOpenStudentList}
            aria-label="Lihat daftar murid"
            className="relative flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px] lg:h-[80px] lg:w-[80px]"
          >
            <img
              src={HEADER_ASSETS.studentList}
              alt="Daftar Murid"
              draggable={false}
              className="h-full w-full object-contain drop-shadow-lg"
            />
            <span className="pointer-events-none absolute right-0 bottom-0 rounded-full border-2 border-white bg-[#facc15] px-1.5 py-0.5 text-[10px] leading-tight font-extrabold text-[#0f2942] shadow sm:px-2 sm:text-xs">
              {doneStudentCount}/{totalStudentCount}
            </span>
          </button>
        )}
      </div>
    </header>
  )
}
