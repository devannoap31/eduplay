import React, { useMemo, useRef, useState } from 'react';
import { Check, ImagePlus, Loader2, Search, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { SORT_IT_ASSET_CATALOG } from '../../game-center/kindergarten/sort-it/data/assetCatalog';
import type {
  SortColor,
  SortItAssetCategory,
  SortItAssetEntry,
  SortItCustomUploadedAsset,
} from '../../game-center/kindergarten/sort-it/types';
import {
  processTeacherUploadedImage,
  suggestNameFromFilename,
} from '../../game-center/kindergarten/sort-it/utils/imageProcessor';

export interface PickerTargetOption {
  key: string;
  label: string;
  badgeClass: string;
}

interface SortItAssetPickerModalProps {
  isOpen: boolean;
  title: string;
  targetOptions: readonly PickerTargetOption[];
  defaultTargetKey: string;
  addedAssetKeys: ReadonlySet<string>; // `${assetId}::${targetKey}`
  customAssets?: readonly SortItCustomUploadedAsset[];
  onUploadAsset?: (asset: SortItCustomUploadedAsset, targetKey: string) => void;
  onDeleteCustomAsset?: (assetId: string) => void;
  onAddAsset: (entry: SortItAssetEntry, targetKey: string) => void;
  onClose: () => void;
}

const CATEGORY_TABS: Array<{ key: 'all' | SortItAssetCategory; label: string }> = [
  { key: 'all', label: 'Semua Aset' },
  { key: 'custom', label: 'Foto Guru' },
  { key: 'fruit', label: 'Buah' },
  { key: 'object', label: 'Benda' },
  { key: 'animal', label: 'Hewan' },
  { key: 'shape', label: 'Bentuk' },
  { key: 'shadow', label: 'Koleksi Lain' },
];

const VALID_COLORS = new Set<SortColor>([
  'red',
  'yellow',
  'blue',
  'green',
  'orange',
  'purple',
  'pink',
  'brown',
]);

export const SortItAssetPickerModal: React.FC<SortItAssetPickerModalProps> = ({
  isOpen,
  title,
  targetOptions,
  defaultTargetKey,
  addedAssetKeys,
  customAssets = [],
  onUploadAsset,
  onDeleteCustomAsset,
  onAddAsset,
  onClose,
}) => {
  const [selectedTarget, setSelectedTarget] = useState<string>(defaultTargetKey);
  const [category, setCategory] = useState<'all' | SortItAssetCategory>('all');
  const [search, setSearch] = useState('');

  // Panel unggah foto khusus guru (auto remove BG + trim + .webp)
  const [showUploadBox, setShowUploadBox] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [autoRemoveBg, setAutoRemoveBg] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [removedBgInfo, setRemovedBgInfo] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveTarget = targetOptions.some((t) => t.key === selectedTarget)
    ? selectedTarget
    : (targetOptions[0]?.key ?? defaultTargetKey);

  const mergedCatalog = useMemo<SortItAssetEntry[]>(() => {
    const customEntries: SortItAssetEntry[] = customAssets.map((ca) => ({
      id: ca.id,
      label: ca.label,
      category: 'custom',
      imageSrc: ca.imageSrc,
      variant: 'ball',
      defaultColor: ca.defaultColor ?? 'blue',
    }));
    return [...customEntries, ...SORT_IT_ASSET_CATALOG];
  }, [customAssets]);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mergedCatalog.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (q && !entry.label.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, mergedCatalog, search]);

  const runImageProcess = async (file: File, removeBg: boolean): Promise<void> => {
    setIsProcessing(true);
    setUploadError(null);
    try {
      const processed = await processTeacherUploadedImage(file, { removeBackground: removeBg });
      setPreviewDataUrl(processed.dataUrl);
      setRemovedBgInfo(processed.removedBackground);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal memproses foto.');
      setPreviewDataUrl(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFilePicked = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    if (!uploadName.trim()) {
      setUploadName(suggestNameFromFilename(file.name));
    }
    void runImageProcess(file, autoRemoveBg);
  };

  const handleToggleRemoveBg = (checked: boolean): void => {
    setAutoRemoveBg(checked);
    if (selectedFile) {
      void runImageProcess(selectedFile, checked);
    }
  };

  const handleConfirmUpload = (): void => {
    if (!previewDataUrl || !onUploadAsset) return;
    const cleanLabel = uploadName.trim() || 'Foto Guru';
    const guessedColor: SortColor = VALID_COLORS.has(effectiveTarget as SortColor)
      ? (effectiveTarget as SortColor)
      : 'blue';
    const newAsset: SortItCustomUploadedAsset = {
      id: `upload-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      label: cleanLabel,
      imageSrc: previewDataUrl,
      defaultColor: guessedColor,
    };
    onUploadAsset(newAsset, effectiveTarget);
    setSelectedFile(null);
    setPreviewDataUrl(null);
    setUploadName('');
    setUploadError(null);
    setShowUploadBox(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-lg font-black text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              1. Pilih tujuan keranjang/kelompok • 2. Klik gambar atau unggah foto Anda sendiri (otomatis rapi &amp; hapus background)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Tutup pemilih aset"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pilihan Tujuan & Filter */}
        <div className="space-y-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600 mr-1">Masukkan ke:</span>
              {targetOptions.map((opt) => {
                const active = effectiveTarget === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSelectedTarget(opt.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${opt.badgeClass}`} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {onUploadAsset && (
              <Button
                size="sm"
                variant={showUploadBox ? 'secondary' : 'primary'}
                onClick={() => setShowUploadBox((prev) => !prev)}
              >
                <ImagePlus className="mr-1.5 h-4 w-4" />
                <span>{showUploadBox ? 'Tutup Unggah Foto' : 'Unggah Foto Sendiri'}</span>
              </Button>
            )}
          </div>

          {/* Panel Unggah Foto Otomatis Remove BG + WebP */}
          {showUploadBox && onUploadAsset && (
            <div className="rounded-2xl border-2 border-indigo-200 bg-white p-3.5 shadow-xs space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {/* Preview Hasil */}
                <div
                  className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-slate-200 p-2"
                  style={{
                    backgroundImage:
                      'linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)',
                    backgroundSize: '14px 14px',
                    backgroundPosition: '0 0, 0 7px, 7px -7px, -7px 0',
                  }}
                >
                  {isProcessing ? (
                    <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                  ) : previewDataUrl ? (
                    <img
                      src={previewDataUrl}
                      alt="Pratinjau foto"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Upload className="h-7 w-7 text-slate-400" />
                  )}
                </div>

                {/* Form Unggah & Nama */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={handleFilePicked}
                      className="hidden"
                      id="sort-it-photo-upload"
                    />
                    <label
                      htmlFor="sort-it-photo-upload"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{selectedFile ? 'Ganti File Foto' : 'Pilih Foto dari Perangkat'}</span>
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={autoRemoveBg}
                        onChange={(e) => handleToggleRemoveBg(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      <span>Auto Hapus Latar (Remove BG) &amp; Jadikan .WebP</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={uploadName}
                      onChange={(e) => setUploadName(e.target.value)}
                      placeholder="Nama benda/hewan (contoh: Kelinci, Penghapus)"
                      className="min-w-[200px] flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                    <Button
                      size="sm"
                      disabled={!previewDataUrl || isProcessing}
                      onClick={handleConfirmUpload}
                    >
                      <Check className="mr-1 h-4 w-4" />
                      <span>Tambahkan ke Soal</span>
                    </Button>
                  </div>

                  {uploadError ? (
                    <p className="text-xs font-semibold text-rose-600">{uploadError}</p>
                  ) : previewDataUrl ? (
                    <p className="text-[11px] font-medium text-emerald-700">
                      Foto otomatis dipotong rapi ke format .webp persegi (280×280)
                      {removedBgInfo
                        ? ' • Latar belakang berhasil dibersihkan.'
                        : autoRemoveBg
                          ? ' • Transparansi asli dipertahankan.'
                          : '.'}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategory(tab.key)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    category === tab.key
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                  {tab.key === 'custom' && customAssets.length > 0
                    ? ` (${customAssets.length})`
                    : ''}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari buah / benda..."
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pr-3 pl-9 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Grid Semua Aset */}
        <div className="flex-1 overflow-y-auto p-5">
          {filteredAssets.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              {category === 'custom'
                ? 'Belum ada foto yang diunggah guru. Klik tombol "Unggah Foto Sendiri" di atas.'
                : `Tidak ada aset yang cocok dengan pencarian "${search}".`}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6">
              {filteredAssets.map((entry) => {
                const isAdded = addedAssetKeys.has(`${entry.id}::${effectiveTarget}`);
                const isCustom = entry.category === 'custom';
                return (
                  <div
                    key={entry.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onAddAsset(entry, effectiveTarget)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onAddAsset(entry, effectiveTarget);
                      }
                    }}
                    className={`group relative flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition cursor-pointer ${
                      isAdded
                        ? 'border-emerald-400 bg-emerald-50/70 ring-2 ring-emerald-200'
                        : 'border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40'
                    }`}
                  >
                    {isAdded && (
                      <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    {isCustom && onDeleteCustomAsset && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCustomAsset(entry.id);
                        }}
                        className="absolute top-1.5 left-1.5 rounded-lg bg-rose-50 p-1 text-rose-500 hover:bg-rose-100 cursor-pointer"
                        title="Hapus foto unggahan"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-50 p-1.5 group-hover:scale-105 transition-transform">
                      <img
                        src={entry.imageSrc}
                        alt={entry.label}
                        className="h-full w-full object-contain"
                        loading="lazy"
                      />
                    </div>
                    <span className="line-clamp-1 text-xs font-bold text-slate-800">
                      {entry.label}
                    </span>
                    <Badge variant={isCustom ? 'success' : 'info'} className="text-[10px] px-1.5 py-0">
                      {entry.category === 'custom'
                        ? 'Foto Guru'
                        : entry.category === 'fruit'
                          ? 'Buah'
                          : entry.category === 'animal'
                            ? 'Hewan'
                            : entry.category === 'shape'
                              ? 'Bentuk'
                              : 'Benda'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3">
          <span className="text-xs text-slate-500">
            Menampilkan <strong>{filteredAssets.length}</strong> aset tersedia
          </span>
          <Button size="sm" onClick={onClose}>
            Selesai Memilih
          </Button>
        </div>
      </div>
    </div>
  );
};
