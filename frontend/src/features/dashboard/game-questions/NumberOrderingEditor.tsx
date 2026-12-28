import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { getApiErrorMessage } from '../../../services/api.client';
import {
  DEFAULT_NUMBER_ORDERING_MISSING_LEVELS,
  DEFAULT_NUMBER_ORDERING_SORT_LEVELS,
  fetchNumberOrderingContent,
  resetNumberOrderingConfigurations,
  saveNumberOrderingConfigurations,
  type NumberOrderingMissingLevelConfig,
  type NumberOrderingSortLevelConfig,
} from '../../../services/gameContent.service';
import { useAuthStore } from '../../authentication/auth.store';

type EditorTab = 'sort' | 'missing';

interface EditableSortLevel {
  level: number;
  label: string;
  slotCount: number;
  defaultOrder: 'asc' | 'desc';
  poolsText: string; // satu baris per variasi, angka dipisah koma
}

interface EditableMissingLevel {
  level: number;
  label: string;
  slotCount: number;
  missingCount: number;
  sequencesText: string; // satu baris per variasi, angka dipisah koma
  distractorsText: string; // angka dipisah koma
}

function toEditableSort(list: NumberOrderingSortLevelConfig[]): EditableSortLevel[] {
  return list.map((item) => ({
    level: item.level,
    label: item.label,
    slotCount: item.slotCount,
    defaultOrder: item.defaultOrder,
    poolsText: item.pools.map((row) => row.join(', ')).join('\n'),
  }));
}

function toEditableMissing(list: NumberOrderingMissingLevelConfig[]): EditableMissingLevel[] {
  return list.map((item) => ({
    level: item.level,
    label: item.label,
    slotCount: item.slotCount,
    missingCount: item.missingCount,
    sequencesText: item.sequences.map((row) => row.join(', ')).join('\n'),
    distractorsText: item.distractors.join(', '),
  }));
}

function parseNumberList(raw: string): number[] | null {
  const parts = raw
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (parts.length === 0) return [];
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^-?\d+$/.test(part)) return null;
    nums.push(Number(part));
  }
  return nums;
}

function parseMatrixText(
  raw: string,
  expectedLength: number,
  fieldLabel: string,
): { rows?: number[][]; error?: string } {
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { error: `${fieldLabel} wajib berisi minimal 1 baris soal.` };
  }

  const rows: number[][] = [];
  for (let i = 0; i < lines.length; i++) {
    const parsed = parseNumberList(lines[i]);
    if (!parsed || parsed.length === 0) {
      return {
        error: `${fieldLabel} baris ${i + 1} hanya boleh berisi angka dipisahkan koma (contoh: 1, 2, 3).`,
      };
    }
    if (parsed.length !== expectedLength) {
      return {
        error: `${fieldLabel} baris ${i + 1} berisi ${parsed.length} angka, harus tepat ${expectedLength} angka sesuai jumlah kotak.`,
      };
    }
    rows.push(parsed);
  }

  return { rows };
}

