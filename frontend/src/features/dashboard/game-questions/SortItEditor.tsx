import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Eye,
  Globe,
  Lock,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shapes,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useAuthStore } from '../../authentication/auth.store';
import { ADDITION_FRUITS } from '../../game-center/kindergarten/sort-it/data/additionQuestions';
import { SORT_IT_ASSET_MAP, resolveCatalogImageForItem } from '../../game-center/kindergarten/sort-it/data/assetCatalog';
import {
  ALL_BUILTIN_SHAPE_BASKETS,
  COLOR_BASIC_POOL,
  COLOR_RAINBOW_POOL,
  HABITAT_POOL,
  SHAPE_POOL,
} from '../../game-center/kindergarten/sort-it/data/gameLevels';
import { SHADOW_PAIRS } from '../../game-center/kindergarten/sort-it/data/shadowAssets';
import {
  createDefaultSortItConfig,
  fetchTeacherSortItConfig,
  saveTeacherSortItConfig,
} from '../../game-center/kindergarten/sort-it/services/sortItConfig.service';
import type {
  BuiltInShapeKind,
  MathOperator,
  SortColor,
  SortItAssetEntry,
  SortItCustomShapeBasket,
  SortItCustomUploadedAsset,
  SortItDashboardConfig,
  TeacherAdditionQuestionTemplate,
} from '../../game-center/kindergarten/sort-it/types';
import { SortItAssetPickerModal, type PickerTargetOption } from './SortItAssetPickerModal';

type EditorTab = 'color' | 'shape' | 'shadow' | 'habitat' | 'math';

const TAB_ITEMS: Array<{
  id: EditorTab;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'color', label: 'Tebak Warna', desc: '4 & 6 Warna', icon: Palette },
  { id: 'shape', label: 'Tebak Bentuk', desc: 'Lingkaran, Segitiga, Persegi, Bintang', icon: Shapes },
  { id: 'shadow', label: 'Tebak Bayangan', desc: 'Cocokkan Bayangan', icon: Eye },
  { id: 'habitat', label: 'Tebak Tempat', desc: 'Laut, Darat, Udara', icon: Globe },
  { id: 'math', label: 'Berhitung Buah', desc: '+ − × ÷ (1–5 / 5–10)', icon: Calculator },
];

const COLOR_TARGETS_4: PickerTargetOption[] = [
  { key: 'red', label: 'Merah', badgeClass: 'bg-red-500' },
  { key: 'yellow', label: 'Kuning', badgeClass: 'bg-amber-400' },
  { key: 'blue', label: 'Biru', badgeClass: 'bg-blue-500' },
  { key: 'green', label: 'Hijau', badgeClass: 'bg-emerald-500' },
];

const COLOR_TARGETS_6: PickerTargetOption[] = [
  ...COLOR_TARGETS_4,
  { key: 'orange', label: 'Oranye', badgeClass: 'bg-orange-500' },
  { key: 'purple', label: 'Ungu', badgeClass: 'bg-purple-500' },
];

const SILHOUETTE_OPTIONS: Array<{ value: BuiltInShapeKind; label: string }> = [
  { value: 'rectangle', label: 'Persegi Panjang' },
  { value: 'oval', label: 'Oval / Lonjong' },
  { value: 'heart', label: 'Hati' },
  { value: 'diamond', label: 'Belah Ketupat' },
  { value: 'circle', label: 'Lingkaran' },
  { value: 'triangle', label: 'Segitiga' },
  { value: 'square', label: 'Persegi' },
  { value: 'star', label: 'Bintang' },
];

const CUSTOM_SHAPE_COLORS: Array<{ color: SortColor; label: string; badgeClass: string }> = [
  { color: 'blue', label: 'Biru', badgeClass: 'bg-sky-500' },
  { color: 'green', label: 'Hijau', badgeClass: 'bg-emerald-500' },
  { color: 'orange', label: 'Oranye', badgeClass: 'bg-orange-500' },
  { color: 'pink', label: 'Pink', badgeClass: 'bg-pink-500' },
  { color: 'purple', label: 'Ungu', badgeClass: 'bg-violet-500' },
  { color: 'yellow', label: 'Kuning', badgeClass: 'bg-amber-500' },
];

function renderMiniShapeSvg(silhouette: BuiltInShapeKind) {
  switch (silhouette) {
    case 'circle':
      return <circle cx="24" cy="24" r="16" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="3" strokeDasharray="4 3" />;
    case 'triangle':
      return <polygon points="24,6 42,40 6,40" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeDasharray="4 3" />;
    case 'square':
      return <rect x="8" y="8" width="32" height="32" rx="5" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="3" strokeDasharray="4 3" />;
    case 'rectangle':
      return <rect x="4" y="12" width="40" height="24" rx="5" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="3" strokeDasharray="4 3" />;
    case 'oval':
      return <ellipse cx="24" cy="24" rx="19" ry="12" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="3" strokeDasharray="4 3" />;
    case 'heart':
      return <path d="M24 40 C24 40 6 29 6 17 C6 11 11 7 17 7 C20 7 23 9 24 12 C25 9 28 7 31 7 C37 7 42 11 42 17 C42 29 24 40 24 40 Z" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeDasharray="4 3" />;
    case 'diamond':
      return <polygon points="24,5 42,24 24,43 6,24" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeDasharray="4 3" />;
    case 'star':
    default:
      return <polygon points="24,5 29,17 42,18 32,27 35,40 24,33 13,40 16,27 6,18 19,17" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeDasharray="4 3" />;
  }
}

const HABITAT_TARGETS: PickerTargetOption[] = [
  { key: 'sea', label: 'Laut', badgeClass: 'bg-sky-600' },
  { key: 'land', label: 'Darat', badgeClass: 'bg-emerald-600' },
  { key: 'sky', label: 'Udara', badgeClass: 'bg-violet-500' },
];

const MATH_OPERATORS: Array<{
  op: MathOperator;
  label: string;
  example: string;
  colorClass: string;
}> = [
  { op: '+', label: 'Penjumlahan', example: '2 + 3', colorClass: 'border-sky-500 bg-sky-50 text-sky-900' },
  { op: '-', label: 'Pengurangan', example: '5 − 2', colorClass: 'border-rose-500 bg-rose-50 text-rose-900' },
  { op: '×', label: 'Perkalian', example: '2 × 3', colorClass: 'border-amber-500 bg-amber-50 text-amber-900' },
  { op: '÷', label: 'Pembagian', example: '6 ÷ 2', colorClass: 'border-emerald-500 bg-emerald-50 text-emerald-900' },
];

interface SelectableVisualCardProps {
  imageSrc: string;
  name: string;
  targetLabel: string;
  targetColorClass: string;
  selected: boolean;
  isExtra?: boolean;
  onToggle: () => void;
  onRemoveExtra?: () => void;
}

