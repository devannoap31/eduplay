/**
 * StudentSelectScreen.tsx — Layar Daftar Murid bertema gelembung laut (disamakan dengan guided-writing/StudentPickScreen).
 * Muncul setelah anak/guru memilih babak permainan di WelcomeScreen:
 * - Baris atas: nama kelas aktif, badge Belum & Sudah, tombol Ganti Kelas & Reset.
 * - Bar terpilih: slot "Pilih Murid (Giliran)" + tombol Mulai (frame-play.svg) & opsi Tanpa Nama.
 * - Grid bawah: kartu gelembung kaca transparan; murid yang sudah bermain otomatis berkurang dari daftar.
 */
import React, { useMemo } from 'react'
import { ArrowLeftRight, RotateCcw, Users, X } from 'lucide-react'
import { getAssetUrl } from '@/utils/asset.util'
import type { SortStudent } from '../types'

interface StudentSelectScreenProps {
  students: readonly SortStudent[]
  selectedStudents: readonly SortStudent[]
  pairSelection?: boolean
  isCooperative?: boolean
  completedStudentIds: readonly string[]
  levelTitle: string
  activeClassLabel: string
  hasMultipleClasses: boolean
  onCycleClass: () => void
  onSelectStudent: (student: SortStudent) => void
  onRemoveSelectedStudent: (studentId: string) => void
  onConfirmStart: (students: readonly SortStudent[]) => void
  onPlayAsGuest: () => void
  onResetCompleted: () => void
}

const ICONS = {
  framePlay: getAssetUrl('icons/frame-play.svg'),
  play: getAssetUrl('icons/play.svg'),
  textboxBlue: getAssetUrl('icons/textbox-blue.svg'),
  textboxRed: getAssetUrl('icons/textbox-red.svg'),
} as const

