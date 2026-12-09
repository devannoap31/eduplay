import React from 'react';
import { createPortal } from 'react-dom';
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

  return createPortal(
    <div
      className="gw-font-latin fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-6 backdrop-blur-xs select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi Keluar"
    >
      <div className="gw-modal-pop w-full max-w-[520px] rounded-[36px] border-6 border-amber-400 bg-white p-8 text-center shadow-2xl">
        <h2 className="gw-font-latin mb-3 text-3xl font-bold text-indigo-950">
          Keluar Permainan?
        </h2>
        <p className="mb-7 text-lg font-semibold text-slate-600 lg:text-xl">
          Apakah kamu yakin ingin kembali ke menu utama?
        </p>
        <div className="flex justify-center gap-5">
          <Button
            variant="secondary"
            size="kid-xl"
            onClick={onCancel}
            className="min-h-[64px] min-w-[155px] rounded-2xl border-4 border-slate-300 text-xl"
          >
            Batal
          </Button>
          <Button
            variant="danger"
            size="kid-xl"
            onClick={onConfirm}
            className="min-h-[64px] min-w-[155px] rounded-2xl border-4 border-rose-700 text-xl"
          >
            Ya, Keluar
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