const SelectableVisualCard: React.FC<SelectableVisualCardProps> = ({
  imageSrc,
  name,
  targetLabel,
  targetColorClass,
  selected,
  isExtra = false,
  onToggle,
  onRemoveExtra,
}) => (
  <div
    role="button"
    tabIndex={0}
    onClick={onToggle}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onToggle();
      }
    }}
    className={`group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 text-center transition-all select-none ${
      selected
        ? 'border-indigo-500 bg-indigo-50/45 shadow-xs ring-2 ring-indigo-100'
        : 'border-slate-200 bg-white opacity-65 hover:opacity-100 hover:border-slate-300'
    }`}
  >
    <span
      className={`absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full text-white transition ${
        selected ? 'bg-indigo-600' : 'border border-slate-300 bg-white text-transparent'
      }`}
    >
      <Check className="h-3 w-3" />
    </span>

    {isExtra && onRemoveExtra && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemoveExtra();
        }}
        className="absolute top-2 left-2 rounded-lg bg-rose-50 p-1 text-rose-500 hover:bg-rose-100 cursor-pointer"
        title="Hapus aset tambahan"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    )}

    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-50 p-1.5 group-hover:scale-105 transition-transform">
      <img src={imageSrc} alt={name} className="h-full w-full object-contain" loading="lazy" />
    </div>

    <span className="line-clamp-1 text-xs font-bold text-slate-800">{name}</span>

    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
      <span className={`h-2 w-2 rounded-full ${targetColorClass}`} />
      <span>{targetLabel}</span>
    </span>
  </div>
);