export const StudentSelectScreen: React.FC<StudentSelectScreenProps> = ({
  students,
  selectedStudents,
  pairSelection = false,
  isCooperative = false,
  completedStudentIds,
  levelTitle,
  activeClassLabel,
  hasMultipleClasses,
  onCycleClass,
  onSelectStudent,
  onRemoveSelectedStudent,
  onConfirmStart,
  onPlayAsGuest,
  onResetCompleted,
}) => {
  const completedSet = useMemo(() => new Set(completedStudentIds), [completedStudentIds])

  // Sama seperti guided-writing: murid yang sudah selesai maju langsung berkurang dari daftar
  const remainingStudents = useMemo(
    () => students.filter((s) => !completedSet.has(s.id)),
    [students, completedSet]
  )
  const doneCount = students.length - remainingStudents.length
  const maxSelectable = pairSelection && remainingStudents.length >= 2 ? 2 : 1

  // Kartu yang diklik pindah ke bar atas supaya tidak tampil ganda di grid bawah
  const gridStudents = useMemo(() => {
    const selectedIds = new Set(selectedStudents.map((s) => s.id))
    return remainingStudents.filter((s) => !selectedIds.has(s.id))
  }, [remainingStudents, selectedStudents])

  const readyToStart = selectedStudents.length >= maxSelectable

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-10 mx-auto flex min-h-full w-full max-w-[1060px] flex-col items-center px-4 pt-2 pb-4 sm:px-8 sm:pt-4 md:h-full">
      {/* Baris Header Status Kelas + Tombol Ganti Kelas & Reset (persis gaya guided-writing) */}
      <div className="mb-2.5 flex w-full shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5 rounded-full border-2 border-white/85 bg-gradient-to-r from-white/95 via-sky-50/95 to-white/95 py-1.5 pr-3 pl-4 shadow-[0_8px_20px_rgba(8,47,73,0.2)]">
          <div className="flex items-center gap-2 pr-1">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
              <Users className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </span>
            <span className="text-sm font-black text-indigo-950 sm:text-base lg:text-lg">
              {activeClassLabel} • {levelTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-100/90 py-0.5 pr-3 pl-1 text-xs font-bold text-sky-900 shadow-2xs sm:text-sm">
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-600 px-1.5 text-[11px] font-bold text-white">
                {remainingStudents.length}
              </span>
              <span>Belum</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100/90 py-0.5 pr-3 pl-1 text-xs font-bold text-emerald-900 shadow-2xs sm:text-sm">
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-bold text-white">
                {doneCount}
              </span>
              <span>Sudah</span>
            </span>
          </div>
        </div>

        {/* Tombol Ganti Kelas (textbox-blue.svg) & Reset (textbox-red.svg) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {hasMultipleClasses && (
            <button
              type="button"
              onClick={onCycleClass}
              aria-label="Ganti kelas"
              className="relative flex h-[54px] w-[148px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:h-[68px] sm:w-[176px] lg:h-[76px] lg:w-[196px]"
            >
              <img
                src={ICONS.textboxBlue}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="h-[74px] w-[148px] max-w-none shrink-0 object-contain drop-shadow-lg sm:h-[94px] sm:w-[176px] lg:h-[106px] lg:w-[196px]"
              />
              <span
                className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-3 text-xs leading-none font-bold text-white sm:text-[15px] lg:text-[16px]"
                style={{
                  top: '48.5%',
                  textShadow: '0 2px 0 rgba(15, 23, 42, 0.65), 0 0 8px rgba(15, 23, 42, 0.35)',
                }}
              >
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 stroke-[2.8] lg:h-4 lg:w-4" />
                <span>Ganti Kelas</span>
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetCompleted}
            aria-label="Reset daftar murid"
            className="relative flex h-[54px] w-[136px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:h-[68px] sm:w-[168px] lg:h-[76px] lg:w-[186px]"
          >
            <img
              src={ICONS.textboxRed}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[74px] w-[136px] max-w-none shrink-0 object-contain drop-shadow-lg sm:h-[94px] sm:w-[168px] lg:h-[106px] lg:w-[186px]"
            />
            <span
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-3 text-xs leading-none font-bold text-white sm:text-[15px] lg:text-[16px]"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(127, 29, 29, 0.72), 0 0 8px rgba(15, 23, 42, 0.35)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0 stroke-[2.8] lg:h-4 lg:w-4" />
              <span>Reset</span>
            </span>
          </button>
        </div>
      </div>

      {/* Area Atas Kartu Terpilih + Tombol Mulai (frame-play.svg) */}
      {remainingStudents.length > 0 && (
        <div className="mb-2.5 flex w-full shrink-0 flex-wrap items-center justify-between gap-2.5 rounded-[22px] border-2 border-white/80 bg-white/38 px-3.5 py-2 shadow-lg sm:px-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {Array.from({ length: maxSelectable }).map((_, slotIdx) => {
              const picked = selectedStudents[slotIdx]
              const isRightSlot = maxSelectable === 2 && slotIdx === 1
              const slotLabel =
                maxSelectable === 2
                  ? isCooperative
                    ? isRightSlot
                      ? 'Pilih Teman 2 (Kelompok)'
                      : 'Pilih Teman 1 (Kelompok)'
                    : isRightSlot
                      ? 'Pilih Murid (Kanan)'
                      : 'Pilih Murid (Kiri)'
                  : 'Pilih Murid (Giliran)'

              if (!picked) {
                return (
                  <div
                    key={slotIdx}
                    className={`flex h-[46px] min-w-[164px] items-center justify-center rounded-[16px] border-2 border-dashed px-4 text-xs font-bold lg:h-[50px] lg:min-w-[184px] lg:text-sm ${
                      isRightSlot
                        ? 'border-amber-200/90 bg-amber-50/20 text-amber-100'
                        : 'border-white/75 bg-white/15 text-white/95'
                    }`}
                  >
                    <span>{slotLabel}</span>
                  </div>
                )
              }

              return (
                <button
                  key={picked.id}
                  type="button"
                  onClick={() => onRemoveSelectedStudent(picked.id)}
                  aria-label={`Batalkan pilihan ${picked.name}`}
                  className={`animate-speech-pop group flex h-[46px] cursor-pointer items-center gap-2 rounded-[16px] border-2 bg-white/95 px-3 py-1 shadow-md transition-transform hover:scale-[1.02] active:scale-95 focus:outline-none lg:h-[50px] ${
                    isRightSlot ? 'border-amber-400' : 'border-sky-400'
                  }`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden lg:h-9 lg:w-9">
                    <img
                      src={picked.avatarUrl}
                      alt={picked.name}
                      draggable={false}
                      className="h-[46px] w-[46px] max-w-none shrink-0 object-contain lg:h-[52px] lg:w-[52px]"
                    />
                  </div>
                  <span className="text-sm font-black text-indigo-950 lg:text-base">
                    {picked.name}
                  </span>
                  <span className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-500 group-hover:bg-rose-100 group-hover:text-rose-600">
                    <X className="h-3.5 w-3.5 stroke-[2.8]" />
                  </span>
                </button>
              )
            })}

            <button
              type="button"
              onClick={onPlayAsGuest}
              className="cursor-pointer rounded-full border-2 border-white/80 bg-white/85 px-3 py-1.5 text-xs font-extrabold text-sky-900 shadow-xs transition hover:bg-white active:scale-95 sm:text-sm"
            >
              {maxSelectable === 2
                ? isCooperative
                  ? 'Kelompok Tanpa Nama'
                  : 'Main Berdua Tanpa Nama'
                : 'Tanpa Nama'}
            </button>
          </div>

          <button
            type="button"
            disabled={!readyToStart}
            onClick={() => {
              if (readyToStart) onConfirmStart(selectedStudents.slice(0, maxSelectable))
            }}
            aria-label="Mulai"
            className={`relative flex h-[48px] w-[156px] items-center justify-center transition-all duration-150 focus:outline-none sm:w-[178px] lg:h-[52px] lg:w-[196px] ${
              readyToStart
                ? 'cursor-pointer hover:scale-105 active:scale-95'
                : 'cursor-not-allowed grayscale saturate-0 brightness-125 contrast-60 opacity-60'
            }`}
          >
            <img
              src={ICONS.framePlay}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[88px] w-[156px] max-w-none shrink-0 object-contain drop-shadow-lg sm:h-[98px] sm:w-[178px] lg:h-[110px] lg:w-[196px]"
            />
            <div
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-0.5 pr-2"
              style={{ top: '48.5%' }}
            >
              <img
                src={ICONS.play}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="-mx-2 h-[40px] w-[40px] shrink-0 object-contain drop-shadow sm:h-[44px] sm:w-[44px] lg:-mx-2.5 lg:h-[48px] lg:w-[48px]"
              />
              <span
                className="text-[15px] leading-none font-bold text-white sm:text-[16px] lg:text-[17px]"
                style={{
                  textShadow: readyToStart
                    ? '0 2px 0 rgba(15, 23, 42, 0.55)'
                    : '0 2px 0 rgba(71, 85, 105, 0.45)',
                }}
              >
                Mulai
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Jika seluruh murid sudah mendapat giliran */}
      {students.length > 0 && remainingStudents.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <div className="ocean-panel max-w-[480px] rounded-[32px] p-7 text-center shadow-2xl">
            <p className="mb-5 text-lg font-black text-indigo-950 lg:text-xl">
              Semua murid di {activeClassLabel} sudah maju!
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onResetCompleted}
                className="inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-2xl border-2 border-white bg-amber-400 px-6 text-base font-black text-white shadow-md transition hover:brightness-105 active:scale-95"
              >
                <RotateCcw className="h-5 w-5" />
                <span>Reset Giliran</span>
              </button>
              <button
                type="button"
                onClick={onPlayAsGuest}
                className="inline-flex min-h-[52px] cursor-pointer items-center rounded-2xl border-2 border-white bg-sky-500 px-6 text-base font-black text-white shadow-md transition hover:brightness-105 active:scale-95"
              >
                <span>Main Tanpa Nama</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid Kartu Bubble Transparan Bertema Laut (sama seperti guided-writing) */}
      {gridStudents.length > 0 && (
        <div
          className="min-h-0 w-full flex-1 overflow-y-auto px-2 pt-2 pb-3 sm:px-3"
          style={{ touchAction: 'pan-y' }}
        >
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 lg:gap-3.5">
            {gridStudents.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => onSelectStudent(student)}
                onDoubleClick={() => {
                  if (maxSelectable === 1) onConfirmStart([student])
                }}
                aria-label={`Pilih ${student.name}`}
                className="relative flex min-h-[108px] w-full cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-white/85 bg-gradient-to-b from-white/70 via-sky-100/52 to-cyan-200/56 px-2.5 py-2 transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.03] hover:border-amber-200 active:scale-95 focus:outline-none lg:min-h-[120px]"
                style={{
                  boxShadow:
                    'inset 0 5px 14px rgba(255,255,255,0.82), inset 0 -6px 14px rgba(56,189,248,0.28), 0 8px 18px rgba(8,47,73,0.2)',
                }}
              >
                {/* Kilau gelembung kaca */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 left-3.5 h-3.5 w-8 -rotate-12 rounded-full bg-white/75 blur-[1px]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-2.5 h-2 w-2 rounded-full bg-white/85"
                />

                <div className="relative z-10 flex h-[56px] w-[64px] items-center justify-center overflow-hidden lg:h-[64px] lg:w-[72px]">
                  <img
                    src={student.avatarUrl}
                    alt={student.name}
                    draggable={false}
                    className="h-[80px] w-[80px] max-w-none shrink-0 object-contain drop-shadow-sm lg:h-[90px] lg:w-[90px]"
                  />
                </div>

                <span className="relative z-10 mt-1 max-w-full truncate rounded-full bg-white/92 px-3.5 py-0.5 text-xs font-bold text-indigo-950 shadow-xs sm:text-sm lg:text-[15px]">
                  {student.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
