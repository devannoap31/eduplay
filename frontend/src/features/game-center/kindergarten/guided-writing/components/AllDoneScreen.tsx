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
    <div className="gw-screen-enter flex flex-1 w-full flex-col items-center justify-center px-8 py-8">
      <div className="flex max-w-[740px] flex-col items-center rounded-[44px] border-6 border-amber-300 bg-white/95 px-12 py-10 text-center shadow-2xl lg:px-16 lg:py-12">
        <div className="mb-4 flex items-center justify-center -space-x-4">
          <img
            src={GUIDED_WRITING_ASSETS.icons.star}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-24 w-24 translate-y-2 -rotate-12 object-contain drop-shadow-lg lg:h-28 lg:w-28"
          />
          <img
            src={GUIDED_WRITING_ASSETS.icons.star}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-28 w-28 object-contain drop-shadow-lg lg:h-32 lg:w-32"
          />
          <img
            src={GUIDED_WRITING_ASSETS.icons.star}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-24 w-24 translate-y-2 rotate-12 object-contain drop-shadow-lg lg:h-28 lg:w-28"
          />
        </div>

        <h2 className="gw-font-latin mb-3 text-3xl font-bold text-indigo-950 lg:text-5xl">
          Semua murid sudah maju!
        </h2>
        <p className="mb-8 text-lg font-semibold text-slate-600 lg:text-2xl">
          Hebat! Seluruh {totalStudents} murid telah menyelesaikan latihan menulis angka Arab.
        </p>

        <Button
          variant="kid"
          size="kid-xl"
          onClick={onReset}
          aria-label="Reset daftar murid"
          className="min-h-[76px] min-w-[240px] gap-3 rounded-3xl border-4 px-10 text-2xl lg:min-h-[96px] lg:text-3xl"
        >
          <RotateCcw className="h-7 w-7 stroke-[2.8]" />
          <span>Reset</span>
        </Button>
      </div>
    </div>
  );
};
