import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';
import {
  DeleteConfirmModal,
  getLevelOptionsByStage,
  SchoolSummary,
  SearchableSchoolDropdown,
  useDebouncedValue,
} from './root-management.shared';

interface SubjectItem {
  id: string;
  schoolId: string;
  code: string;
  name: string;
  description: string | null;
  stage: 'TK' | 'SD' | 'SMP';
  gradeLevels?: string[] | null;
  school?: SchoolSummary;
}

export const SubjectsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isRoot = Boolean(user?.roles.includes('ROOT'));
  const adminSchoolName = user?.schoolContext?.schoolName;

  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 250);
  const [filterSchoolId, setFilterSchoolId] = useState('');

  // Add / Edit modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(null);
  const [formSchoolId, setFormSchoolId] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formGradeLevels, setFormGradeLevels] = useState<string[]>([]);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Delete modal
  const [deletingSubject, setDeletingSubject] = useState<SubjectItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const eligibleSchools = useMemo(
    () => schools.filter((s) => s.stage === 'SD' || s.stage === 'SMP'),
    [schools],
  );

  const selectedFormStage: 'SD' | 'SMP' = useMemo(() => {
    if (isRoot) {
      const target = eligibleSchools.find((s) => s.id === formSchoolId);
      return target?.stage === 'SMP' ? 'SMP' : 'SD';
    }
    return user?.schoolContext?.schoolStage === 'SMP' ? 'SMP' : 'SD';
  }, [eligibleSchools, formSchoolId, isRoot, user?.schoolContext?.schoolStage]);

  const availableGradeLevels = useMemo(
    () => getLevelOptionsByStage(selectedFormStage),
    [selectedFormStage],
  );

  const toggleGradeLevel = (level: string) => {
    setFormGradeLevels((prev) =>
      prev.includes(level) ? prev.filter((item) => item !== level) : [...prev, level],
    );
  };

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const subjectList = (await apiClient.get('/subjects')) as SubjectItem[];
      setSubjects(subjectList);

      if (isRoot) {
        const schoolList = (await apiClient.get('/schools')) as SchoolSummary[];
        setSchools(schoolList);
        const nonTk = schoolList.filter((s) => s.stage === 'SD' || s.stage === 'SMP');
        if (!formSchoolId && nonTk.length > 0) {
          setFormSchoolId(nonTk[0].id);
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat data mata pelajaran'));
    } finally {
      setLoading(false);
    }
  }, [formSchoolId, isRoot]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!isFormModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFormModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFormModalOpen]);

  const openCreateModal = () => {
    setEditingSubject(null);
    setFormCode('');
    setFormName('');
    setFormDescription('');
    setFormGradeLevels([]);
    setFormError(null);
    setFormSuccess(null);
    if (isRoot && !formSchoolId && eligibleSchools.length > 0) {
      setFormSchoolId(eligibleSchools[0].id);
    }
    setIsFormModalOpen(true);
  };

  const openEditModal = (subject: SubjectItem) => {
    setEditingSubject(subject);
    setFormSchoolId(subject.schoolId);
    setFormCode(subject.code);
    setFormName(subject.name);
    setFormDescription(subject.description ?? '');
    setFormGradeLevels(Array.isArray(subject.gradeLevels) ? subject.gradeLevels : []);
    setFormError(null);
    setFormSuccess(null);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRoot && !formSchoolId) {
      setFormError('Pilih sekolah SD/SMP terlebih dahulu.');
      return;
    }
    if (formGradeLevels.length === 0) {
      setFormError('Pilih minimal 1 jenjang kelas.');
      return;
    }

    setFormSaving(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      const sortedLevels = availableGradeLevels.filter((lvl) =>
        formGradeLevels.includes(lvl),
      );
      if (editingSubject) {
        await apiClient.patch(`/subjects/${editingSubject.id}`, {
          code: formCode.trim().toUpperCase(),
          name: formName.trim(),
          description: formDescription.trim() || undefined,
          gradeLevels: sortedLevels,
          ...(isRoot ? { schoolId: formSchoolId } : {}),
        });
        setSuccessMsg(`Mata pelajaran "${formName.trim()}" berhasil diperbarui.`);
        setIsFormModalOpen(false);
      } else {
        await apiClient.post('/subjects', {
          code: formCode.trim().toUpperCase(),
          name: formName.trim(),
          description: formDescription.trim() || undefined,
          gradeLevels: sortedLevels,
          ...(isRoot ? { schoolId: formSchoolId } : {}),
        });
        setFormSuccess(`Mata pelajaran "${formName.trim()}" berhasil ditambahkan.`);
        setFormCode('');
        setFormName('');
        setFormDescription('');
        setFormGradeLevels([]);
      }
      await loadData();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan mata pelajaran'));
    } finally {
      setFormSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSubject) return;
    setIsDeleting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.delete(`/subjects/${deletingSubject.id}`);
      setSuccessMsg(`Mata pelajaran "${deletingSubject.name}" berhasil dihapus.`);
      setDeletingSubject(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menghapus mata pelajaran'));
      setDeletingSubject(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredSubjects = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return subjects.filter((s) => {
      if (isRoot && filterSchoolId && s.schoolId !== filterSchoolId) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        (s.description ?? '').toLowerCase().includes(q)
      );
    });
  }, [subjects, debouncedSearch, filterSchoolId, isRoot]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {isRoot ? 'Manajemen Mata Pelajaran (Root)' : 'Manajemen Mata Pelajaran'}
          </h1>
          <p className="text-sm text-slate-500">
            {isRoot
              ? 'Kelola mata pelajaran untuk sekolah jenjang SD dan SMP yang terdaftar.'
              : `Kelola mata pelajaran di ${adminSchoolName ?? 'sekolah Anda'}.`}
          </p>
        </div>
        <Button type="button" variant="primary" size="md" onClick={openCreateModal} className="gap-1.5 shrink-0">
          <Plus className="w-4 h-4" />
          <span>TAMBAH MAPEL BARU</span>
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

      <Card className="p-4">
        <div className={`grid grid-cols-1 gap-3 ${isRoot ? 'sm:grid-cols-2' : ''}`}>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama atau kode mata pelajaran..."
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
                  Sekolah: {s.name} ({s.stage})
                </option>
              ))}
            </select>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className={`w-full text-left border-collapse ${isRoot ? 'min-w-[850px]' : 'min-w-[650px]'}`}>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 w-[56px]">No</th>
                <th className="py-3 px-4 w-[140px]">Kode</th>
                <th className="py-3 px-4">Nama Mata Pelajaran</th>
                <th className="py-3 px-4 min-w-[200px]">Jenjang</th>
                {isRoot && <th className="py-3 px-4">Sekolah</th>}
                <th className="py-3 px-4 w-[190px] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={isRoot ? 6 : 5} className="py-8 text-center text-slate-500 font-medium">
                    Memuat data mata pelajaran...
                  </td>
                </tr>
              ) : filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan={isRoot ? 6 : 5} className="py-8 text-center text-slate-500 font-medium">
                    Tidak ada data mata pelajaran yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredSubjects.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-500 tabular-nums">{idx + 1}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-700">{s.code}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{s.name}</p>
                      {s.description && (
                        <p className="text-xs text-slate-500 line-clamp-1">{s.description}</p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {Array.isArray(s.gradeLevels) && s.gradeLevels.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {s.gradeLevels.map((lvl) => (
                            <Badge
                              key={lvl}
                              variant={
                                s.stage === 'SD'
                                  ? 'success'
                                  : s.stage === 'SMP'
                                    ? 'warning'
                                    : 'primary'
                              }
                            >
                              {lvl}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400">
                          Belum diatur ({s.stage})
                        </span>
                      )}
                    </td>
                    {isRoot && (
                      <td className="py-3 px-4 font-semibold text-slate-700">
                        {s.school?.name ?? '-'}
                      </td>
                    )}
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(s)}
                          className="gap-1"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>EDIT</span>
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => setDeletingSubject(s)}
                          className="gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>HAPUS</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Tambah / Edit Mapel */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingSubject ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-visible"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-3xl">
              <div>
                <h2 className="font-black text-slate-900">
                  {editingSubject ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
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

            <form onSubmit={handleFormSubmit} className="p-5 space-y-3.5">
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

              {isRoot && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Sekolah (SD / SMP)
                  </label>
                  {eligibleSchools.length === 0 ? (
                    <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
                      Belum ada sekolah jenjang SD atau SMP yang terdaftar.
                    </div>
                  ) : (
                    <SearchableSchoolDropdown
                      schools={eligibleSchools}
                      value={formSchoolId}
                      onChange={(nextId) => {
                        setFormSchoolId(nextId);
                        setFormGradeLevels([]);
                      }}
                    />
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kode Mapel</label>
                  <Input
                    required
                    placeholder="Mis. MAT-SD"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Mata Pelajaran
                  </label>
                  <Input
                    required
                    placeholder="Mis. Matematika"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Jenjang Kelas (bisa pilih lebih dari 1)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormGradeLevels((prev) =>
                        prev.length === availableGradeLevels.length
                          ? []
                          : [...availableGradeLevels],
                      )
                    }
                    className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    {formGradeLevels.length === availableGradeLevels.length
                      ? 'Hapus Semua'
                      : 'Pilih Semua'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableGradeLevels.map((lvl) => {
                    const selected = formGradeLevels.includes(lvl);
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => toggleGradeLevel(lvl)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          selected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Deskripsi (Opsional)
                </label>
                <Input
                  placeholder="Ringkasan singkat mata pelajaran"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormCode('');
                    setFormName('');
                    setFormDescription('');
                    setFormGradeLevels([]);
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
                      : editingSubject
                        ? 'Simpan Perubahan'
                        : 'Simpan Mapel'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deletingSubject)}
        title="Hapus Mata Pelajaran?"
        description={
          deletingSubject
            ? `Apakah Anda yakin ingin menghapus mata pelajaran "${deletingSubject.name}" secara permanen?`
            : ''
        }
        isDeleting={isDeleting}
        onCancel={() => setDeletingSubject(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