export const SortItEditor: React.FC = () => {
  const { user } = useAuthStore();
  const isDisabledForSchool = Boolean(
    user?.schoolContext?.disabledGameSlugs?.includes('sort-it'),
  );

  const [config, setConfig] = useState<SortItDashboardConfig>(() => createDefaultSortItConfig());
  const [activeTab, setActiveTab] = useState<EditorTab>('color');
  const [colorSubTab, setColorSubTab] = useState<4 | 6>(4);
  const [targetFilter, setTargetFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(createDefaultSortItConfig()),
  );
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [pickerMode, setPickerMode] = useState<'color4' | 'color6' | 'shape' | 'habitat' | null>(
    null,
  );
  const [pickerDefaultTarget, setPickerDefaultTarget] = useState<string | null>(null);

  // Builder ruang bentuk tambahan untuk Tebak Bentuk
  const [showCustomShapeForm, setShowCustomShapeForm] = useState(false);
  const [newShapeName, setNewShapeName] = useState('');
  const [newShapeSilhouette, setNewShapeSilhouette] = useState<BuiltInShapeKind>('rectangle');
  const [newShapeColor, setNewShapeColor] = useState<SortColor>('blue');

  // Builder soal custom matematika cepat
  const [customOp, setCustomOp] = useState<MathOperator>('+');
  const [customLeft, setCustomLeft] = useState(2);
  const [customRight, setCustomRight] = useState(3);
  const [customFruitName, setCustomFruitName] = useState(ADDITION_FRUITS[0]?.name ?? 'Apel');
  const [customSlotChoice, setCustomSlotChoice] = useState<string>('1');

  useEffect(() => {
    let active = true;
    fetchTeacherSortItConfig()
      .then((loaded) => {
        if (!active) return;
        setConfig(loaded);
        setSavedSnapshot(JSON.stringify(loaded));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (): Promise<void> => {
    setIsSaving(true);
    setStatusMsg(null);
    try {
      const saved = await saveTeacherSortItConfig(config);
      setConfig(saved);
      setSavedSnapshot(JSON.stringify(saved));
      setStatusMsg({
        type: 'success',
        text: 'Pengaturan soal Sort It! berhasil disimpan dan langsung berlaku untuk kode akses akun ini.',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text:
          err instanceof Error
            ? `Tersimpan di browser lokal, gagal sinkron server: ${err.message}`
            : 'Gagal menyimpan ke server, perubahan disimpan di browser lokal.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = (): void => {
    setConfig(createDefaultSortItConfig());
    setStatusMsg({
      type: 'success',
      text: 'Dikembalikan ke daftar soal bawaan. Klik "Simpan Perubahan" untuk menerapkan.',
    });
  };

  const hasUnsavedChanges = useMemo(
    () => !isLoading && JSON.stringify(config) !== savedSnapshot,
    [config, isLoading, savedSnapshot],
  );

  const handleTabChange = (tab: EditorTab): void => {
    setActiveTab(tab);
    setTargetFilter('all');
    setSearchTerm('');
  };

  const toggleIdInList = (list: string[], id: string, minKeep = 1): string[] => {
    if (list.includes(id)) {
      if (list.length <= minKeep) return list;
      return list.filter((item) => item !== id);
    }
    return [...list, id];
  };

  const activeColorSelectedIds =
    colorSubTab === 4 ? config.color.selectedItemIds4 : config.color.selectedItemIds6;
  const activeColorExtras =
    colorSubTab === 4 ? config.color.extraItems4 : config.color.extraItems6;
  const activeColorPool = colorSubTab === 4 ? COLOR_BASIC_POOL : COLOR_RAINBOW_POOL;
  const activeColorTargets = colorSubTab === 4 ? COLOR_TARGETS_4 : COLOR_TARGETS_6;

  const addedPickerKeys = useMemo(() => {
    if (pickerMode === 'color4') {
      return new Set(config.color.extraItems4.map((e) => `${e.assetId}::${e.targetKey}`));
    }
    if (pickerMode === 'color6') {
      return new Set(config.color.extraItems6.map((e) => `${e.assetId}::${e.targetKey}`));
    }
    if (pickerMode === 'shape') {
      return new Set(config.shape.extraItems.map((e) => `${e.assetId}::${e.targetKey}`));
    }
    if (pickerMode === 'habitat') {
      return new Set(config.habitat.extraItems.map((e) => `${e.assetId}::${e.targetKey}`));
    }
    return new Set<string>();
  }, [config, pickerMode]);

  const assetById = useMemo(() => {
    const map: Record<string, SortItAssetEntry> = { ...SORT_IT_ASSET_MAP };
    for (const ca of config.customAssets ?? []) {
      map[ca.id] = {
        id: ca.id,
        label: ca.label,
        category: 'custom',
        imageSrc: ca.imageSrc,
        variant: 'ball',
        defaultColor: ca.defaultColor ?? 'blue',
      };
    }
    return map;
  }, [config.customAssets]);

  const appendExtraItemForMode = (
    prev: SortItDashboardConfig,
    mode: typeof pickerMode,
    assetId: string,
    label: string,
    targetKey: string,
  ): SortItDashboardConfig => {
    const newItem = {
      id: `custom-${mode}-${assetId}-${targetKey}-${Date.now().toString(36)}`,
      assetId,
      name: label,
      targetKey,
    };
    if (mode === 'color4') {
      if (prev.color.extraItems4.some((i) => i.assetId === assetId && i.targetKey === targetKey)) {
        return prev;
      }
      return { ...prev, color: { ...prev.color, extraItems4: [...prev.color.extraItems4, newItem] } };
    }
    if (mode === 'color6') {
      if (prev.color.extraItems6.some((i) => i.assetId === assetId && i.targetKey === targetKey)) {
        return prev;
      }
      return { ...prev, color: { ...prev.color, extraItems6: [...prev.color.extraItems6, newItem] } };
    }
    if (mode === 'shape') {
      if (prev.shape.extraItems.some((i) => i.assetId === assetId && i.targetKey === targetKey)) {
        return prev;
      }
      return { ...prev, shape: { ...prev.shape, extraItems: [...prev.shape.extraItems, newItem] } };
    }
    if (mode === 'habitat') {
      if (prev.habitat.extraItems.some((i) => i.assetId === assetId && i.targetKey === targetKey)) {
        return prev;
      }
      return { ...prev, habitat: { ...prev.habitat, extraItems: [...prev.habitat.extraItems, newItem] } };
    }
    return prev;
  };

  const handleAddAssetFromPicker = (entry: SortItAssetEntry, targetKey: string): void => {
    setConfig((prev) =>
      appendExtraItemForMode(prev, pickerMode, entry.id, entry.label, targetKey),
    );
  };

  const handleUploadCustomAsset = (
    asset: SortItCustomUploadedAsset,
    targetKey: string,
  ): void => {
    setConfig((prev) => {
      const nextCustomAssets = [asset, ...(prev.customAssets ?? [])].slice(0, 30);
      const withAsset = { ...prev, customAssets: nextCustomAssets };
      return appendExtraItemForMode(withAsset, pickerMode, asset.id, asset.label, targetKey);
    });
  };

  const handleDeleteCustomAsset = (assetId: string): void => {
    setConfig((prev) => ({
      ...prev,
      customAssets: (prev.customAssets ?? []).filter((a) => a.id !== assetId),
      color: {
        ...prev.color,
        extraItems4: prev.color.extraItems4.filter((i) => i.assetId !== assetId),
        extraItems6: prev.color.extraItems6.filter((i) => i.assetId !== assetId),
      },
      shape: {
        ...prev.shape,
        extraItems: prev.shape.extraItems.filter((i) => i.assetId !== assetId),
      },
      habitat: {
        ...prev.habitat,
        extraItems: prev.habitat.extraItems.filter((i) => i.assetId !== assetId),
      },
    }));
  };

  const toggleMathOperator = (op: MathOperator): void => {
    setConfig((prev) => {
      const exists = prev.math.operators.includes(op);
      if (exists && prev.math.operators.length <= 1) return prev;
      const nextOps = exists
        ? prev.math.operators.filter((item) => item !== op)
        : [...prev.math.operators, op];
      return { ...prev, math: { ...prev.math, operators: nextOps } };
    });
  };

  const computeCustomAnswer = (): number | null => {
    if (customOp === '+') return customLeft + customRight;
    if (customOp === '-') return customLeft > customRight ? customLeft - customRight : null;
    if (customOp === '×') return customLeft * customRight;
    if (customOp === '÷') {
      return customRight > 0 && customLeft % customRight === 0 ? customLeft / customRight : null;
    }
    return null;
  };

  const customPreviewAnswer = computeCustomAnswer();
  const maxAllowedAnswer = customOp === '×' || customOp === '÷' ? 100 : 10;
  const maxCustomLeft = customOp === '÷' ? 100 : 10;

  const handleAddCustomMathQuestion = (): void => {
    if (
      customPreviewAnswer === null ||
      customPreviewAnswer < 1 ||
      customPreviewAnswer > maxAllowedAnswer
    ) {
      return;
    }
    const fruitMeta =
      ADDITION_FRUITS.find((f) => f.name === customFruitName) ?? ADDITION_FRUITS[0];
    const parsedSlot =
      customSlotChoice === 'auto'
        ? null
        : Math.max(1, Math.min(config.math.questionLimit, Number(customSlotChoice) || 1));
    const tpl: TeacherAdditionQuestionTemplate = {
      id: `tq-${Date.now().toString(36)}`,
      operator: customOp,
      leftCount: customLeft,
      rightCount: customRight,
      fruitVariant: fruitMeta.variant,
      fruitName: fruitMeta.name,
      slotNumber: parsedSlot,
    };
    setConfig((prev) => {
      // Jika slot nomor soal yang dipilih sudah dipakai soal khusus lain, ganti posisinya dengan soal baru ini
      const filteredExisting =
        parsedSlot !== null
          ? prev.math.customQuestions.filter((item) => item.slotNumber !== parsedSlot)
          : prev.math.customQuestions;
      return {
        ...prev,
        math: {
          ...prev.math,
          customQuestions: [...filteredExisting, tpl],
        },
      };
    });
    if (parsedSlot !== null) {
      const nextNum = parsedSlot < config.math.questionLimit ? parsedSlot + 1 : 1;
      setCustomSlotChoice(String(nextNum));
    }
  };

  const allShapeTargets = useMemo<
    Array<PickerTargetOption & { silhouette: BuiltInShapeKind; isCustom?: boolean }>
  >(() => {
    const builtins = ALL_BUILTIN_SHAPE_BASKETS.map((b) => ({
      key: b.targetKey,
      label: b.label,
      badgeClass: b.badgeBgClass,
      silhouette: (b.shapeKind ?? 'star') as BuiltInShapeKind,
    }));
    const customs = config.shape.customShapes.map((cs) => {
      const colorMeta =
        CUSTOM_SHAPE_COLORS.find((c) => c.color === cs.color) ?? CUSTOM_SHAPE_COLORS[0];
      return {
        key: cs.key,
        label: cs.label,
        badgeClass: colorMeta.badgeClass,
        silhouette: cs.silhouette,
        isCustom: true,
      };
    });
    return [...builtins, ...customs];
  }, [config.shape.customShapes]);

  const MAX_ACTIVE_SHAPES = 4;

  const activeShapeTargets = useMemo(
    () =>
      allShapeTargets
        .filter((t) => config.shape.activeShapeKeys.includes(t.key))
        .slice(0, MAX_ACTIVE_SHAPES),
    [allShapeTargets, config.shape.activeShapeKeys],
  );

  const activeShapeKeySet = useMemo(
    () => new Set(activeShapeTargets.map((t) => t.key)),
    [activeShapeTargets],
  );

  const shapeItemCountByKey = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of SHAPE_POOL) {
      if (config.shape.selectedItemIds.includes(item.id)) {
        counts[item.targetKey] = (counts[item.targetKey] ?? 0) + 1;
      }
    }
    for (const extra of config.shape.extraItems) {
      counts[extra.targetKey] = (counts[extra.targetKey] ?? 0) + 1;
    }
    return counts;
  }, [config.shape.extraItems, config.shape.selectedItemIds]);

  const toggleActiveShapeRoom = (shapeKey: string): void => {
    setConfig((prev) => {
      const current = prev.shape.activeShapeKeys.slice(0, MAX_ACTIVE_SHAPES);
      const isChecked = current.includes(shapeKey);
      if (isChecked) {
        if (current.length <= 2) return prev;
        const nextKeys = current.filter((k) => k !== shapeKey);
        if (targetFilter === shapeKey) setTargetFilter('all');
        return {
          ...prev,
          shape: { ...prev.shape, activeShapeKeys: nextKeys },
        };
      }
      if (current.length >= MAX_ACTIVE_SHAPES) {
        return prev;
      }
      return {
        ...prev,
        shape: { ...prev.shape, activeShapeKeys: [...current, shapeKey] },
      };
    });
  };

  const handleAddCustomShapeRoom = (): void => {
    const trimmed = newShapeName.trim();
    if (!trimmed) return;
    const key = `custom-${trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString(36).slice(-4)}`;
    const newShape: SortItCustomShapeBasket = {
      key,
      label: trimmed,
      silhouette: newShapeSilhouette,
      color: newShapeColor,
    };
    const canAutoSelect = config.shape.activeShapeKeys.length < MAX_ACTIVE_SHAPES;
    setConfig((prev) => ({
      ...prev,
      shape: {
        ...prev.shape,
        customShapes: [...prev.shape.customShapes, newShape],
        activeShapeKeys: canAutoSelect
          ? [...prev.shape.activeShapeKeys, key]
          : prev.shape.activeShapeKeys,
      },
    }));
    setNewShapeName('');
    setShowCustomShapeForm(false);
    if (canAutoSelect) {
      setTargetFilter(key);
    } else {
      setStatusMsg({
        type: 'success',
        text: `Ruang bentuk "${trimmed}" ditambahkan. Lepas 1 centang bentuk yang aktif lalu centang "${trimmed}" (maksimal 4 bentuk).`,
      });
    }
  };

  const handleRemoveCustomShapeRoom = (shapeKey: string): void => {
    setConfig((prev) => {
      const remainingKeys = prev.shape.activeShapeKeys.filter((k) => k !== shapeKey);
      const safeKeys =
        remainingKeys.length >= 2
          ? remainingKeys
          : ['circle', 'triangle', 'square', 'star'].slice(0, 2);
      return {
        ...prev,
        shape: {
          ...prev.shape,
          customShapes: prev.shape.customShapes.filter((cs) => cs.key !== shapeKey),
          activeShapeKeys: safeKeys,
          extraItems: prev.shape.extraItems.filter((ex) => ex.targetKey !== shapeKey),
        },
      };
    });
    if (targetFilter === shapeKey) setTargetFilter('all');
  };

  const openShapePickerForTarget = (targetKey?: string): void => {
    setPickerDefaultTarget(targetKey ?? activeShapeTargets[0]?.key ?? 'circle');
    setPickerMode('shape');
  };

  const q = searchTerm.trim().toLowerCase();

  const activeFruitSet = useMemo(
    () =>
      config.math.selectedFruitNames.length > 0
        ? new Set(config.math.selectedFruitNames)
        : new Set(ADDITION_FRUITS.map((f) => f.name)),
    [config.math.selectedFruitNames],
  );

  const toggleFruitChoice = (fruitName: string): void => {
    setConfig((prev) => {
      const current =
        prev.math.selectedFruitNames.length > 0
          ? prev.math.selectedFruitNames
          : ADDITION_FRUITS.map((f) => f.name);
      const next = toggleIdInList(current, fruitName, 1);
      return { ...prev, math: { ...prev.math, selectedFruitNames: next } };
    });
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Header Editor */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Edit Soal: Kelompokkan Benda (Sort It!)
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
          <p className="text-sm text-slate-500 mt-1">
            Tinggal klik gambar untuk memilih benda, buah, hewan, dan tingkat kesulitan soal untuk akun{' '}
            <strong>{user?.fullName ?? 'Guru'}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleResetDefaults} disabled={isSaving}>
            <RotateCcw className="mr-1.5 h-4 w-4" />
            <span>Reset Bawaan</span>
          </Button>
          <Button variant="primary" size="md" onClick={handleSave} isLoading={isSaving}>
            <Save className="mr-1.5 h-4 w-4" />
            <span>Simpan Perubahan</span>
          </Button>
        </div>
      </div>

      {isDisabledForSchool && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-semibold text-amber-800">
          Game ini sedang dinonaktifkan oleh Administrator TIRTANUSA untuk sekolah Anda. Perubahan
          tetap tersimpan, tetapi game baru muncul di Game Center setelah diaktifkan kembali.
        </div>
      )}

      {statusMsg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
            statusMsg.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* 5 Tab Babak Game Sort It! */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {TAB_ITEMS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const badgeText =
            tab.id === 'color'
              ? `${activeColorSelectedIds.length + activeColorExtras.length} item`
              : tab.id === 'shape'
                ? `${config.shape.selectedItemIds.length + config.shape.extraItems.length} item`
                : tab.id === 'shadow'
                  ? `${config.shadow.selectedKeys.length} pasang`
                  : tab.id === 'habitat'
                    ? `${config.habitat.selectedItemIds.length + config.habitat.extraItems.length} item`
                    : `${config.math.operators.join(' ')} • ${config.math.hardRange}`;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`flex flex-col items-start gap-1.5 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                isActive
                  ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-indigo-300'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 border border-slate-200">
                  {badgeText}
                </span>
              </div>
              <div>
                <p className="text-sm font-black text-slate-900">{tab.label}</p>
                <p className="text-[11px] text-slate-500 line-clamp-1">{tab.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <Card className="py-12 text-center text-sm font-semibold text-slate-500">
          Memuat pengaturan soal Sort It!...
        </Card>
      ) : (
        <>
          {/* TAB 1: TEBAK WARNA */}
          {activeTab === 'color' && (
            <Card className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setColorSubTab(4);
                      setTargetFilter('all');
                    }}
                    className={`rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                      colorSubTab === 4
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Mode 4 Warna ({config.color.selectedItemIds4.length + config.color.extraItems4.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setColorSubTab(6);
                      setTargetFilter('all');
                    }}
                    className={`rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                      colorSubTab === 6
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Mode 6 Warna ({config.color.selectedItemIds6.length + config.color.extraItems6.length})
                  </button>

                  <label className="ml-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                    <span>Soal/giliran:</span>
                    <input
                      type="number"
                      min={colorSubTab === 4 ? 4 : 6}
                      max={16}
                      value={colorSubTab === 4 ? config.color.drawCount4 : config.color.drawCount6}
                      onChange={(e) => {
                        const val = Math.max(
                          colorSubTab === 4 ? 4 : 6,
                          Math.min(16, Number(e.target.value) || 8),
                        );
                        setConfig((prev) => ({
                          ...prev,
                          color:
                            colorSubTab === 4
                              ? { ...prev.color, drawCount4: val }
                              : { ...prev.color, drawCount6: val },
                        }));
                      }}
                      className="w-12 rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-center font-black text-slate-900"
                    />
                  </label>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPickerMode(colorSubTab === 4 ? 'color4' : 'color6')}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  <span>Tambah dari Semua Aset</span>
                </Button>
              </div>

              {/* Filter warna & cari */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTargetFilter('all')}
                    className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                      targetFilter === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Semua
                  </button>
                  {activeColorTargets.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setTargetFilter(t.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                        targetFilter === t.key
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${t.badgeClass}`} />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        color:
                          colorSubTab === 4
                            ? {
                                ...prev.color,
                                selectedItemIds4: COLOR_BASIC_POOL.map((i) => i.id),
                              }
                            : {
                                ...prev.color,
                                selectedItemIds6: COLOR_RAINBOW_POOL.map((i) => i.id),
                              },
                      }))
                    }
                    className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Centang Semua
                  </button>
                  <div className="relative w-48">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Cari benda..."
                      className="w-full rounded-xl border border-slate-200 py-1.5 pr-2.5 pl-8 text-xs focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Grid Kartu Klik */}
              <div className="grid min-h-[520px] content-start grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7">
                {activeColorExtras
                  .filter(
                    (extra) =>
                      (targetFilter === 'all' || extra.targetKey === targetFilter) &&
                      (!q || extra.name.toLowerCase().includes(q)),
                  )
                  .map((extra) => {
                    const asset = assetById[extra.assetId];
                    const targetMeta = activeColorTargets.find((t) => t.key === extra.targetKey);
                    if (!asset) return null;
                    return (
                      <SelectableVisualCard
                        key={extra.id}
                        imageSrc={asset.imageSrc}
                        name={extra.name}
                        targetLabel={targetMeta?.label ?? extra.targetKey}
                        targetColorClass={targetMeta?.badgeClass ?? 'bg-slate-400'}
                        selected
                        isExtra
                        onToggle={() => {}}
                        onRemoveExtra={() =>
                          setConfig((prev) => ({
                            ...prev,
                            color:
                              colorSubTab === 4
                                ? {
                                    ...prev.color,
                                    extraItems4: prev.color.extraItems4.filter(
                                      (i) => i.id !== extra.id,
                                    ),
                                  }
                                : {
                                    ...prev.color,
                                    extraItems6: prev.color.extraItems6.filter(
                                      (i) => i.id !== extra.id,
                                    ),
                                  },
                          }))
                        }
                      />
                    );
                  })}

                {activeColorPool
                  .filter(
                    (item) =>
                      (targetFilter === 'all' || item.targetKey === targetFilter) &&
                      (!q || item.name.toLowerCase().includes(q)),
                  )
                  .map((item) => {
                    const imgSrc = resolveCatalogImageForItem(item.variant, item.color, item.imageSrc);
                    const targetMeta = activeColorTargets.find((t) => t.key === item.targetKey);
                    const isSelected = activeColorSelectedIds.includes(item.id);
                    return (
                      <SelectableVisualCard
                        key={item.id}
                        imageSrc={imgSrc ?? ''}
                        name={item.name}
                        targetLabel={targetMeta?.label ?? item.targetKey}
                        targetColorClass={targetMeta?.badgeClass ?? 'bg-slate-400'}
                        selected={isSelected}
                        onToggle={() =>
                          setConfig((prev) => ({
                            ...prev,
                            color:
                              colorSubTab === 4
                                ? {
                                    ...prev.color,
                                    selectedItemIds4: toggleIdInList(
                                      prev.color.selectedItemIds4,
                                      item.id,
                                      4,
                                    ),
                                  }
                                : {
                                    ...prev.color,
                                    selectedItemIds6: toggleIdInList(
                                      prev.color.selectedItemIds6,
                                      item.id,
                                      6,
                                    ),
                                  },
                          }))
                        }
                      />
                    );
                  })}
              </div>
            </Card>
          )}

          {/* TAB 2: TEBAK BENTUK */}
          {activeTab === 'shape' && (
            <div className="space-y-4">
              {/* Step 1: Pilih & Tambah Ruang Bentuk */}
              <Card className="space-y-3.5">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-black text-slate-900">
                        1. Ruang Bentuk Target
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                          activeShapeTargets.length >= MAX_ACTIVE_SHAPES
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {activeShapeTargets.length} / {MAX_ACTIVE_SHAPES} Maksimal
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pilih minimal 2 dan maksimal 4 bentuk aktif (lepas salah satu centang jika ingin
                      mengganti dengan bentuk lain).
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowCustomShapeForm((prev) => !prev)}
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    <span>Tambah Ruang Bentuk Lain</span>
                  </Button>
                </div>

                {showCustomShapeForm && (
                  <div className="flex flex-wrap items-end gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3">
                    <div className="min-w-[180px] flex-1">
                      <label className="mb-1 block text-[11px] font-bold text-slate-700">
                        Nama Bentuk Baru
                      </label>
                      <input
                        type="text"
                        value={newShapeName}
                        onChange={(e) => setNewShapeName(e.target.value)}
                        placeholder="Contoh: Trapesium / Segi Lima"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-700">
                        Siluet Bayangan
                      </label>
                      <select
                        value={newShapeSilhouette}
                        onChange={(e) => setNewShapeSilhouette(e.target.value as BuiltInShapeKind)}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
                      >
                        {SILHOUETTE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-700">
                        Warna Kotak
                      </label>
                      <select
                        value={newShapeColor}
                        onChange={(e) => setNewShapeColor(e.target.value as SortColor)}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
                      >
                        {CUSTOM_SHAPE_COLORS.map((c) => (
                          <option key={c.color} value={c.color}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      size="sm"
                      onClick={handleAddCustomShapeRoom}
                      disabled={!newShapeName.trim()}
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      <span>Buat Ruang Bentuk</span>
                    </Button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-4">
                  {allShapeTargets.map((shapeMeta) => {
                    const isChecked = activeShapeKeySet.has(shapeMeta.key);
                    const isMaxReached = !isChecked && activeShapeTargets.length >= MAX_ACTIVE_SHAPES;
                    const countInShape = shapeItemCountByKey[shapeMeta.key] ?? 0;
                    return (
                      <div
                        key={shapeMeta.key}
                        role="button"
                        tabIndex={0}
                        aria-disabled={isMaxReached}
                        onClick={() => toggleActiveShapeRoom(shapeMeta.key)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleActiveShapeRoom(shapeMeta.key);
                          }
                        }}
                        title={
                          isMaxReached
                            ? 'Maksimal 4 bentuk aktif. Lepas 1 centang lain untuk memilih bentuk ini.'
                            : undefined
                        }
                        className={`relative flex items-center gap-3 rounded-2xl border-2 p-3 transition-all select-none ${
                          isChecked
                            ? 'cursor-pointer border-indigo-500 bg-indigo-50/50 shadow-xs ring-2 ring-indigo-100'
                            : isMaxReached
                              ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-45'
                              : 'cursor-pointer border-slate-200 bg-white opacity-70 hover:opacity-100'
                        }`}
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                          <svg viewBox="0 0 48 48" className="h-8 w-8">
                            {renderMiniShapeSvg(shapeMeta.silhouette)}
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${shapeMeta.badgeClass}`} />
                            <p className="truncate text-xs font-black text-slate-900">
                              {shapeMeta.label}
                            </p>
                          </div>
                          <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                            {countInShape} gambar aktif
                          </p>
                          {isChecked && countInShape === 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openShapePickerForTarget(shapeMeta.key);
                              }}
                              className="mt-1 inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 hover:bg-amber-200 cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Pilih Gambar</span>
                            </button>
                          )}
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${
                            isChecked
                              ? 'bg-indigo-600'
                              : 'border border-slate-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        {shapeMeta.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveCustomShapeRoom(shapeMeta.key);
                            }}
                            className="absolute -top-2 -right-2 rounded-full border border-rose-200 bg-white p-1 text-rose-500 shadow-xs hover:bg-rose-50 cursor-pointer"
                            title="Hapus ruang bentuk buatan"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Step 2: Gambar / Benda yang Keluar di Bentuk Terpilih */}
              <Card className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-black text-slate-900 mr-1">
                      2. Gambar yang Keluar:
                    </h2>
                    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                      <span>Soal/giliran:</span>
                      <input
                        type="number"
                        min={2}
                        max={16}
                        value={config.shape.drawCount}
                        onChange={(e) => {
                          const val = Math.max(2, Math.min(16, Number(e.target.value) || 8));
                          setConfig((prev) => ({
                            ...prev,
                            shape: { ...prev.shape, drawCount: val },
                          }));
                        }}
                        className="w-12 rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-center font-black text-slate-900"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          shape: {
                            ...prev.shape,
                            selectedItemIds: SHAPE_POOL.filter((i) =>
                              activeShapeKeySet.has(i.targetKey),
                            ).map((i) => i.id),
                          },
                        }))
                      }
                      className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer px-2"
                    >
                      Centang Semua
                    </button>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      openShapePickerForTarget(
                        targetFilter !== 'all' ? targetFilter : activeShapeTargets[0]?.key,
                      )
                    }
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    <span>Tambah Gambar dari Semua Aset</span>
                  </Button>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTargetFilter('all')}
                      className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                        targetFilter === 'all'
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Semua Bentuk Aktif
                    </button>
                    {activeShapeTargets.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => setTargetFilter(t.key)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                          targetFilter === t.key
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <span className={`h-2.5 w-2.5 rounded-full ${t.badgeClass}`} />
                        <span>{t.label}</span>
                        <span className="opacity-70">({shapeItemCountByKey[t.key] ?? 0})</span>
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-52">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Cari benda bentuk..."
                      className="w-full rounded-xl border border-slate-200 py-1.5 pr-2.5 pl-8 text-xs focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid min-h-[280px] content-start grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7">
                  {config.shape.extraItems
                    .filter(
                      (extra) =>
                        activeShapeKeySet.has(extra.targetKey) &&
                        (targetFilter === 'all' || extra.targetKey === targetFilter) &&
                        (!q || extra.name.toLowerCase().includes(q)),
                    )
                    .map((extra) => {
                      const asset = assetById[extra.assetId];
                      const targetMeta = allShapeTargets.find((t) => t.key === extra.targetKey);
                      if (!asset) return null;
                      return (
                        <SelectableVisualCard
                          key={extra.id}
                          imageSrc={asset.imageSrc}
                          name={extra.name}
                          targetLabel={targetMeta?.label ?? extra.targetKey}
                          targetColorClass={targetMeta?.badgeClass ?? 'bg-slate-400'}
                          selected
                          isExtra
                          onToggle={() => {}}
                          onRemoveExtra={() =>
                            setConfig((prev) => ({
                              ...prev,
                              shape: {
                                ...prev.shape,
                                extraItems: prev.shape.extraItems.filter((i) => i.id !== extra.id),
                              },
                            }))
                          }
                        />
                      );
                    })}

                  {SHAPE_POOL.filter(
                    (item) =>
                      activeShapeKeySet.has(item.targetKey) &&
                      (targetFilter === 'all' || item.targetKey === targetFilter) &&
                      (!q || item.name.toLowerCase().includes(q)),
                  ).map((item) => {
                    const targetMeta = allShapeTargets.find((t) => t.key === item.targetKey);
                    return (
                      <SelectableVisualCard
                        key={item.id}
                        imageSrc={item.imageSrc ?? ''}
                        name={item.name}
                        targetLabel={targetMeta?.label ?? item.targetKey}
                        targetColorClass={targetMeta?.badgeClass ?? 'bg-slate-400'}
                        selected={config.shape.selectedItemIds.includes(item.id)}
                        onToggle={() =>
                          setConfig((prev) => ({
                            ...prev,
                            shape: {
                              ...prev.shape,
                              selectedItemIds: toggleIdInList(prev.shape.selectedItemIds, item.id, 1),
                            },
                          }))
                        }
                      />
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* TAB 3: TEBAK BAYANGAN */}
          {activeTab === 'shadow' && (
            <Card className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                    <span>Bayangan/giliran:</span>
                    <input
                      type="number"
                      min={3}
                      max={8}
                      value={config.shadow.drawCount}
                      onChange={(e) => {
                        const val = Math.max(3, Math.min(8, Number(e.target.value) || 6));
                        setConfig((prev) => ({
                          ...prev,
                          shadow: { ...prev.shadow, drawCount: val },
                        }));
                      }}
                      className="w-12 rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-center font-black text-slate-900"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        shadow: {
                          ...prev.shadow,
                          selectedKeys: SHADOW_PAIRS.map((p) => p.key),
                        },
                      }))
                    }
                    className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Centang Semua ({SHADOW_PAIRS.length})
                  </button>
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari bayangan..."
                    className="w-full rounded-xl border border-slate-200 py-1.5 pr-2.5 pl-8 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid min-h-[340px] content-start grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
                {SHADOW_PAIRS.filter((p) => !q || p.name.toLowerCase().includes(q)).map((pair) => {
                  const selected = config.shadow.selectedKeys.includes(pair.key);
                  return (
                    <button
                      key={pair.key}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          shadow: {
                            ...prev.shadow,
                            selectedKeys: toggleIdInList(prev.shadow.selectedKeys, pair.key, 4),
                          },
                        }))
                      }
                      className={`relative flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 text-center transition cursor-pointer ${
                        selected
                          ? 'border-indigo-500 bg-indigo-50/45 ring-2 ring-indigo-100'
                          : 'border-slate-200 bg-white opacity-60 hover:opacity-100'
                      }`}
                    >
                      <span
                        className={`absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full text-white ${
                          selected ? 'bg-indigo-600' : 'border border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <div className="flex items-center gap-1.5 pt-1">
                        <img src={pair.colorSrc} alt={pair.name} className="h-10 w-10 object-contain" />
                        <img
                          src={pair.shadowSrc}
                          alt=""
                          className="h-9 w-9 object-contain opacity-75"
                        />
                      </div>
                      <span className="line-clamp-1 text-xs font-bold text-slate-800">{pair.name}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          )}

          {/* TAB 4: TEBAK TEMPAT / HABITAT */}
          {activeTab === 'habitat' && (
            <Card className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                    <span>Jumlah soal/giliran:</span>
                    <input
                      type="number"
                      min={3}
                      max={12}
                      value={config.habitat.drawCount}
                      onChange={(e) => {
                        const val = Math.max(3, Math.min(12, Number(e.target.value) || 9));
                        setConfig((prev) => ({
                          ...prev,
                          habitat: { ...prev.habitat, drawCount: val },
                        }));
                      }}
                      className="w-12 rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-center font-black text-slate-900"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        habitat: {
                          ...prev.habitat,
                          selectedItemIds: HABITAT_POOL.map((i) => i.id),
                        },
                      }))
                    }
                    className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer px-2"
                  >
                    Centang Semua Bawaan
                  </button>
                </div>

                <Button size="sm" variant="outline" onClick={() => setPickerMode('habitat')}>
                  <Plus className="mr-1.5 h-4 w-4" />
                  <span>Tambah Hewan/Benda dari Semua Aset</span>
                </Button>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTargetFilter('all')}
                    className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                      targetFilter === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Semua
                  </button>
                  {HABITAT_TARGETS.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setTargetFilter(t.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                        targetFilter === t.key
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${t.badgeClass}`} />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-52">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari hewan / benda..."
                    className="w-full rounded-xl border border-slate-200 py-1.5 pr-2.5 pl-8 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid min-h-[260px] content-start grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6">
                {config.habitat.extraItems
                  .filter(
                    (extra) =>
                      (targetFilter === 'all' || extra.targetKey === targetFilter) &&
                      (!q || extra.name.toLowerCase().includes(q)),
                  )
                  .map((extra) => {
                    const asset = assetById[extra.assetId];
                    const targetMeta = HABITAT_TARGETS.find((t) => t.key === extra.targetKey);
                    if (!asset) return null;
                    return (
                      <SelectableVisualCard
                        key={extra.id}
                        imageSrc={asset.imageSrc}
                        name={extra.name}
                        targetLabel={targetMeta?.label ?? extra.targetKey}
                        targetColorClass={targetMeta?.badgeClass ?? 'bg-slate-400'}
                        selected
                        isExtra
                        onToggle={() => {}}
                        onRemoveExtra={() =>
                          setConfig((prev) => ({
                            ...prev,
                            habitat: {
                              ...prev.habitat,
                              extraItems: prev.habitat.extraItems.filter((i) => i.id !== extra.id),
                            },
                          }))
                        }
                      />
                    );
                  })}

                {HABITAT_POOL.filter(
                  (item) =>
                    (targetFilter === 'all' || item.targetKey === targetFilter) &&
                    (!q || item.name.toLowerCase().includes(q)),
                ).map((item) => {
                  const imgSrc = resolveCatalogImageForItem(item.variant, item.color, item.imageSrc);
                  const targetMeta = HABITAT_TARGETS.find((t) => t.key === item.targetKey);
                  return (
                    <SelectableVisualCard
                      key={item.id}
                      imageSrc={imgSrc ?? ''}
                      name={item.name}
                      targetLabel={targetMeta?.label ?? item.targetKey}
                      targetColorClass={targetMeta?.badgeClass ?? 'bg-slate-400'}
                      selected={config.habitat.selectedItemIds.includes(item.id)}
                      onToggle={() =>
                        setConfig((prev) => ({
                          ...prev,
                          habitat: {
                            ...prev.habitat,
                            selectedItemIds: toggleIdInList(
                              prev.habitat.selectedItemIds,
                              item.id,
                              3,
                            ),
                          },
                        }))
                      }
                    />
                  );
                })}
              </div>
            </Card>
          )}

          {/* TAB 5: BERHITUNG BUAH (+, −, ×, ÷ & 1–5 / 5–10) */}
          {activeTab === 'math' && (
            <div className="space-y-4">
              <Card className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-black text-slate-900">
                      1. Pilih Operasi & Tingkat Kesulitan
                    </h2>
                    <p className="text-xs text-slate-500">
                      Aktifkan satu atau lebih operasi (Penjumlahan, Pengurangan, Perkalian, Pembagian).
                    </p>
                  </div>
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                    <span>Soal/giliran:</span>
                    <input
                      type="number"
                      min={3}
                      max={12}
                      value={config.math.questionLimit}
                      onChange={(e) => {
                        const val = Math.max(3, Math.min(12, Number(e.target.value) || 6));
                        setConfig((prev) => ({
                          ...prev,
                          math: { ...prev.math, questionLimit: val },
                        }));
                      }}
                      className="w-12 rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-center font-black text-slate-900"
                    />
                  </label>
                </div>

                {/* Tombol Operasi (+, -, ×, ÷) */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {MATH_OPERATORS.map((item) => {
                    const active = config.math.operators.includes(item.op);
                    return (
                      <button
                        key={item.op}
                        type="button"
                        onClick={() => toggleMathOperator(item.op)}
                        className={`relative flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                          active
                            ? `${item.colorClass} shadow-xs`
                            : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-lg font-black shadow-xs">
                            {item.op}
                          </span>
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full text-white ${
                              active ? 'bg-slate-900' : 'border border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        </div>
                        <p className="text-sm font-black mt-1">{item.label}</p>
                        <p className="text-[11px] font-semibold opacity-75">Contoh: {item.example}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Tingkat Kesulitan Rentang Angka */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <p className="text-xs font-bold text-slate-700 mb-2">
                    Rentang Maksimal Kartu Kedua (Kartu 1 selalu 1–5 untuk pemula):
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          math: { ...prev.math, hardRange: '1-10' },
                        }))
                      }
                      className={`rounded-xl border-2 px-4 py-2 text-xs font-black transition cursor-pointer ${
                        config.math.hardRange === '1-10'
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      1 – 10 (Campuran Penuh)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          math: { ...prev.math, hardRange: '5-10' },
                        }))
                      }
                      className={`rounded-xl border-2 px-4 py-2 text-xs font-black transition cursor-pointer ${
                        config.math.hardRange === '5-10'
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      5 – 10 (Cocok Perkalian & Pembagian Lanjut)
                    </button>
                  </div>
                </div>
              </Card>

              {/* 2. Pilih Buah yang Muncul (Klik-klik Gambar) */}
              <Card className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-black text-slate-900">
                      2. Pilih Buah yang Muncul ({activeFruitSet.size} / {ADDITION_FRUITS.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Klik gambar buah untuk mengaktifkan/menonaktifkannya pada soal berhitung.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          math: { ...prev.math, selectedFruitNames: [] },
                        }))
                      }
                      className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                    >
                      Pilih Semua
                    </button>
                    <div className="relative w-44">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Cari buah..."
                        className="w-full rounded-xl border border-slate-200 py-1.5 pr-2.5 pl-8 text-xs focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                  {ADDITION_FRUITS.filter((f) => !q || f.name.toLowerCase().includes(q)).map(
                    (fruit) => {
                      const active = activeFruitSet.has(fruit.name);
                      return (
                        <button
                          key={fruit.name}
                          type="button"
                          onClick={() => toggleFruitChoice(fruit.name)}
                          className={`relative flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-center transition cursor-pointer ${
                            active
                              ? 'border-indigo-500 bg-indigo-50/45 ring-2 ring-indigo-100'
                              : 'border-slate-200 bg-white opacity-55 hover:opacity-100'
                          }`}
                        >
                          <span
                            className={`absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-white ${
                              active ? 'bg-indigo-600' : 'border border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" />
                          </span>
                          <img
                            src={fruit.imageSrc}
                            alt={fruit.name}
                            className="h-11 w-11 object-contain"
                            loading="lazy"
                          />
                          <span className="line-clamp-1 text-[11px] font-bold text-slate-800">
                            {fruit.name}
                          </span>
                        </button>
                      );
                    },
                  )}
                </div>
              </Card>

              {/* 3. Buat Soal Pilihan Sendiri (Opsional) */}
              <Card className="space-y-3">
                <div>
                  <h2 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>3. Buat Soal Pilihan Sendiri (Opsional — Boleh Dikosongkan)</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tidak wajib diisi. Jika diisi, soal pilihan guru dimunculkan di awal lalu sisa
                    soal ronde berikutnya dibuat acak. Untuk + / − maksimal hasil 1–10; untuk × / ÷
                    bisa sampai 100.
                  </p>
                </div>

                <div className="flex flex-wrap items-end gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Angka 1</label>
                    <input
                      type="number"
                      min={1}
                      max={maxCustomLeft}
                      value={customLeft}
                      onChange={(e) =>
                        setCustomLeft(
                          Math.max(1, Math.min(maxCustomLeft, Number(e.target.value) || 1)),
                        )
                      }
                      className="w-16 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-black text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Operasi</label>
                    <select
                      value={customOp}
                      onChange={(e) => {
                        const nextOp = e.target.value as MathOperator;
                        setCustomOp(nextOp);
                        if (nextOp !== '÷' && customLeft > 10) {
                          setCustomLeft(10);
                        }
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-black"
                    >
                      <option value="+">+</option>
                      <option value="-">−</option>
                      <option value="×">×</option>
                      <option value="÷">÷</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Angka 2</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={customRight}
                      onChange={(e) => setCustomRight(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                      className="w-16 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-black text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Buah</label>
                    <select
                      value={customFruitName}
                      onChange={(e) => setCustomFruitName(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold"
                    >
                      {ADDITION_FRUITS.map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Muncul di Soal
                    </label>
                    <select
                      value={customSlotChoice}
                      onChange={(e) => setCustomSlotChoice(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-indigo-700"
                    >
                      {Array.from({ length: config.math.questionLimit }, (_, idx) => idx + 1).map(
                        (num) => (
                          <option key={num} value={String(num)}>
                            Soal No. {num}
                          </option>
                        ),
                      )}
                      <option value="auto">Otomatis / Acak</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-xl bg-white px-3 py-1.5 text-sm font-black border border-slate-200">
                      ={' '}
                      {customPreviewAnswer !== null && customPreviewAnswer <= maxAllowedAnswer ? (
                        <span className="text-emerald-600">{customPreviewAnswer}</span>
                      ) : (
                        <span className="text-rose-500 text-xs">
                          Harus bulat 1–{maxAllowedAnswer}
                        </span>
                      )}
                    </span>
                    <Button
                      size="sm"
                      onClick={handleAddCustomMathQuestion}
                      disabled={
                        customPreviewAnswer === null || customPreviewAnswer > maxAllowedAnswer
                      }
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      <span>Tambah Soal</span>
                    </Button>
                  </div>
                </div>

                {config.math.customQuestions.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {config.math.customQuestions.map((tpl) => {
                      const fruit =
                        (tpl.fruitName
                          ? ADDITION_FRUITS.find((f) => f.name === tpl.fruitName)
                          : undefined) ??
                        (tpl.fruitVariant
                          ? ADDITION_FRUITS.find((f) => f.variant === tpl.fruitVariant)
                          : undefined) ??
                        ADDITION_FRUITS[0];
                      const op = tpl.operator ?? '+';
                      return (
                        <div
                          key={tpl.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img src={fruit.imageSrc} alt={fruit.name} className="h-8 w-8 shrink-0 object-contain" />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-slate-800">
                                {tpl.leftCount} {op} {tpl.rightCount} ({fruit.name})
                              </div>
                              <select
                                value={tpl.slotNumber ? String(tpl.slotNumber) : 'auto'}
                                onChange={(e) => {
                                  const nextSlot =
                                    e.target.value === 'auto' ? null : Number(e.target.value);
                                  setConfig((prev) => ({
                                    ...prev,
                                    math: {
                                      ...prev.math,
                                      customQuestions: prev.math.customQuestions.map((item) => {
                                        if (item.id === tpl.id) {
                                          return { ...item, slotNumber: nextSlot };
                                        }
                                        // Kosongkan slot lama jika nomor target dipindahkan ke soal ini
                                        if (nextSlot !== null && item.slotNumber === nextSlot) {
                                          return { ...item, slotNumber: null };
                                        }
                                        return item;
                                      }),
                                    },
                                  }));
                                }}
                                aria-label="Posisi nomor soal"
                                className="mt-0.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 cursor-pointer"
                              >
                                {Array.from(
                                  { length: config.math.questionLimit },
                                  (_, idx) => idx + 1,
                                ).map((num) => (
                                  <option key={num} value={String(num)}>
                                    Soal No. {num}
                                  </option>
                                ))}
                                <option value="auto">Otomatis / Acak</option>
                              </select>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({
                                ...prev,
                                math: {
                                  ...prev.math,
                                  customQuestions: prev.math.customQuestions.filter(
                                    (item) => item.id !== tpl.id,
                                  ),
                                },
                              }))
                            }
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="Hapus soal"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
                {config.math.customQuestions.length > 0 && (
                  <p className="text-[11px] font-medium text-slate-500">
                    Catatan: Soal custom akan muncul saat operasi hitungnya cocok (mis. soal{' '}
                    <span className="font-bold text-slate-700">×</span> muncul di Perkalian,{' '}
                    <span className="font-bold text-slate-700">+</span> di Penjumlahan), dan jangan
                    lupa klik <span className="font-bold text-indigo-700">Simpan Perubahan</span>.
                  </p>
                )}
              </Card>
            </div>
          )}
        </>
      )}

      {hasUnsavedChanges && (
        <div className="sticky bottom-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/95 px-4 py-3 shadow-lg backdrop-blur-sm">
          <div>
            <p className="text-sm font-bold text-amber-950">
              Ada perubahan soal yang belum disimpan
            </p>
            <p className="text-xs text-amber-800">
              Klik Simpan Perubahan agar soal dan posisi nomor baru langsung muncul di game Sort It!.
            </p>
          </div>
          <Button size="sm" onClick={handleSave} disabled={isSaving}>
            <Save className="mr-1.5 h-4 w-4" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </Button>
        </div>
      )}

      {/* Modal Pilih dari Bank Semua Aset */}
      <SortItAssetPickerModal
        key={pickerMode ? `${pickerMode}-${pickerDefaultTarget ?? ''}` : 'picker-closed'}
        isOpen={pickerMode !== null}
        title={
          pickerMode === 'color4'
            ? 'Tambah Aset ke Tebak 4 Warna'
            : pickerMode === 'color6'
              ? 'Tambah Aset ke Tebak 6 Warna'
              : pickerMode === 'shape'
                ? 'Tambah Aset ke Tebak Bentuk'
                : 'Tambah Aset ke Tebak Tempat'
        }
        targetOptions={
          pickerMode === 'color4'
            ? COLOR_TARGETS_4
            : pickerMode === 'color6'
              ? COLOR_TARGETS_6
              : pickerMode === 'shape'
                ? activeShapeTargets
                : HABITAT_TARGETS
        }
        defaultTargetKey={
          pickerMode === 'shape'
            ? (pickerDefaultTarget ?? activeShapeTargets[0]?.key ?? 'circle')
            : pickerMode === 'habitat'
              ? 'land'
              : 'red'
        }
        addedAssetKeys={addedPickerKeys}
        customAssets={config.customAssets ?? []}
        onUploadAsset={handleUploadCustomAsset}
        onDeleteCustomAsset={handleDeleteCustomAsset}
        onAddAsset={handleAddAssetFromPicker}
        onClose={() => {
          setPickerMode(null);
          setPickerDefaultTarget(null);
        }}
      />
    </div>
  );
};
