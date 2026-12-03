import React from 'react';
import { RotateCcw } from 'lucide-react';
import { GUIDED_WRITING_ASSETS } from '../assets';
import { Button } from '@/components/ui/Button';

interface AllDoneScreenProps {
  totalStudents: number;
  onReset: () => void;
}

export const AllDoneScreen: React.FC<AllDoneScreenProps> = ({ totalStudents, onReset }) => {
  return (
    <div className="gw-screen-enter flex h-full w-full flex-col items-center justify-center px-12 pt-24 pb-12">
      <div className="flex max-w-[920px] flex-col items-center rounded-[56px] border-8 border-amber-300 bg-white/95 px-20 py-14 text-center shadow-2xl">
        <div className="mb-6 flex items-center gap-4">
          <img
            src={GUIDED_WRITING_ASSETS.icons.star}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-24 w-24 object-contain drop-shadow-lg"
          />
          <img
            src={GUIDED_WRITING_ASSETS.icons.star}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-28 w-28 object-contain drop-shadow-lg"
          />
          <img
            src={GUIDED_WRITING_ASSETS.icons.star}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-24 w-24 object-contain drop-shadow-lg"
          />
        </div>

        <h2 className="gw-font-latin mb-4 text-[54px] font-bold text-indigo-950">
          Semua murid sudah maju!
        </h2>
        <p className="mb-10 text-[28px] font-semibold text-slate-600">
          Hebat! Seluruh {totalStudents} murid telah menyelesaikan latihan menulis angka Arab.
        </p>

        <Button
          variant="kid"
          size="kid-xl"
          onClick={onReset}
          aria-label="Reset daftar murid"
          className="min-h-[136px] min-w-[340px] gap-4 rounded-[36px] border-6 px-12 text-[36px]"
        >
          <RotateCcw className="h-9 w-9 stroke-[2.8]" />
          <span>Reset</span>
        </Button>
      </div>
    </div>
  );
};
