import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export interface FilterSelectOption {
  value: string;
  label: string;
  subLabel?: string;
}

interface ReportFilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: FilterSelectOption[];
  allLabel: string;
  ariaLabel: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const ReportFilterSelect: React.FC<ReportFilterSelectProps> = ({
  value,
  onChange,
  options,
  allLabel,
  ariaLabel,
  searchable = false,
  searchPlaceholder = 'Cari...',
  icon,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.subLabel ? opt.subLabel.toLowerCase().includes(q) : false),
    );
  }, [options, query, searchable]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) setQuery('');
      return next;
    });
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        className={`w-full inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-full border text-xs font-bold transition cursor-pointer shadow-2xs ${
          value
            ? 'bg-[#0e465a] text-white border-[#0e465a]'
            : 'bg-[#f4f9fc] text-[#0e465a] border-[#c8deec] hover:bg-[#e8f3fa]'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          {icon && <span className="shrink-0 opacity-85">{icon}</span>}
          <span className="truncate">{selected ? selected.label : allLabel}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl bg-white border border-[#c8deec] shadow-[0_18px_40px_-14px_rgba(14,70,90,0.28)] overflow-hidden">
          {searchable && (
            <div className="p-2 border-b border-slate-100 bg-[#f6fafd]">
              <div className="flex items-center gap-2 rounded-xl bg-white border border-[#d6e5ef] px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-[#0284c7]">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full bg-transparent text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Hapus pencarian"
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto py-1 divide-y divide-slate-50">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className={`w-full px-3.5 py-2 text-left text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                !value
                  ? 'bg-[#e7f3fa] text-[#0e465a]'
                  : 'text-slate-700 hover:bg-[#f4f9fc]'
              }`}
            >
              <span>{allLabel}</span>
              {!value && <Check className="w-3.5 h-3.5 text-[#0e465a] shrink-0" />}
            </button>

            {filteredOptions.length === 0 ? (
              <p className="px-3.5 py-4 text-center text-xs font-medium text-slate-400">
                Tidak ditemukan.
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#e7f3fa] text-[#0e465a] font-extrabold'
                        : 'text-slate-700 font-semibold hover:bg-[#f4f9fc]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate">{opt.label}</p>
                      {opt.subLabel && (
                        <p className="text-[10px] font-medium text-slate-400 truncate">
                          {opt.subLabel}
                        </p>
                      )}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#0e465a] shrink-0" />}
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
