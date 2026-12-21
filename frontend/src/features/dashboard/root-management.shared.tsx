import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, Search, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export interface SchoolSummary {
  id: string;
  code: string;
  name: string;
  stage: 'TK' | 'SD' | 'SMP';
}

export interface RootClassItem {
  id: string;
  schoolId: string;
  name: string;
  level: string;
  school?: SchoolSummary;
  _count?: { students: number };
}

export interface RootStudentItem {
  id: string;
  schoolId: string;
  classId: string | null;
  fullName: string;
  nickname: string | null;
  studentNumber: string | null;
  school?: SchoolSummary;
  class?: { id: string; name: string; level: string } | null;
}

export const ALL_CLASS_LEVELS = [
  'PAUD',
  'TK A',
  'TK B',
  'Kelas 1',
  'Kelas 2',
  'Kelas 3',
  'Kelas 4',
  'Kelas 5',
  'Kelas 6',
  'Kelas 7',
  'Kelas 8',
  'Kelas 9',
] as const;

export function getLevelOptionsByStage(stage?: 'TK' | 'SD' | 'SMP'): string[] {
  if (stage === 'TK') return ['PAUD', 'TK A', 'TK B'];
  if (stage === 'SD') return ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'];
  if (stage === 'SMP') return ['Kelas 7', 'Kelas 8', 'Kelas 9'];
  return [...ALL_CLASS_LEVELS];
}

export function getStageLabelFromLevel(
  level?: string | null,
  schoolStage?: 'TK' | 'SD' | 'SMP',
): 'TK/PAUD' | 'SD' | 'SMP' {
  const normalized = (level ?? '').trim().toLowerCase();
  if (normalized === 'paud' || normalized.startsWith('tk')) {
    return 'TK/PAUD';
  }
  const match = normalized.match(/kelas\s*(\d+)/);
  if (match) {
    const grade = Number(match[1]);
    if (grade >= 1 && grade <= 6) return 'SD';
    if (grade >= 7 && grade <= 9) return 'SMP';
  }
  if (schoolStage === 'SD') return 'SD';
  if (schoolStage === 'SMP') return 'SMP';
  return 'TK/PAUD';
}

export function getLevelOrderIndex(level?: string | null): number {
  if (!level) return 999;
  const idx = ALL_CLASS_LEVELS.findIndex(
    (item) => item.toLowerCase() === level.trim().toLowerCase(),
  );
  return idx >= 0 ? idx : 999;
}

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

interface SearchableSchoolDropdownProps {
  schools: SchoolSummary[];
  value: string;
  onChange: (schoolId: string) => void;
  placeholder?: string;
}

export const SearchableSchoolDropdown: React.FC<SearchableSchoolDropdownProps> = ({
  schools,
  value,
  onChange,
  placeholder = '-- Pilih Sekolah --',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 250);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedSchool = schools.find((s) => s.id === value) ?? null;

  const filteredSchools = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return schools;
    return schools.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.stage.toLowerCase().includes(q),
    );
  }, [schools, debouncedQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-left text-sm font-semibold text-slate-800 flex items-center justify-between gap-2 hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
      >
        <span className="truncate">
          {selectedSchool
            ? `${selectedSchool.name} (${selectedSchool.stage} • ${selectedSchool.code})`
            : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1.5 w-full rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau kode sekolah..."
              className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="max-h-52 overflow-y-auto divide-y divide-slate-50">
            {filteredSchools.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-500 font-medium">
                Sekolah tidak ditemukan.
              </div>
            ) : (
              filteredSchools.map((school) => {
                const isSelected = school.id === value;
                return (
                  <button
                    key={school.id}
                    type="button"
                    onClick={() => {
                      onChange(school.id);
                      setIsOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 text-left text-xs font-semibold flex items-center justify-between gap-2 hover:bg-indigo-50 transition cursor-pointer ${
                      isSelected ? 'bg-indigo-50/70 text-indigo-800' : 'text-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{school.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{school.code}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge variant="primary">{school.stage}</Badge>
                      {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface DeleteConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  title,
  description,
  isDeleting = false,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 text-center space-y-4"
      >
        <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-black text-slate-900">{title}</h3>
          <p className="text-sm text-slate-600 mt-1">{description}</p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button type="button" variant="outline" size="md" onClick={onCancel} disabled={isDeleting}>
            BATAL
          </Button>
          <Button
            type="button"
            variant="danger"
            size="md"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Menghapus...' : 'IYA'}
          </Button>
        </div>
      </div>
    </div>
  );
};
