import React from 'react';
import { Check } from 'lucide-react';
import { GUIDED_WRITING_ASSETS, getStudentAvatarUrl } from '../assets';
import { Student } from '../types';

interface StudentListModalProps {
  isOpen: boolean;
  students: Student[];
  completedStudentIds: string[];
  currentStudentId: string | null;
  onClose: () => void;
}

export const StudentListModal: React.FC<StudentListModalProps> = ({
  isOpen,
  students,
  completedStudentIds,
  currentStudentId,
  onClose,
}) => {
  if (!isOpen) return null;

  const completedSet = new Set(completedStudentIds);
  const doneCount = students.filter((s) => completedSet.has(s.id)).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Daftar Murid"
    >
      <div className="gw-modal-pop relative flex max-h-[900px] w-[1240px] flex-col rounded-[44px] border-8 border-sky-400 bg-gradient-to-b from-sky-50 to-cyan-50 p-10 shadow-2xl">
        {/* Tombol Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup daftar murid"
          className="absolute -top-9 -right-9 flex h-[136px] w-[136px] cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90 hover:scale-105 focus:outline-none"
        >
          <img
            src={GUIDED_WRITING_ASSETS.icons.close}
            alt="Tutup"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
        </button>

        <div className="mb-6 text-center">
          <h2 className="gw-font-latin text-[44px] font-bold text-sky-950">Daftar Murid</h2>
          <p className="mt-1 text-[24px] font-bold text-sky-700">
            Sudah maju: {doneCount} dari {students.length} murid
          </p>
        </div>

        <div className="grid grid-cols-4 gap-5 overflow-y-auto pr-2">
          {students.map((student) => {
            const isDone = completedSet.has(student.id);
            const isCurrent = student.id === currentStudentId && !isDone;
            const avatarUrl = getStudentAvatarUrl(student.id, student.gender);

            return (
              <div
                key={student.id}
                className={`relative flex flex-col items-center rounded-3xl border-4 p-4 transition-opacity ${
                  isDone
                    ? 'border-slate-300 bg-slate-200/80 opacity-45 grayscale'
                    : isCurrent
                      ? 'border-amber-400 bg-amber-50 shadow-lg ring-4 ring-amber-300'
                      : 'border-sky-200 bg-white shadow-md'
                }`}
              >
                {isDone && (
                  <div
                    className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-white shadow"
                    aria-label="Sudah maju"
                  >
                    <Check className="h-7 w-7 stroke-[3.5]" />
                  </div>
                )}

                <img
                  src={avatarUrl}
                  alt={student.name}
                  draggable={false}
                  className="h-32 w-32 object-contain"
                />
                <span className="mt-2 text-center text-[26px] font-bold text-slate-800">
                  {student.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
