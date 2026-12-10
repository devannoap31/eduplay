import React, { useCallback, useEffect, useState } from 'react';
import { Copy, ExternalLink, MonitorSmartphone, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';

interface ClassItem {
  id: string;
  name: string;
  level: string;
}

interface KioskTokenItem {
  id: string;
  label: string | null;
  status: string;
  expiresAt: string | null;
  revokedAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

interface CreatedTokenBanner {
  kioskToken: string;
  label: string;
}

export const KioskTokensPage: React.FC = () => {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [tokens, setTokens] = useState<KioskTokenItem[]>([]);
  const [label, setLabel] = useState('IFP Ruang Kelas');
  const [pin, setPin] = useState('1234');
  const [createdToken, setCreatedToken] = useState<CreatedTokenBanner | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadClasses() {
      try {
        const list = (await apiClient.get('/classes')) as ClassItem[];
        setClasses(list);
        if (list.length > 0) setSelectedClassId(list[0].id);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Gagal memuat daftar kelas'));
      }
    }
    loadClasses();
  }, []);

  const loadTokens = useCallback(async () => {
    if (!selectedClassId) return;
    try {
      setError(null);
      const list = (await apiClient.get(
        `/tk/classes/${selectedClassId}/kiosk-tokens`,
      )) as KioskTokenItem[];
      setTokens(list);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat token kiosk'));
    }
  }, [selectedClassId]);

  useEffect(() => {
    loadTokens();
  }, [loadTokens]);

  const handleCreateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) return;
    try {
      const res = (await apiClient.post(`/tk/classes/${selectedClassId}/kiosk-tokens`, {
        label: label.trim() || undefined,
        pin: pin.trim() || undefined,
      })) as CreatedTokenBanner;
      setCreatedToken(res);
      await loadTokens();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal membuat token kiosk'));
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await apiClient.delete(`/tk/kiosk-tokens/${id}`);
      await loadTokens();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mencabut token'));
    }
  };

  const kioskUrl = createdToken
    ? `${window.location.origin}/game-center?kioskToken=${createdToken.kioskToken}`
    : '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Token Kiosk IFP TK</h1>
        <p className="text-sm text-slate-500">
          Hubungkan papan IFP kelas TK ke backend TIRTANUSA tanpa login siswa.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {createdToken && (
        <Card className="p-5 bg-emerald-50 border-emerald-200 space-y-3">
          <p className="text-xs font-bold uppercase text-emerald-700">
            Token Kiosk Berhasil Dibuat (Simpan Sekarang — Hanya Tampil Sekali)
          </p>
          <p className="text-sm font-mono break-all bg-white p-3 rounded-xl border border-emerald-200 text-slate-800">
            {kioskUrl}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => navigator.clipboard?.writeText(kioskUrl)}
            >
              <Copy className="w-4 h-4" />
              <span>Salin URL Kiosk IFP</span>
            </Button>
            <a href={kioskUrl} target="_blank" rel="noreferrer">
              <Button type="button" variant="primary" size="sm" className="gap-1.5">
                <ExternalLink className="w-4 h-4" />
                <span>Buka Mode Kiosk IFP</span>
              </Button>
            </a>
          </div>
        </Card>
      )}

      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {classes.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedClassId(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                selectedClassId === c.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <form onSubmit={handleCreateToken} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            placeholder="Label perangkat IFP"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <Input
            placeholder="PIN pendamping (4-6 digit)"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
          <Button type="submit" variant="primary" size="md" className="gap-1.5">
            <Plus className="w-4 h-4" />
            <span>Terbitkan Token Kiosk</span>
          </Button>
        </form>
      </Card>

      <Card className="p-5">
        <h2 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
          <MonitorSmartphone className="w-5 h-5 text-indigo-600" />
          <span>Daftar Token Kelas</span>
        </h2>
        {tokens.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada token kiosk untuk kelas ini.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {tokens.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{t.label || 'Perangkat IFP'}</span>
                    <Badge variant={t.status === 'ACTIVE' ? 'success' : 'warning'}>
                      {t.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    Dibuat: {new Date(t.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>
                {t.status === 'ACTIVE' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-rose-600 border-rose-200 hover:bg-rose-50 gap-1"
                    onClick={() => handleRevoke(t.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Cabut</span>
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
