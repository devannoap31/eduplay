import React from 'react';
import { Check, RefreshCw } from 'lucide-react';
import { getStudentAvatarUrl } from '../assets';
import { Student } from '../types';
import { Button } from '@/components/ui/Button';

interface StudentPickScreenProps {
  students: Student[];
  completedStudentIds: string[];
  loading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  onSelectStudent: (student: Student) => void;
}

export const StudentPickScreen: React.FC<StudentPickScreenProps> = ({
  students,
  completedStudentIds,
  loading,
  error,
  onRetryLoad,
  onSelectStudent,
}) => {
  const completedSet = new Set(completedStudentIds);

  return (
    <div className="gw-screen-enter flex h-full w-full flex-col items-center justify-start px-14 pt-[172px] pb-10">
      <div className="mb-6 rounded-full border-4 border-white/80 bg-white/85 px-10 py-3 shadow-lg">
        <h2 className="gw-font-latin text-[38px] font-bold text-indigo-950">
          Pilih Murid yang Maju Duluan
        </h2>
      </div>

      {loading && (
        <div className="flex flex-1 flex-col items-center justify-center gap-5">
          <div className="h-20 w-20 animate-spin rounded-full border-8 border-white border-t-amber-400" />
          <p className="rounded-2xl bg-white/85 px-8 py-3 text-[28px] font-bold text-indigo-950 shadow">
            Memuat daftar murid...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="max-w-[680px] rounded-[40px] border-8 border-rose-300 bg-white/95 p-10 text-center shadow-2xl">
            <p className="mb-6 text-[30px] font-bold text-rose-800">{error}</p>
            <Button
              variant="kid"
              size="kid-xl"
              onClick={onRetryLoad}
              className="min-h-[136px] gap-3 rounded-3xl px-10 text-[28px]"
            >
              <RefreshCw className="h-7 w-7" />
              <span>Coba Lagi</span>
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && students.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="max-w-[680px] rounded-[40px] border-8 border-amber-300 bg-white/95 p-10 text-center shadow-2xl">
            <p className="mb-6 text-[30px] font-bold text-slate-700">
              Belum ada data murid di kelas ini.
            </p>
            <Button
              variant="kid"
              size="kid-xl"
              onClick={onRetryLoad}
              className="min-h-[136px] gap-3 rounded-3xl px-10 text-[28px]"
            >
              <RefreshCw className="h-7 w-7" />
              <span>Muat Ulang</span>
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && students.length > 0 && (
        <div className="grid w-full max-w-[1520px] grid-cols-4 gap-6">
          {students.map((student) => {
            const isDone = completedSet.has(student.id);
            const avatarUrl = getStudentAvatarUrl(student.id, student.gender);

            return (
              <button
                key={student.id}
                type="button"
                disabled={isDone}
                onClick={() => onSelectStudent(student)}
                aria-label={`Pilih ${student.name}`}
                className={`relative flex min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-[36px] border-6 p-5 shadow-xl transition-transform duration-150 focus:outline-none ${
                  isDone
                    ? 'cursor-not-allowed border-slate-300 bg-slate-200/85 opacity-50 grayscale'
                    : 'border-amber-300 bg-white/95 hover:scale-[1.03] active:scale-95'
                }`}
              >
                {isDone && (
                  <div className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
                    <Check className="h-6 w-6 stroke-[3.5]" />
                  </div>
                )}
                <img
                  src={avatarUrl}
                  alt={student.name}
                  draggable={false}
                  className="h-[118px] w-[118px] object-contain"
                />
                <span className="gw-font-latin mt-2 text-[30px] font-bold text-indigo-950">
                  {student.name}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
