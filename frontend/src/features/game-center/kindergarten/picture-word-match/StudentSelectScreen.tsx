import React from 'react';
import { Check, HelpCircle, RotateCcw, Users } from 'lucide-react';
import { getAssetUrl } from '@/utils/asset.util';
import { ICON_ASSETS, resolveStudentAvatarAssetKey } from './animals.data';
import { StudentPlayer, StudentRoundRecord } from './types';

interface StudentSelectScreenProps {
  students: readonly StudentPlayer[];
  selectedStudent: StudentPlayer | null;
  roundHistory: readonly StudentRoundRecord[];
  framePlayUrl: string;
  onSelectStudent: (student: StudentPlayer) => void;
  onClearSelectedStudent: () => void;
  onConfirmStart: () => void;
  onResetQueue: () => void;
  onOpenInstructions: () => void;
}

export const StudentSelectScreen: React.FC<StudentSelectScreenProps> = ({
  students,
  selectedStudent,
  roundHistory,
  framePlayUrl,
  onSelectStudent,
  onClearSelectedStudent,
  onConfirmStart,
  onResetQueue,
  onOpenInstructions,
}) => {
  const completedByStudent = new Map<string, StudentRoundRecord>();
  roundHistory.forEach((entry) => {
    completedByStudent.set(entry.studentId, entry);
  });
  const completedCount = completedByStudent.size;
  const remainingCount = Math.max(0, students.length - completedCount);

  const playGlyphUrl = getAssetUrl(ICON_ASSETS.playGlyph);
  const textboxBlueUrl = getAssetUrl(ICON_ASSETS.textboxBlue);
  const textboxRedUrl = getAssetUrl(ICON_ASSETS.textboxRed);

  const selectedAvatarUrl = selectedStudent
    ? getAssetUrl(resolveStudentAvatarAssetKey(selectedStudent.name, selectedStudent.id))
    : '';

  return (
    <div
      data-testid="pwm-student-select-screen"
      className="pwm-pop w-full h-full flex flex-col justify-between"
      style={{
        gap: 'clamp(8px, 0.9 * var(--pwm-u), 30px)',
      }}
    >
      {/* Baris Status Kelas & Antrean + Tombol Aksi */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div
          className="flex flex-wrap items-center rounded-full border-2 border-white/90 bg-gradient-to-r from-white/95 via-sky-50/95 to-white/95 shadow-[0_8px_20px_rgba(8,47,73,0.2)]"
          style={{
            gap: 'clamp(8px, 0.75 * var(--pwm-u), 24px)',
            padding: 'clamp(4px, 0.4 * var(--pwm-u), 14px) clamp(12px, 1.1 * var(--pwm-u), 38px)',
          }}
        >
          <div className="flex items-center gap-2 pr-1">
            <span
              className="flex items-center justify-center rounded-full bg-sky-100 text-sky-700"
              style={{
                width: 'clamp(24px, 2.2 * var(--pwm-u), 76px)',
                height: 'clamp(24px, 2.2 * var(--pwm-u), 76px)',
              }}
            >
              <Users className="w-[58%] h-[58%] stroke-[2.5]" />
            </span>
            <span
              className="font-kid-display font-black text-sky-950"
              style={{ fontSize: 'clamp(12px, 1.1 * var(--pwm-u), 38px)' }}
            >
              Kelas TK
            </span>
          </div>

          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-100/90 font-bold text-sky-900"
            style={{
              padding: 'clamp(2px, 0.2 * var(--pwm-u), 8px) clamp(8px, 0.75 * var(--pwm-u), 26px)',
              fontSize: 'clamp(11px, 0.92 * var(--pwm-u), 32px)',
            }}
          >
            <span className="flex min-w-[1.5em] h-[1.5em] items-center justify-center rounded-full bg-sky-600 px-1 text-[0.88em] font-black text-white">
              {remainingCount}
            </span>
            <span>Belum</span>
          </span>

          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100/90 font-bold text-emerald-900"
            style={{
              padding: 'clamp(2px, 0.2 * var(--pwm-u), 8px) clamp(8px, 0.75 * var(--pwm-u), 26px)',
              fontSize: 'clamp(11px, 0.92 * var(--pwm-u), 32px)',
            }}
          >
            <span className="flex min-w-[1.5em] h-[1.5em] items-center justify-center rounded-full bg-emerald-600 px-1 text-[0.88em] font-black text-white">
              {completedCount}
            </span>
            <span>Sudah</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenInstructions}
            aria-label="Buka petunjuk permainan"
            className="relative flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
            style={{
              width: 'clamp(120px, 12.2 * var(--pwm-u), 430px)',
              height: 'clamp(42px, 4.2 * var(--pwm-u), 148px)',
            }}
          >
            {textboxBlueUrl ? (
              <img
                src={textboxBlueUrl}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="w-full h-full object-contain drop-shadow-md"
              />
            ) : (
              <span className="w-full h-full rounded-full bg-sky-600 border-2 border-white" />
            )}
            <span
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 font-kid-display font-bold text-white"
              style={{
                top: '48.5%',
                fontSize: 'clamp(11px, 1 * var(--pwm-u), 36px)',
                textShadow: '0 2px 0 rgba(15, 23, 42, 0.65)',
              }}
            >
              <HelpCircle className="w-[1.15em] h-[1.15em] shrink-0 stroke-[2.8]" />
              <span>Petunjuk</span>
            </span>
          </button>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={onResetQueue}
              aria-label="Reset antrean siswa"
              className="relative flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
              style={{
                width: 'clamp(112px, 11.4 * var(--pwm-u), 400px)',
                height: 'clamp(42px, 4.2 * var(--pwm-u), 148px)',
              }}
            >
              {textboxRedUrl ? (
                <img
                  src={textboxRedUrl}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="w-full h-full object-contain drop-shadow-md"
                />
              ) : (
                <span className="w-full h-full rounded-full bg-rose-600 border-2 border-white" />
              )}
              <span
                className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 font-kid-display font-bold text-white"
                style={{
                  top: '48.5%',
                  fontSize: 'clamp(11px, 1 * var(--pwm-u), 36px)',
                  textShadow: '0 2px 0 rgba(127, 29, 29, 0.72)',
                }}
              >
                <RotateCcw className="w-[1.15em] h-[1.15em] shrink-0 stroke-[2.8]" />
                <span>Reset</span>
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Bilah Pemain Terpilih + Tombol Mulai */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 border-2 border-white/85 bg-white/28 backdrop-blur-md shadow-lg shrink-0"
        style={{
          borderRadius: 'clamp(18px, 1.6 * var(--pwm-u), 56px)',
          padding: 'clamp(6px, 0.65 * var(--pwm-u), 24px) clamp(12px, 1.3 * var(--pwm-u), 48px)',
        }}
      >
        <div data-testid="pwm-selected-student-banner" className="flex items-center gap-2.5">
          {selectedStudent ? (
            <button
              type="button"
              onClick={onClearSelectedStudent}
              title="Batalkan pilihan siswa"
              className="flex items-center gap-2.5 rounded-2xl border-2 border-sky-300 bg-white/95 px-3 py-1 shadow-md transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
              style={{
                minHeight: 'clamp(40px, 3.8 * var(--pwm-u), 132px)',
              }}
            >
              {selectedAvatarUrl && (
                <img
                  src={selectedAvatarUrl}
                  alt={selectedStudent.name}
                  draggable={false}
                  className="object-contain shrink-0"
                  style={{
                    width: 'clamp(30px, 3 * var(--pwm-u), 108px)',
                    height: 'clamp(30px, 3 * var(--pwm-u), 108px)',
                  }}
                />
              )}
              <span
                className="font-kid-display font-black text-sky-950"
                style={{ fontSize: 'clamp(13px, 1.18 * var(--pwm-u), 42px)' }}
              >
                {selectedStudent.name}
              </span>
            </button>
          ) : (
            <div
              className="flex items-center justify-center rounded-2xl border-2 border-dashed border-white/85 bg-white/18 font-bold text-white"
              style={{
                minHeight: 'clamp(40px, 3.8 * var(--pwm-u), 132px)',
                paddingInline: 'clamp(14px, 1.3 * var(--pwm-u), 46px)',
                fontSize: 'clamp(12px, 1.05 * var(--pwm-u), 38px)',
              }}
            >
              Pilih Siswa
            </div>
          )}
        </div>

        <button
          type="button"
          data-testid="pwm-btn-mulai-bermain"
          disabled={!selectedStudent}
          onClick={onConfirmStart}
          aria-label="Mulai"
          className="pwm-frame-btn aspect-[2064/1152] -my-3 px-4 focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
        >
          {framePlayUrl ? (
            <img
              src={framePlayUrl}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
          ) : (
            <span className="absolute inset-1 rounded-full bg-emerald-500 border-4 border-white" />
          )}
          <span
            className="relative z-10 flex items-center justify-center gap-1.5 font-kid-display font-black tracking-wide text-white text-center leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]"
            style={{ fontSize: 'clamp(14px, 1.35 * var(--pwm-u), 48px)' }}
          >
            {playGlyphUrl && (
              <img
                src={playGlyphUrl}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="w-[1.5em] h-[1.5em] -ml-1 object-contain pointer-events-none"
              />
            )}
            <span>Mulai</span>
          </span>
        </button>
      </div>

      {/* Grid Kartu Siswa Glossy Gelembung Air + Avatar Karakter Anak */}
      <div className="flex-1 min-h-0 overflow-y-auto px-1">
        <div
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5"
          style={{ gap: 'clamp(5px, 0.52 * var(--pwm-u), 18px)' }}
        >
          {students.map((student, index) => {
            const isSelected = selectedStudent?.id === student.id;
            const completedRecord = completedByStudent.get(student.id);
            const avatarUrl = getAssetUrl(resolveStudentAvatarAssetKey(student.name, student.id));

            return (
              <button
                key={student.id}
                type="button"
                data-testid={`pwm-student-card-${student.id}`}
                onClick={() => onSelectStudent(student)}
                aria-pressed={isSelected}
                aria-label={`Pilih ${student.name}`}
                className={`relative flex flex-col items-center justify-between text-center transition-all duration-150 active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'border-3 border-amber-400 bg-gradient-to-b from-amber-100/85 via-white/70 to-amber-200/75 ring-2 ring-amber-300 scale-[1.03]'
                    : completedRecord
                      ? 'border-2 border-emerald-300 bg-gradient-to-b from-emerald-100/70 via-white/60 to-teal-200/55 hover:-translate-y-0.5 hover:scale-[1.02]'
                      : 'border-2 border-white/90 bg-gradient-to-b from-white/70 via-sky-100/50 to-cyan-200/55 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-amber-200'
                }`}
                style={{
                  borderRadius: 'clamp(15px, 1.5 * var(--pwm-u), 52px)',
                  padding: 'clamp(4px, 0.36 * var(--pwm-u), 14px) clamp(6px, 0.6 * var(--pwm-u), 22px)',
                  minHeight: 'clamp(66px, 6.8 * var(--pwm-u), 240px)',
                  boxShadow: isSelected
                    ? 'inset 0 5px 14px rgba(255,255,255,0.88), inset 0 -6px 14px rgba(245,158,11,0.34), 0 0 16px rgba(251,191,36,0.58), 0 8px 18px rgba(8,47,73,0.22)'
                    : 'inset 0 5px 14px rgba(255,255,255,0.85), inset 0 -6px 14px rgba(56,189,248,0.28), 0 8px 18px rgba(8,47,73,0.18)',
                }}
              >
                {/* Specular highlights mimicking translucent ocean bubbles */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 left-3.5 h-3 w-7 -rotate-12 rounded-full bg-white/75 blur-[1px]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-2.5 h-1.5 w-1.5 rounded-full bg-white/85"
                />

                {/* Number & Status Pill Row */}
                <div className="relative z-10 flex items-center justify-between w-full">
                  <span
                    className="rounded-full bg-white/85 text-sky-900 font-black px-2 py-0.5 shadow-2xs"
                    style={{ fontSize: 'clamp(9px, 0.72 * var(--pwm-u), 24px)' }}
                  >
                    #{index + 1}
                  </span>

                  {isSelected ? (
                    <span
                      className="inline-flex items-center gap-0.5 rounded-full bg-amber-300 text-sky-950 font-black px-2 py-0.5 shadow"
                      style={{ fontSize: 'clamp(9px, 0.72 * var(--pwm-u), 24px)' }}
                    >
                      <Check className="w-[1em] h-[1em] stroke-[3]" />
                      <span>OK</span>
                    </span>
                  ) : completedRecord ? (
                    <span
                      className="rounded-full bg-emerald-500 text-white font-black px-2 py-0.5 shadow-2xs"
                      style={{ fontSize: 'clamp(9px, 0.7 * var(--pwm-u), 22px)' }}
                    >
                      {completedRecord.score} Poin
                    </span>
                  ) : null}
                </div>

                {/* Child Character Avatar SVG */}
                <div
                  className="relative z-10 flex items-center justify-center overflow-hidden"
                  style={{
                    width: 'clamp(36px, 3.6 * var(--pwm-u), 130px)',
                    height: 'clamp(32px, 3.2 * var(--pwm-u), 116px)',
                  }}
                >
                  {avatarUrl && (
                    <img
                      src={avatarUrl}
                      alt={student.name}
                      draggable={false}
                      className="w-[132%] h-[132%] max-w-none shrink-0 object-contain drop-shadow-sm"
                    />
                  )}
                </div>

                {/* Rounded White Name Pill */}
                <span
                  className="relative z-10 max-w-full truncate rounded-full bg-white/95 font-kid-display font-bold text-indigo-950 shadow-xs"
                  style={{
                    padding: 'clamp(1px, 0.18 * var(--pwm-u), 6px) clamp(9px, 0.85 * var(--pwm-u), 28px)',
                    fontSize: 'clamp(10px, 0.9 * var(--pwm-u), 32px)',
                  }}
                >
                  {student.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
