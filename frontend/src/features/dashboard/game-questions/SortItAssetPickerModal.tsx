import React, { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { SORT_IT_ASSET_CATALOG } from '../../game-center/kindergarten/sort-it/data/assetCatalog';
import type { SortItAssetCategory, SortItAssetEntry } from '../../game-center/kindergarten/sort-it/types';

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
  onAddAsset: (entry: SortItAssetEntry, targetKey: string) => void;
  onClose: () => void;
}

const CATEGORY_TABS: Array<{ key: 'all' | SortItAssetCategory; label: string }> = [
  { key: 'all', label: 'Semua Aset' },
  { key: 'fruit', label: 'Buah' },
  { key: 'object', label: 'Benda' },
  { key: 'animal', label: 'Hewan' },
  { key: 'shape', label: 'Bentuk' },
  { key: 'shadow', label: 'Koleksi Lain' },
];

export const SortItAssetPickerModal: React.FC<SortItAssetPickerModalProps> = ({
  isOpen,
  title,
  targetOptions,
  defaultTargetKey,
  addedAssetKeys,
  onAddAsset,
  onClose,
}) => {
  const [selectedTarget, setSelectedTarget] = useState<string>(defaultTargetKey);
  const [category, setCategory] = useState<'all' | SortItAssetCategory>('all');
  const [search, setSearch] = useState('');

  const effectiveTarget = targetOptions.some((t) => t.key === selectedTarget)
    ? selectedTarget
    : (targetOptions[0]?.key ?? defaultTargetKey);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SORT_IT_ASSET_CATALOG.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (q && !entry.label.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, search]);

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
              1. Pilih tujuan keranjang/kelompok • 2. Klik gambar mana saja untuk langsung memasukkan ke soal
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
              Tidak ada aset yang cocok dengan pencarian &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6">
              {filteredAssets.map((entry) => {
                const isAdded = addedAssetKeys.has(`${entry.id}::${effectiveTarget}`);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onAddAsset(entry, effectiveTarget)}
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
                    <Badge variant="info" className="text-[10px] px-1.5 py-0">
                      {entry.category === 'fruit'
                        ? 'Buah'
                        : entry.category === 'animal'
                          ? 'Hewan'
                          : entry.category === 'shape'
                            ? 'Bentuk'
                            : 'Benda'}
                    </Badge>
                  </button>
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
