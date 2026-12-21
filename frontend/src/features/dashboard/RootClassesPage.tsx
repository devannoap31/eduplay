import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';
import {
  ALL_CLASS_LEVELS,
  DeleteConfirmModal,
  getLevelOptionsByStage,
  getLevelOrderIndex,
  getStageLabelFromLevel,
  RootClassItem,
  SchoolSummary,
  SearchableSchoolDropdown,
  useDebouncedValue,
} from './root-management.shared';

type ClassSortOption = 'name-asc' | 'name-desc' | 'school-asc' | 'level-asc';

export const RootClassesPage: React.FC = () => {
  const { user } = useAuthStore();
  const isRoot = Boolean(user?.roles.includes('ROOT'));
  const adminSchoolStage = user?.schoolContext?.schoolStage;
  const adminSchoolName = user?.schoolContext?.schoolName;

  const [classes, setClasses] = useState<RootClassItem[]>([]);
  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters, Search (debounced), Sort
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [filterSchoolId, setFilterSchoolId] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [sortBy, setSortBy] = useState<ClassSortOption>('level-asc');

  // Add / Edit Modal state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<RootClassItem | null>(null);
  const [formName, setFormName] = useState('');
  const [formSchoolId, setFormSchoolId] = useState('');
  const [formLevel, setFormLevel] = useState('');
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Delete confirmation modal
  const [deletingClass, setDeletingClass] = useState<RootClassItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const classList = (await apiClient.get('/classes')) as RootClassItem[];
      setClasses(classList);

      if (isRoot) {
        const schoolList = (await apiClient.get('/schools')) as SchoolSummary[];
        setSchools(schoolList);
        if (!formSchoolId && schoolList.length > 0) {
          const firstSchool = schoolList[0];
          setFormSchoolId(firstSchool.id);
          setFormLevel(getLevelOptionsByStage(firstSchool.stage)[0] ?? 'TK A');
        }
      } else {
        const allowed = getLevelOptionsByStage(adminSchoolStage);
        if (!formLevel && allowed.length > 0) {
          setFormLevel(allowed[0]);
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar kelas'));
    } finally {
      setLoading(false);
    }
  }, [adminSchoolStage, formLevel, formSchoolId, isRoot]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // ESC closes Add/Edit modal
  useEffect(() => {
    if (!isFormModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFormModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFormModalOpen]);

  const selectedFormSchool = useMemo(
    () => (isRoot ? schools.find((s) => s.id === formSchoolId) ?? null : null),
    [isRoot, schools, formSchoolId],
  );

  const availableFormLevels = useMemo(
    () => getLevelOptionsByStage(isRoot ? selectedFormSchool?.stage : adminSchoolStage),
    [adminSchoolStage, isRoot, selectedFormSchool?.stage],
  );

  const filterLevelOptions = useMemo(
    () => (isRoot ? [...ALL_CLASS_LEVELS] : getLevelOptionsByStage(adminSchoolStage)),
    [adminSchoolStage, isRoot],
  );

  const handleFormSchoolChange = (nextSchoolId: string) => {
    setFormSchoolId(nextSchoolId);
    const nextSchool = schools.find((s) => s.id === nextSchoolId);
    const nextLevels = getLevelOptionsByStage(nextSchool?.stage);
    if (!nextLevels.includes(formLevel)) {
      setFormLevel(nextLevels[0] ?? '');
    }
  };

  const openCreateModal = () => {
    setEditingClass(null);
    setFormName('');
    setFormError(null);
    setFormSuccess(null);
    if (isRoot) {
      if (schools.length > 0 && !formSchoolId) {
        const s = schools[0];
        setFormSchoolId(s.id);
        setFormLevel(getLevelOptionsByStage(s.stage)[0] ?? 'TK A');
      } else if (selectedFormSchool && !availableFormLevels.includes(formLevel)) {
        setFormLevel(availableFormLevels[0] ?? '');
      }
    } else if (!availableFormLevels.includes(formLevel)) {
      setFormLevel(availableFormLevels[0] ?? '');
    }
    setIsFormModalOpen(true);
  };

  const openEditModal = (cls: RootClassItem) => {
    setEditingClass(cls);
    setFormName(cls.name);
    setFormSchoolId(cls.schoolId);
    setFormLevel(cls.level);
    setFormError(null);
    setFormSuccess(null);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRoot && !formSchoolId) {
      setFormError('Pilih sekolah terlebih dahulu.');
      return;
    }
    if (!formLevel) {
      setFormError('Pilih jenjang kelas terlebih dahulu.');
      return;
    }

    setFormSaving(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      if (editingClass) {
        await apiClient.patch(`/classes/${editingClass.id}`, {
          name: formName.trim(),
          ...(isRoot ? { schoolId: formSchoolId } : {}),
          level: formLevel,
        });
        setSuccessMsg(`Kelas "${formName.trim()}" berhasil diperbarui.`);
        setIsFormModalOpen(false);
      } else {
        await apiClient.post('/classes', {
          name: formName.trim(),
          ...(isRoot ? { schoolId: formSchoolId } : {}),
          level: formLevel,
        });
        // Keep modal open & keep selected school/level for rapid multi-entry!
        setFormSuccess(`Kelas "${formName.trim()}" berhasil ditambahkan.`);
        setFormName('');
      }
      await loadData();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan data kelas'));
    } finally {
      setFormSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingClass) return;
    setIsDeleting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.delete(`/classes/${deletingClass.id}`);
      setSuccessMsg(`Kelas "${deletingClass.name}" berhasil dihapus.`);
      setDeletingClass(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menghapus kelas'));
      setDeletingClass(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredAndSortedClasses = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = classes.filter((cls) => {
      if (filterSchoolId && cls.schoolId !== filterSchoolId) return false;
      if (filterLevel && cls.level !== filterLevel) return false;
      if (q && !cls.name.toLowerCase().includes(q)) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'id');
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name, 'id');
      if (sortBy === 'school-asc') {
        const sa = a.school?.name ?? '';
        const sb = b.school?.name ?? '';
        return sa.localeCompare(sb, 'id') || a.name.localeCompare(b.name, 'id');
      }
      return (
        getLevelOrderIndex(a.level) - getLevelOrderIndex(b.level) ||
        a.name.localeCompare(b.name, 'id')
      );
    });

    return list;
  }, [classes, debouncedSearch, filterSchoolId, filterLevel, sortBy]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {isRoot ? 'Manajemen Kelas (Root)' : 'Manajemen Kelas'}
          </h1>
          <p className="text-sm text-slate-500">
            {isRoot
              ? 'Kelola seluruh kelas dari semua sekolah yang terdaftar di sistem TIRTANUSA.'
              : `Kelola seluruh kelas di ${adminSchoolName ?? 'sekolah Anda'}.`}
          </p>
        </div>

        <Button type="button" variant="primary" size="md" onClick={openCreateModal} className="gap-1.5 shrink-0">
          <Plus className="w-4 h-4" />
          <span>TAMBAH KELAS BARU</span>
        </Button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 break-words">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-700 break-words">
          {successMsg}
        </div>
      )}

      {/* Search, Filter By & Sort By */}
      <Card className="p-4">
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${
            isRoot ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          }`}
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama kelas..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {isRoot && (
            <select
              value={filterSchoolId}
              onChange={(e) => setFilterSchoolId(e.target.value)}
              aria-label="Filter berdasarkan sekolah"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
            >
              <option value="">Semua Sekolah</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  Sekolah: {s.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            aria-label="Filter berdasarkan jenjang"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            <option value="">Semua Jenjang</option>
            {filterLevelOptions.map((lvl) => (
              <option key={lvl} value={lvl}>
                Jenjang: {lvl}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ClassSortOption)}
            aria-label="Urutkan kelas"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            <option value="level-asc">Urutkan: Jenjang</option>
            <option value="name-asc">Urutkan: Nama Kelas (A–Z)</option>
            <option value="name-desc">Urutkan: Nama Kelas (Z–A)</option>
            {isRoot && <option value="school-asc">Urutkan: Sekolah (A–Z)</option>}
          </select>
        </div>
      </Card>

      {/* Tabel Daftar Kelas */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table
            className={`w-full text-left border-collapse ${
              isRoot ? 'min-w-[720px]' : 'min-w-[540px]'
            }`}
          >
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 w-[60px]">No</th>
                <th className="py-3 px-4">Nama Kelas</th>
                <th className="py-3 px-4 w-[210px]">Jenjang</th>
                {isRoot && <th className="py-3 px-4">Sekolah</th>}
                <th className="py-3 px-4 w-[190px] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={isRoot ? 5 : 4} className="py-8 text-center text-slate-500 font-medium">
                    Memuat data kelas...
                  </td>
                </tr>
              ) : filteredAndSortedClasses.length === 0 ? (
                <tr>
                  <td colSpan={isRoot ? 5 : 4} className="py-8 text-center text-slate-500 font-medium">
                    Tidak ada kelas yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredAndSortedClasses.map((cls, idx) => {
                  const stageLabel = getStageLabelFromLevel(cls.level, cls.school?.stage);
                  return (
                    <tr key={cls.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-500 tabular-nums">{idx + 1}</td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{cls.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {cls._count?.students ?? 0} siswa terdaftar
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-800">{cls.level}</span>
                          {isRoot && (
                            <Badge
                              variant={
                                stageLabel === 'TK/PAUD'
                                  ? 'primary'
                                  : stageLabel === 'SD'
                                    ? 'success'
                                    : 'warning'
                              }
                            >
                              {stageLabel}
                            </Badge>
                          )}
                        </div>
                      </td>
                      {isRoot && (
                        <td className="py-3 px-4 font-semibold text-slate-700">
                          {cls.school?.name ?? '-'}
                        </td>
                      )}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(cls)}
                            className="gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>EDIT</span>
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setDeletingClass(cls)}
                            className="gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>HAPUS</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Tambah / Edit Kelas (ESC to close, stays open after Create) */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingClass ? 'Edit Kelas' : 'Tambah Kelas Baru'}
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-visible"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-3xl">
              <div>
                <h2 className="font-black text-slate-900">
                  {editingClass ? 'Edit Data Kelas' : 'Tambah Kelas Baru'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Tekan ESC di keyboard untuk menutup jendela ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                  {formSuccess}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Kelas</label>
                <Input
                  required
                  placeholder="Mis. TK A Ceria / Kelas 4B"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              {isRoot && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Sekolah</label>
                  <SearchableSchoolDropdown
                    schools={schools}
                    value={formSchoolId}
                    onChange={handleFormSchoolChange}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Jenjang</label>
                <select
                  required
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="">-- Pilih Jenjang --</option>
                  {availableFormLevels.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {isRoot
                        ? `${lvl} (${getStageLabelFromLevel(lvl, selectedFormSchool?.stage)})`
                        : lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormName('');
                    setFormError(null);
                    setFormSuccess(null);
                  }}
                  className="gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => setIsFormModalOpen(false)}
                  >
                    Tutup
                  </Button>
                  <Button type="submit" variant="primary" size="md" disabled={formSaving}>
                    {formSaving
                      ? 'Menyimpan...'
                      : editingClass
                        ? 'Simpan Perubahan'
                        : 'Simpan Kelas'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingClass)}
        title="Hapus Data Kelas?"
        description={
          deletingClass
            ? `Apakah Anda yakin ingin menghapus kelas "${deletingClass.name}" secara permanen?`
            : ''
        }
        isDeleting={isDeleting}
        onCancel={() => setDeletingClass(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