export const NumberOrderingEditor: React.FC = () => {
  const { user } = useAuthStore();
  const isDisabledForSchool = Boolean(
    user?.schoolContext?.disabledGameSlugs?.includes('number-ordering'),
  );

  const [activeTab, setActiveTab] = useState<EditorTab>('sort');
  const [sortDrafts, setSortDrafts] = useState<EditableSortLevel[]>(() =>
    toEditableSort(DEFAULT_NUMBER_ORDERING_SORT_LEVELS),
  );
  const [missingDrafts, setMissingDrafts] = useState<EditableMissingLevel[]>(() =>
    toEditableMissing(DEFAULT_NUMBER_ORDERING_MISSING_LEVELS),
  );
  const [source, setSource] = useState<'backend' | 'cache' | 'fallback'>('fallback');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    setFeedback(null);
    try {
      const result = await fetchNumberOrderingContent({
        sortLevels: DEFAULT_NUMBER_ORDERING_SORT_LEVELS,
        missingLevels: DEFAULT_NUMBER_ORDERING_MISSING_LEVELS,
      });
      setSortDrafts(toEditableSort(result.sortLevels));
      setMissingDrafts(toEditableMissing(result.missingLevels));
      setSource(result.source);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal memuat konfigurasi soal dari backend.'),
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchNumberOrderingContent({
      sortLevels: DEFAULT_NUMBER_ORDERING_SORT_LEVELS,
      missingLevels: DEFAULT_NUMBER_ORDERING_MISSING_LEVELS,
    })
      .then((result) => {
        if (!active) return;
        setSortDrafts(toEditableSort(result.sortLevels));
        setMissingDrafts(toEditableMissing(result.missingLevels));
        setSource(result.source);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: 'error',
          message: getApiErrorMessage(err, 'Gagal memuat konfigurasi soal dari backend.'),
        });
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAddSortLevel = () => {
    const nextLevel =
      sortDrafts.length > 0 ? Math.max(...sortDrafts.map((item) => item.level)) + 1 : 1;
    setSortDrafts((prev) => [
      ...prev,
      {
        level: nextLevel,
        label: `LEVEL ${String(nextLevel).padStart(2, '0')}`,
        slotCount: 3,
        defaultOrder: 'asc',
        poolsText: '1, 2, 3\n2, 3, 4',
      },
    ]);
    setFeedback(null);
  };

  const handleAddMissingLevel = () => {
    const nextLevel =
      missingDrafts.length > 0 ? Math.max(...missingDrafts.map((item) => item.level)) + 1 : 1;
    setMissingDrafts((prev) => [
      ...prev,
      {
        level: nextLevel,
        label: `LEVEL ${String(nextLevel).padStart(2, '0')}`,
        slotCount: 3,
        missingCount: 1,
        sequencesText: '1, 2, 3\n2, 3, 4',
        distractorsText: '5, 6, 7',
      },
    ]);
    setFeedback(null);
  };

  const handleSave = async () => {
    setFeedback(null);

    if (sortDrafts.length === 0 && missingDrafts.length === 0) {
      setFeedback({
        type: 'error',
        message: 'Minimal harus ada 1 level pada mode Susun Angka atau Angka Hilang.',
      });
      return;
    }

    const parsedSortLevels: NumberOrderingSortLevelConfig[] = [];
    const seenSortLevels = new Set<number>();
    for (const draft of sortDrafts) {
      if (!Number.isInteger(draft.level) || draft.level < 1 || draft.level > 50) {
        setFeedback({ type: 'error', message: `Nomor level Susun Angka (${draft.level}) harus 1–50.` });
        setActiveTab('sort');
        return;
      }
      if (seenSortLevels.has(draft.level)) {
        setFeedback({ type: 'error', message: `Nomor level ${draft.level} pada Susun Angka duplikat.` });
        setActiveTab('sort');
        return;
      }
      seenSortLevels.add(draft.level);

      if (!Number.isInteger(draft.slotCount) || draft.slotCount < 2 || draft.slotCount > 8) {
        setFeedback({
          type: 'error',
          message: `Jumlah kotak Level ${draft.level} (Susun Angka) harus antara 2 sampai 8.`,
        });
        setActiveTab('sort');
        return;
      }

      const poolResult = parseMatrixText(
        draft.poolsText,
        draft.slotCount,
        `Daftar angka Level ${draft.level} (Susun Angka)`,
      );
      if (poolResult.error || !poolResult.rows) {
        setFeedback({ type: 'error', message: poolResult.error ?? 'Format daftar angka tidak valid.' });
        setActiveTab('sort');
        return;
      }

      parsedSortLevels.push({
        level: draft.level,
        label: draft.label.trim() || `LEVEL ${String(draft.level).padStart(2, '0')}`,
        slotCount: draft.slotCount,
        defaultOrder: draft.defaultOrder,
        pools: poolResult.rows,
      });
    }

    const parsedMissingLevels: NumberOrderingMissingLevelConfig[] = [];
    const seenMissingLevels = new Set<number>();
    for (const draft of missingDrafts) {
      if (!Number.isInteger(draft.level) || draft.level < 1 || draft.level > 50) {
        setFeedback({ type: 'error', message: `Nomor level Angka Hilang (${draft.level}) harus 1–50.` });
        setActiveTab('missing');
        return;
      }
      if (seenMissingLevels.has(draft.level)) {
        setFeedback({ type: 'error', message: `Nomor level ${draft.level} pada Angka Hilang duplikat.` });
        setActiveTab('missing');
        return;
      }
      seenMissingLevels.add(draft.level);

      if (!Number.isInteger(draft.slotCount) || draft.slotCount < 2 || draft.slotCount > 8) {
        setFeedback({
          type: 'error',
          message: `Jumlah kotak Level ${draft.level} (Angka Hilang) harus antara 2 sampai 8.`,
        });
        setActiveTab('missing');
        return;
      }

      if (
        !Number.isInteger(draft.missingCount) ||
        draft.missingCount < 1 ||
        draft.missingCount >= draft.slotCount
      ) {
        setFeedback({
          type: 'error',
          message: `Jumlah angka hilang Level ${draft.level} harus antara 1 sampai ${draft.slotCount - 1}.`,
        });
        setActiveTab('missing');
        return;
      }

      const seqResult = parseMatrixText(
        draft.sequencesText,
        draft.slotCount,
        `Barisan angka Level ${draft.level} (Angka Hilang)`,
      );
      if (seqResult.error || !seqResult.rows) {
        setFeedback({ type: 'error', message: seqResult.error ?? 'Format barisan angka tidak valid.' });
        setActiveTab('missing');
        return;
      }

      const distractors = parseNumberList(draft.distractorsText);
      if (distractors === null) {
        setFeedback({
          type: 'error',
          message: `Angka pengecoh Level ${draft.level} hanya boleh berisi angka dipisahkan koma.`,
        });
        setActiveTab('missing');
        return;
      }

      parsedMissingLevels.push({
        level: draft.level,
        label: draft.label.trim() || `LEVEL ${String(draft.level).padStart(2, '0')}`,
        slotCount: draft.slotCount,
        missingCount: draft.missingCount,
        sequences: seqResult.rows,
        distractors,
      });
    }

    setIsSaving(true);
    try {
      const saved = await saveNumberOrderingConfigurations(
        parsedSortLevels,
        parsedMissingLevels,
      );
      setSortDrafts(toEditableSort(saved.sortLevels));
      setMissingDrafts(toEditableMissing(saved.missingLevels));
      setSource(saved.source);
      setFeedback({
        type: 'success',
        message:
          'Soal Susun Angka & Angka Hilang berhasil disimpan ke backend dan langsung dipakai oleh Game Center.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal menyimpan konfigurasi soal ke backend.'),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefault = async () => {
    setIsResetting(true);
    setFeedback(null);
    try {
      await resetNumberOrderingConfigurations();
      setSortDrafts(toEditableSort(DEFAULT_NUMBER_ORDERING_SORT_LEVELS));
      setMissingDrafts(toEditableMissing(DEFAULT_NUMBER_ORDERING_MISSING_LEVELS));
      setSource('fallback');
      setConfirmReset(false);
      setFeedback({
        type: 'success',
        message: 'Konfigurasi kustom direset. Game kembali menggunakan soal bawaan sistem.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Gagal mereset konfigurasi soal di backend.'),
      });
    } finally {
      setIsResetting(false);
    }
  };

  const sourceLabel =
    source === 'backend'
      ? 'Sinkron Backend'
      : source === 'cache'
        ? 'Cache Lokal'
        : 'Soal Bawaan';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Edit Soal: Susun Angka
            </h1>
            {isDisabledForSchool ? (
              <Badge variant="warning" className="gap-1">
                <Lock className="w-3 h-3" />
                <span>Nonaktif</span>
              </Badge>
            ) : (
              <Badge variant="success">Aktif</Badge>
            )}
            <Badge variant={source === 'backend' ? 'primary' : 'info'}>{sourceLabel}</Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Atur variasi soal mode <strong>Susun Angka</strong> dan <strong>Angka Hilang</strong>{' '}
            melalui endpoint <code>/api/v1/games/number-ordering</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void loadContent()}
            disabled={isLoading || isSaving || isResetting}
            className="gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </Button>
          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5">
              <Button
                type="button"
                variant="danger"
                size="sm"
                isLoading={isResetting}
                onClick={() => void handleResetToDefault()}
              >
                Ya, Reset
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isResetting}
                onClick={() => setConfirmReset(false)}
              >
                Batal
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmReset(true)}
              disabled={isLoading || isSaving}
              className="gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Bawaan</span>
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isSaving}
            disabled={isLoading || isResetting}
            onClick={() => void handleSave()}
            className="gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan</span>
          </Button>
        </div>
      </div>

      {isDisabledForSchool && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-semibold text-amber-800">
          Game ini sedang dinonaktifkan oleh Administrator TIRTANUSA untuk sekolah Anda. Perubahan
          soal tetap dapat disimpan, tetapi tidak akan tampil di Game Center sebelum game diaktifkan
          kembali.
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-semibold flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-200/80 p-1 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('sort')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              activeTab === 'sort'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Susun Angka ({sortDrafts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('missing')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              activeTab === 'missing'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Angka Hilang ({missingDrafts.length})
          </button>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={activeTab === 'sort' ? handleAddSortLevel : handleAddMissingLevel}
          className="gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Level</span>
        </Button>
      </div>

      {/* Level Cards */}
      {isLoading ? (
        <Card className="p-8 text-center text-sm font-semibold text-slate-500">
          Memuat konfigurasi soal Susun Angka...
        </Card>
      ) : activeTab === 'sort' ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {sortDrafts.map((draft, idx) => (
            <Card key={`${draft.level}-${idx}`} className="p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Badge variant="primary">Level {draft.level}</Badge>
                  <span className="text-xs font-semibold text-slate-500">
                    {draft.slotCount} kotak • {draft.defaultOrder === 'asc' ? 'Terkecil → Terbesar' : 'Terbesar → Terkecil'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSortDrafts((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                  }
                  aria-label={`Hapus Level ${draft.level}`}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Nomor Level"
                  type="number"
                  min={1}
                  max={50}
                  value={draft.level}
                  onChange={(e) => {
                    const level = Number(e.target.value);
                    setSortDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, level } : item)),
                    );
                  }}
                />
                <Input
                  label="Label Badge"
                  value={draft.label}
                  onChange={(e) => {
                    const label = e.target.value;
                    setSortDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, label } : item)),
                    );
                  }}
                  placeholder="LEVEL 01"
                />
                <Input
                  label="Jumlah Kotak"
                  type="number"
                  min={2}
                  max={8}
                  value={draft.slotCount}
                  onChange={(e) => {
                    const slotCount = Number(e.target.value);
                    setSortDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, slotCount } : item)),
                    );
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Urutan Default
                </label>
                <select
                  value={draft.defaultOrder}
                  onChange={(e) => {
                    const defaultOrder = e.target.value === 'desc' ? 'desc' : 'asc';
                    setSortDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, defaultOrder } : item)),
                    );
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="asc">Dari Terkecil ke Terbesar (asc)</option>
                  <option value="desc">Dari Terbesar ke Terkecil (desc)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Variasi Set Angka (1 baris per soal, pisahkan dengan koma)
                </label>
                <textarea
                  rows={4}
                  value={draft.poolsText}
                  onChange={(e) => {
                    const poolsText = e.target.value;
                    setSortDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, poolsText } : item)),
                    );
                  }}
                  placeholder="1, 2, 3&#10;2, 3, 4"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </Card>
          ))}
          {sortDrafts.length === 0 && (
            <Card className="p-8 text-center text-sm text-slate-500 xl:col-span-2">
              Belum ada level pada mode Susun Angka. Klik <strong>Tambah Level</strong> untuk membuat
              level baru.
            </Card>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {missingDrafts.map((draft, idx) => (
            <Card key={`${draft.level}-${idx}`} className="p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Badge variant="primary">Level {draft.level}</Badge>
                  <span className="text-xs font-semibold text-slate-500">
                    {draft.slotCount} kotak • {draft.missingCount} angka hilang
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setMissingDrafts((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                  }
                  aria-label={`Hapus Level ${draft.level}`}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Input
                  label="Nomor Level"
                  type="number"
                  min={1}
                  max={50}
                  value={draft.level}
                  onChange={(e) => {
                    const level = Number(e.target.value);
                    setMissingDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, level } : item)),
                    );
                  }}
                />
                <Input
                  label="Label Badge"
                  value={draft.label}
                  onChange={(e) => {
                    const label = e.target.value;
                    setMissingDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, label } : item)),
                    );
                  }}
                  placeholder="LEVEL 01"
                />
                <Input
                  label="Jumlah Kotak"
                  type="number"
                  min={2}
                  max={8}
                  value={draft.slotCount}
                  onChange={(e) => {
                    const slotCount = Number(e.target.value);
                    setMissingDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, slotCount } : item)),
                    );
                  }}
                />
                <Input
                  label="Angka Hilang"
                  type="number"
                  min={1}
                  max={Math.max(1, draft.slotCount - 1)}
                  value={draft.missingCount}
                  onChange={(e) => {
                    const missingCount = Number(e.target.value);
                    setMissingDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, missingCount } : item)),
                    );
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Barisan Angka Utuh (1 baris per soal, pisahkan dengan koma)
                </label>
                <textarea
                  rows={3}
                  value={draft.sequencesText}
                  onChange={(e) => {
                    const sequencesText = e.target.value;
                    setMissingDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, sequencesText } : item)),
                    );
                  }}
                  placeholder="1, 2, 3&#10;2, 3, 4"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <Input
                label="Angka Pengecoh (pisahkan dengan koma)"
                value={draft.distractorsText}
                onChange={(e) => {
                  const distractorsText = e.target.value;
                  setMissingDrafts((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, distractorsText } : item)),
                  );
                }}
                placeholder="6, 7, 8"
              />
            </Card>
          ))}
          {missingDrafts.length === 0 && (
            <Card className="p-8 text-center text-sm text-slate-500 xl:col-span-2">
              Belum ada level pada mode Angka Hilang. Klik <strong>Tambah Level</strong> untuk
              membuat level baru.
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
