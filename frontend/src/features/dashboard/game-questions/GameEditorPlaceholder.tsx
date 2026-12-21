import React from 'react';
import { Construction, Gamepad2, Lock } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { useAuthStore } from '../../authentication/auth.store';

interface GameEditorPlaceholderProps {
  slug: string;
  title: string;
  description: string;
  componentPath: string;
}

export const GameEditorPlaceholder: React.FC<GameEditorPlaceholderProps> = ({
  slug,
  title,
  description,
  componentPath,
}) => {
  const { user } = useAuthStore();
  const isDisabledForSchool = Boolean(
    user?.schoolContext?.disabledGameSlugs?.includes(slug),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Edit Soal: {title}
            </h1>
            {isDisabledForSchool ? (
              <Badge variant="warning" className="gap-1">
                <Lock className="w-3 h-3" />
                <span>Nonaktif</span>
              </Badge>
            ) : (
              <Badge variant="success">Aktif</Badge>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">{description}</p>
        </div>
      </div>

      {isDisabledForSchool && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-semibold text-amber-800">
          Game ini sedang dinonaktifkan oleh Administrator TIRTANUSA untuk sekolah Anda. Soal yang
          nanti diatur di sini tidak akan tampil di Game Center sebelum game diaktifkan kembali.
        </div>
      )}

      <Card className="p-6 sm:p-10 text-center space-y-4">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Construction className="w-7 h-7" />
        </div>
        <div className="max-w-lg mx-auto space-y-2">
          <h2 className="text-lg font-black text-slate-900">
            Kerangka Editor Soal Siap Diisi
          </h2>
          <p className="text-sm text-slate-600">
            Halaman ini disiapkan khusus untuk editor soal game <strong>{title}</strong> milik akun{' '}
            <strong>{user?.fullName ?? 'Guru'}</strong>. Nantinya perubahan soal di sini hanya
            berlaku untuk kode akses akun ini dan tidak memengaruhi akun guru lainnya.
          </p>
          <p className="text-xs font-mono text-slate-500 bg-slate-100 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl mt-2">
            <Gamepad2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>{componentPath}</span>
          </p>
        </div>
      </Card>
    </div>
  );
};
