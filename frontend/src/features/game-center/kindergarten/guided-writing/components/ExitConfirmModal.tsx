import React from 'react';
import { Button } from '@/components/ui/Button';

interface ExitConfirmModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  isOpen,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi Keluar"
    >
      <div className="gw-modal-pop w-[640px] rounded-[40px] border-8 border-amber-400 bg-white p-10 text-center shadow-2xl">
        <h2 className="gw-font-latin mb-3 text-[40px] font-bold text-indigo-950">
          Keluar Permainan?
        </h2>
        <p className="mb-8 text-[26px] font-semibold text-slate-600">
          Apakah kamu yakin ingin kembali ke menu utama?
        </p>
        <div className="flex justify-center gap-6">
          <Button
            variant="secondary"
            size="kid-xl"
            onClick={onCancel}
            className="min-h-[136px] min-w-[220px] rounded-3xl border-4 border-slate-300 text-[28px]"
          >
            Batal
          </Button>
          <Button
            variant="danger"
            size="kid-xl"
            onClick={onConfirm}
            className="min-h-[136px] min-w-[220px] rounded-3xl border-4 border-rose-700 text-[28px]"
          >
            Ya, Keluar
          </Button>
        </div>
      </div>
    </div>
  );
};
