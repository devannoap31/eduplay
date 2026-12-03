import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, RefreshCw, RotateCcw } from 'lucide-react';
import { getStudentAvatarUrl } from '../assets';
import { Student } from '../types';
import { Button } from '@/components/ui/Button';

interface StudentPickScreenProps {
  students: Student[];
  completedStudentIds: string[];
  currentStudentId: string | null;
  isInfoOnly?: boolean;
  loading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  onSelectStudent: (student: Student) => void;
  onResetStudents: () => void;
}

export const StudentPickScreen: React.FC<StudentPickScreenProps> = ({
  students,
  completedStudentIds,
  currentStudentId,
  isInfoOnly = false,
  loading,
  error,
  onRetryLoad,
  onSelectStudent,
  onResetStudents,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const completedSet = new Set(completedStudentIds);
  const doneCount = students.filter((s) => completedSet.has(s.id)).length;

  return (
    <div className="gw-screen-enter relative mx-auto flex w-full max-w-[1060px] flex-1 flex-col items-center px-6 pt-8 pb-12 sm:px-8 lg:pt-12">
      {/* Baris Header dengan jarak lega dari HUD & tombol cukup bertuliskan "Reset" */}
      <div className="mb-6 flex w-full flex-wrap items-center justify-between gap-4">
        <div className="rounded-full border-3 border-white/85 bg-white/90 px-6 py-2 shadow-md lg:px-7">
          <h2 className="gw-font-latin text-lg font-bold text-indigo-950 lg:text-xl">
            {isInfoOnly
              ? `Daftar Murid (${doneCount}/${students.length} Sudah Maju)`
              : 'Pilih Murid yang Maju Duluan'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setConfirmingReset(true)}
          aria-label="Reset daftar murid"
          className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border-3 border-rose-300 bg-rose-500 px-6 py-2 text-base font-bold text-white shadow-lg transition-transform duration-150 hover:scale-105 hover:bg-rose-400 active:scale-95 focus:outline-none lg:min-h-[52px] lg:text-lg"
        >
          <RotateCcw className="h-5 w-5 stroke-[2.6]" />
          <span>Reset</span>
        </button>
      </div>

      {loading && (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 py-16">
          <div className="h-16 w-16 animate-spin rounded-full border-8 border-white border-t-amber-400" />
          <p className="rounded-2xl bg-white/85 px-8 py-3 text-xl font-bold text-indigo-950 shadow">
            Memuat daftar murid...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-1 flex-col items-center justify-center py-12">
          <div className="max-w-[540px] rounded-[36px] border-6 border-rose-300 bg-white/95 p-8 text-center shadow-2xl">
            <p className="mb-6 text-xl font-bold text-rose-800">{error}</p>
            <Button
              variant="kid"
              size="kid-xl"
              onClick={onRetryLoad}
              className="min-h-[68px] gap-3 rounded-3xl px-8 text-xl"
            >
              <RefreshCw className="h-6 w-6" />
              <span>Coba Lagi</span>
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && students.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center py-12">
          <div className="max-w-[540px] rounded-[36px] border-6 border-amber-300 bg-white/95 p-8 text-center shadow-2xl">
            <p className="mb-6 text-xl font-bold text-slate-700">
              Belum ada data murid di kelas ini.
            </p>
            <Button
              variant="kid"
              size="kid-xl"
              onClick={onRetryLoad}
              className="min-h-[68px] gap-3 rounded-3xl px-8 text-xl"
            >
              <RefreshCw className="h-6 w-6" />
              <span>Muat Ulang</span>
            </Button>
          </div>
        </div>
      )}

      {/* Grid kartu murid lebih press & pas tanpa ruang kosong berlebih */}
      {!loading && !error && students.length > 0 && (
        <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {students.map((student) => {
            const isDone = completedSet.has(student.id);
            const isCurrent = student.id === currentStudentId && !isDone;
            const avatarUrl = getStudentAvatarUrl(student.id, student.gender);

            const cardBody = (
              <>
                {isDone && (
                  <div
                    className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow"
                    aria-label="Sudah maju"
                  >
                    <Check className="h-5 w-5 stroke-[3.5]" />
                  </div>
                )}
                <div className="flex h-[112px] w-[140px] items-center justify-center overflow-hidden lg:h-[128px] lg:w-[155px]">
                  <img
                    src={avatarUrl}
                    alt={student.name}
                    draggable={false}
                    className="h-[160px] w-[160px] max-w-none shrink-0 object-contain lg:h-[182px] lg:w-[182px]"
                  />
                </div>
                <span className="gw-font-latin mt-1.5 text-lg font-bold text-indigo-950 lg:text-xl">
                  {student.name}
                </span>
              </>
            );

            if (isInfoOnly) {
              return (
                <div
                  key={student.id}
                  className={`relative flex min-h-[168px] flex-col items-center justify-center rounded-[26px] border-4 p-3.5 shadow-lg transition-opacity lg:min-h-[188px] ${
                    isDone
                      ? 'border-slate-300 bg-slate-200/85 opacity-45 grayscale'
                      : isCurrent
                        ? 'border-amber-400 bg-amber-50 ring-4 ring-amber-300'
                        : 'border-amber-300 bg-white/95'
                  }`}
                >
                  {cardBody}
                </div>
              );
            }

            return (
              <button
                key={student.id}
                type="button"
                disabled={isDone}
                onClick={() => onSelectStudent(student)}
                aria-label={`Pilih ${student.name}`}
                className={`relative flex min-h-[168px] cursor-pointer flex-col items-center justify-center rounded-[26px] border-4 p-3.5 shadow-lg transition-transform duration-150 focus:outline-none lg:min-h-[188px] ${
                  isDone
                    ? 'cursor-not-allowed border-slate-300 bg-slate-200/85 opacity-45 grayscale'
                    : 'border-amber-300 bg-white/95 hover:scale-[1.03] active:scale-95'
                }`}
              >
                {cardBody}
              </button>
            );
          })}
        </div>
      )}

      {/* Dialog Konfirmasi Reset via Portal agar overlay menutupi 100% full layar */}
      {confirmingReset &&
        createPortal(
          <div
            className="gw-font-latin fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-6 backdrop-blur-xs select-none"
            role="dialog"
            aria-modal="true"
            aria-label="Konfirmasi Reset Daftar Murid"
          >
            <div className="gw-modal-pop w-full max-w-[520px] rounded-[36px] border-6 border-rose-400 bg-white p-8 text-center shadow-2xl">
              <h3 className="gw-font-latin mb-3 text-3xl font-bold text-rose-950">
                Reset Daftar Murid?
              </h3>
              <p className="mb-7 text-lg font-semibold text-slate-600 lg:text-xl">
                Semua murid akan diaktifkan kembali untuk giliran dari awal.
              </p>
              <div className="flex justify-center gap-5">
                <Button
                  variant="secondary"
                  size="kid-xl"
                  onClick={() => setConfirmingReset(false)}
                  className="min-h-[64px] min-w-[155px] rounded-2xl border-4 border-slate-300 text-xl"
                >
                  Batal
                </Button>
                <Button
                  variant="danger"
                  size="kid-xl"
                  onClick={() => {
                    setConfirmingReset(false);
                    onResetStudents();
                  }}
                  className="min-h-[64px] min-w-[155px] rounded-2xl border-4 border-rose-700 text-xl"
                >
                  Ya, Reset
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
