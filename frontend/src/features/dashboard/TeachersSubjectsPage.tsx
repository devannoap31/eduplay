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
  RootClassItem,
  SchoolSummary,
  SearchableSchoolDropdown,
  useDebouncedValue,
} from './root-management.shared';

interface SubjectOption {
  id: string;
  schoolId: string;
  code: string;
  name: string;
  gradeLevels?: string[] | null;
}

interface TeacherItem {
  id: string;
  schoolId: string;
  nip: string | null;
  specialty: string | null;
  user: { id: string; email: string | null; fullName: string };
  school?: SchoolSummary;
  classes?: Array<{ id: string; name: string; level: string }>;
  teacherSubjects?: Array<{
    subject: { id: string; code: string; name: string; gradeLevels?: string[] | null };
  }>;
  teacherClasses?: Array<{
    class: { id: string; name: string; level: string };
  }>;
}

export const TeachersSubjectsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isRoot = Boolean(user?.roles.includes('ROOT'));
  const adminSchoolStage = user?.schoolContext?.schoolStage;
  const adminSchoolName = user?.schoolContext?.schoolName;
  const isTkSchoolAdmin = Boolean(!isRoot && adminSchoolStage === 'TK');

  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [classes, setClasses] = useState<RootClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 250);
  const [filterSchoolId, setFilterSchoolId] = useState('');

  // Add / Edit modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherItem | null>(null);
  const [formSchoolId, setFormSchoolId] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formNip, setFormNip] = useState('');
  const [formSpecialty, setFormSpecialty] = useState('');
  const [formSubjectIds, setFormSubjectIds] = useState<string[]>([]);
  const [formClassIds, setFormClassIds] = useState<string[]>([]);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Delete modal
  const [deletingTeacher, setDeletingTeacher] = useState<TeacherItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [teacherList, classList] = await Promise.all([
        apiClient.get('/teachers') as Promise<TeacherItem[]>,
        apiClient.get('/classes') as Promise<RootClassItem[]>,
      ]);
      setTeachers(teacherList);
      setClasses(classList);

      if (!isTkSchoolAdmin) {
        const subjectList = (await apiClient.get('/subjects')) as SubjectOption[];
        setSubjects(subjectList);
      } else {
        setSubjects([]);
      }

      if (isRoot) {
        const schoolList = (await apiClient.get('/schools')) as SchoolSummary[];
        setSchools(schoolList);
        if (!formSchoolId && schoolList.length > 0) {
          setFormSchoolId(schoolList[0].id);
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat data guru'));
    } finally {
      setLoading(false);
    }
  }, [formSchoolId, isRoot, isTkSchoolAdmin]);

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

  // Determine target school stage in modal
  const targetSchoolStage: 'TK' | 'SD' | 'SMP' = useMemo(() => {
    if (isRoot) {
      const target = schools.find((s) => s.id === formSchoolId);
      return target?.stage ?? 'TK';
    }
    return adminSchoolStage ?? 'TK';
  }, [adminSchoolStage, formSchoolId, isRoot, schools]);

  const showSubjectAndClassFields =
    targetSchoolStage === 'SD' || targetSchoolStage === 'SMP';

  const subjectsForFormSchool = useMemo(() => {
    if (!isRoot) return subjects;
    return subjects.filter((s) => s.schoolId === formSchoolId);
  }, [formSchoolId, isRoot, subjects]);

  const classesForFormSchool = useMemo(() => {
    if (!isRoot) return classes;
    return classes.filter((c) => c.schoolId === formSchoolId);
  }, [classes, formSchoolId, isRoot]);

  // Filter classes based on the union of gradeLevels from selected subjects
  const filteredClassesForSubjects = useMemo(() => {
    if (formSubjectIds.length === 0) return [];
    const selectedSubjects = subjectsForFormSchool.filter((s) =>
      formSubjectIds.includes(s.id),
    );
    const allowedLevels = new Set<string>();
    let hasAnyGradeLevelFilter = false;
    for (const subj of selectedSubjects) {
      if (Array.isArray(subj.gradeLevels) && subj.gradeLevels.length > 0) {
        hasAnyGradeLevelFilter = true;
        for (const lvl of subj.gradeLevels) {
          if (lvl.trim()) allowedLevels.add(lvl.trim().toLowerCase());
        }
      }
    }
    if (!hasAnyGradeLevelFilter) {
      return classesForFormSchool;
    }
    return classesForFormSchool.filter((cls) =>
      allowedLevels.has(cls.level.trim().toLowerCase()),
    );
  }, [classesForFormSchool, formSubjectIds, subjectsForFormSchool]);

  const toggleSubject = (subjectId: string) => {
    setFormSubjectIds((prev) => {
      const next = prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId];

      // Prune any selected class that no longer matches the remaining selected subjects
      const nextSubjects = subjectsForFormSchool.filter((s) => next.includes(s.id));
      if (nextSubjects.length === 0) {
        setFormClassIds([]);
      } else {
        const allowedLevels = new Set<string>();
        let hasFilter = false;
        for (const s of nextSubjects) {
          if (Array.isArray(s.gradeLevels) && s.gradeLevels.length > 0) {
            hasFilter = true;
            for (const lvl of s.gradeLevels) {
              if (lvl.trim()) allowedLevels.add(lvl.trim().toLowerCase());
            }
          }
        }
        if (hasFilter) {
          setFormClassIds((prevClasses) =>
            prevClasses.filter((clsId) => {
              const cls = classesForFormSchool.find((c) => c.id === clsId);
              return cls ? allowedLevels.has(cls.level.trim().toLowerCase()) : false;
            }),
          );
        }
      }

      return next;
    });
  };

  const toggleClass = (classId: string) => {
    setFormClassIds((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId],
    );
  };

  const openCreateModal = () => {
    setEditingTeacher(null);
    setFormFullName('');
    setFormEmail('');
    setFormPassword('');
    setFormNip('');
    setFormSpecialty('');
    setFormSubjectIds([]);
    setFormClassIds([]);
    setFormError(null);
    setFormSuccess(null);
    if (isRoot && !formSchoolId && schools.length > 0) {
      setFormSchoolId(schools[0].id);
    }
    setIsFormModalOpen(true);
  };

  const openEditModal = (teacher: TeacherItem) => {
    setEditingTeacher(teacher);
    setFormSchoolId(teacher.schoolId);
    setFormFullName(teacher.user.fullName);
    setFormEmail(teacher.user.email ?? '');
    setFormPassword('');
    setFormNip(teacher.nip ?? '');
    setFormSpecialty(teacher.specialty ?? '');
    setFormSubjectIds((teacher.teacherSubjects ?? []).map((ts) => ts.subject.id));
    setFormClassIds((teacher.teacherClasses ?? []).map((tc) => tc.class.id));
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

    if (showSubjectAndClassFields) {
      if (formSubjectIds.length === 0) {
        setFormError('Pilih minimal 1 mata pelajaran.');
        return;
      }
      if (formClassIds.length === 0) {
        setFormError('Pilih minimal 1 kelas yang diajar.');
        return;
      }
    }

    setFormSaving(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      if (editingTeacher) {
        const payload: Record<string, unknown> = {
          fullName: formFullName.trim(),
          email: formEmail.trim(),
          nip: formNip.trim(),
          specialty: formSpecialty.trim(),
          ...(isRoot ? { schoolId: formSchoolId } : {}),
          ...(showSubjectAndClassFields
            ? { subjectIds: formSubjectIds, classIds: formClassIds }
            : {}),
        };
        if (formPassword.trim()) {
          payload.password = formPassword;
        }
        await apiClient.patch(`/teachers/${editingTeacher.id}`, payload);
        setSuccessMsg(`Data guru "${formFullName.trim()}" berhasil diperbarui.`);
        setIsFormModalOpen(false);
      } else {
        await apiClient.post('/teachers', {
          fullName: formFullName.trim(),
          email: formEmail.trim(),
          password: formPassword,
          nip: formNip.trim() || undefined,
          specialty: formSpecialty.trim() || undefined,
          ...(isRoot ? { schoolId: formSchoolId } : {}),
          ...(showSubjectAndClassFields
            ? { subjectIds: formSubjectIds, classIds: formClassIds }
            : {}),
        });
        setFormSuccess(`Akun guru "${formFullName.trim()}" berhasil ditambahkan.`);
        setFormFullName('');
        setFormEmail('');
        setFormPassword('');
        setFormNip('');
        setFormSpecialty('');
        setFormSubjectIds([]);
        setFormClassIds([]);
      }
      await loadData();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan data guru'));
    } finally {
      setFormSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTeacher) return;
    setIsDeleting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.delete(`/teachers/${deletingTeacher.id}`);
      setSuccessMsg(`Data guru "${deletingTeacher.user.fullName}" berhasil dihapus.`);
      setDeletingTeacher(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menghapus data guru'));
      setDeletingTeacher(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredTeachers = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return teachers.filter((t) => {
      if (isRoot && filterSchoolId && t.schoolId !== filterSchoolId) return false;
      if (!q) return true;
      return (
        t.user.fullName.toLowerCase().includes(q) ||
        (t.user.email ?? '').toLowerCase().includes(q) ||
        (t.nip ?? '').toLowerCase().includes(q) ||
        (t.specialty ?? '').toLowerCase().includes(q)
      );
    });
  }, [teachers, debouncedSearch, filterSchoolId, isRoot]);

  const getMergedTeacherClasses = (t: TeacherItem) => {
    const map = new Map<string, { id: string; name: string; level: string }>();
    for (const c of t.classes ?? []) map.set(c.id, c);
    for (const tc of t.teacherClasses ?? []) map.set(tc.class.id, tc.class);
    return Array.from(map.values());
  };

  const showSubjectsColumn = !isTkSchoolAdmin;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {isRoot ? 'Manajemen Guru (Root)' : 'Manajemen Guru'}
          </h1>
          <p className="text-sm text-slate-500">
            {isRoot
              ? 'Kelola akun guru dari seluruh sekolah yang terdaftar di sistem TIRTANUSA.'
              : `Kelola akun guru di ${adminSchoolName ?? 'sekolah Anda'}.`}
          </p>
        </div>
        <Button type="button" variant="primary" size="md" onClick={openCreateModal} className="gap-1.5 shrink-0">
          <Plus className="w-4 h-4" />
          <span>TAMBAH GURU BARU</span>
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
              placeholder="Cari nama guru, email, NIP, atau bidang..."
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
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table
            className={`w-full text-left border-collapse ${
              isRoot ? 'min-w-[1020px]' : showSubjectsColumn ? 'min-w-[850px]' : 'min-w-[700px]'
            }`}
          >
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 w-[56px]">No</th>
                <th className="py-3 px-4">Nama Lengkap</th>
                <th className="py-3 px-4">Email</th>
                {showSubjectsColumn && <th className="py-3 px-4">Mata Pelajaran</th>}
                <th className="py-3 px-4">Kelas Diampu</th>
                {isRoot && <th className="py-3 px-4">Sekolah</th>}
                <th className="py-3 px-4 w-[190px] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td
                    colSpan={4 + (showSubjectsColumn ? 1 : 0) + (isRoot ? 1 : 0)}
                    className="py-8 text-center text-slate-500 font-medium"
                  >
                    Memuat data guru...
                  </td>
                </tr>
              ) : filteredTeachers.length === 0 ? (
                <tr>
                  <td
                    colSpan={4 + (showSubjectsColumn ? 1 : 0) + (isRoot ? 1 : 0)}
                    className="py-8 text-center text-slate-500 font-medium"
                  >
                    Tidak ada data guru yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredTeachers.map((t, idx) => {
                  const mergedClasses = getMergedTeacherClasses(t);
                  const assignedSubjects = t.teacherSubjects ?? [];

                  return (
                    <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-500 tabular-nums">{idx + 1}</td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{t.user.fullName}</p>
                        {(t.nip || t.specialty) && (
                          <p className="text-xs text-slate-500">
                            {[t.nip ? `NIP: ${t.nip}` : '', t.specialty ?? '']
                              .filter(Boolean)
                              .join(' • ')}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 break-all">{t.user.email ?? '-'}</td>
                      {showSubjectsColumn && (
                        <td className="py-3 px-4">
                          {assignedSubjects.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {assignedSubjects.map(({ subject }) => (
                                <Badge key={subject.id} variant="success">
                                  {subject.name}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">-</span>
                          )}
                        </td>
                      )}
                      <td className="py-3 px-4">
                        {mergedClasses.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {mergedClasses.map((cls) => (
                              <Badge key={cls.id} variant="primary">
                                {cls.name} ({cls.level})
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Belum ada kelas</span>
                        )}
                      </td>
                      {isRoot && (
                        <td className="py-3 px-4 font-semibold text-slate-700">
                          {t.school?.name ?? '-'}
                        </td>
                      )}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(t)}
                            className="gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>EDIT</span>
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setDeletingTeacher(t)}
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

      {/* Modal Tambah / Edit Guru */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editingTeacher ? 'Edit Data Guru' : 'Tambah Guru Baru'}
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-visible my-auto"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-3xl">
              <div>
                <h2 className="font-black text-slate-900">
                  {editingTeacher ? 'Edit Data Guru' : 'Tambah Guru Baru'}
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

            <form
              onSubmit={handleFormSubmit}
              autoComplete="off"
              className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sekolah</label>
                  <SearchableSchoolDropdown
                    schools={schools}
                    value={formSchoolId}
                    onChange={(nextSchoolId) => {
                      setFormSchoolId(nextSchoolId);
                      setFormSubjectIds([]);
                      setFormClassIds([]);
                    }}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
                <Input
                  required
                  name="new-teacher-name"
                  autoComplete="off"
                  placeholder="Nama lengkap guru"
                  value={formFullName}
                  onChange={(e) => setFormFullName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <Input
                  type="email"
                  required
                  name="new-teacher-email"
                  autoComplete="off"
                  placeholder="email@sekolah.id"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {editingTeacher
                    ? 'Password Baru (kosongkan jika tidak ingin mengubah)'
                    : 'Password Awal (min. 6 karakter)'}
                </label>
                <Input
                  type="password"
                  required={!editingTeacher}
                  minLength={6}
                  name="new-teacher-password"
                  autoComplete="new-password"
                  placeholder={editingTeacher ? 'Password baru (opsional)' : 'Minimal 6 karakter'}
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    NIP (Opsional)
                  </label>
                  <Input
                    name="new-teacher-nip"
                    autoComplete="off"
                    placeholder="Nomor NIP"
                    value={formNip}
                    onChange={(e) => setFormNip(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bidang / Jabatan (Opsional)
                  </label>
                  <Input
                    name="new-teacher-specialty"
                    autoComplete="off"
                    placeholder="Mis. Wali Kelas 1A"
                    value={formSpecialty}
                    onChange={(e) => setFormSpecialty(e.target.value)}
                  />
                </div>
              </div>

              {showSubjectAndClassFields && (
                <>
                  {/* Multi-select Mata Pelajaran */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Mata Pelajaran (wajib, bisa pilih lebih dari 1)
                      </label>
                      {subjectsForFormSchool.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (formSubjectIds.length === subjectsForFormSchool.length) {
                              setFormSubjectIds([]);
                              setFormClassIds([]);
                            } else {
                              setFormSubjectIds(subjectsForFormSchool.map((s) => s.id));
                            }
                          }}
                          className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          {formSubjectIds.length === subjectsForFormSchool.length
                            ? 'Hapus Semua'
                            : 'Pilih Semua'}
                        </button>
                      )}
                    </div>
                    {subjectsForFormSchool.length === 0 ? (
                      <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
                        Belum ada mata pelajaran di sekolah ini. Tambahkan dulu di menu Mata Pelajaran.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {subjectsForFormSchool.map((subj) => {
                          const selected = formSubjectIds.includes(subj.id);
                          return (
                            <button
                              key={subj.id}
                              type="button"
                              onClick={() => toggleSubject(subj.id)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                selected
                                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                              }`}
                            >
                              {subj.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Multi-select Kelas (difilter berdasarkan mapel terpilih) */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Daftar Nama Kelas (wajib, bisa pilih lebih dari 1)
                      </label>
                      {filteredClassesForSubjects.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const ids = filteredClassesForSubjects.map((c) => c.id);
                            setFormClassIds((prev) =>
                              prev.length === ids.length && ids.every((id) => prev.includes(id))
                                ? []
                                : ids,
                            );
                          }}
                          className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          {filteredClassesForSubjects.length > 0 &&
                          filteredClassesForSubjects.every((c) => formClassIds.includes(c.id))
                            ? 'Hapus Semua'
                            : 'Pilih Semua'}
                        </button>
                      )}
                    </div>

                    {formSubjectIds.length === 0 ? (
                      <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                        Pilih mata pelajaran terlebih dahulu untuk menampilkan daftar kelas yang sesuai.
                      </div>
                    ) : filteredClassesForSubjects.length === 0 ? (
                      <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
                        Tidak ada kelas yang sesuai dengan jenjang mata pelajaran yang dipilih.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {filteredClassesForSubjects.map((cls) => {
                          const selected = formClassIds.includes(cls.id);
                          return (
                            <button
                              key={cls.id}
                              type="button"
                              onClick={() => toggleClass(cls.id)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                selected
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                              }`}
                            >
                              {cls.name} ({cls.level})
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormFullName('');
                    setFormEmail('');
                    setFormPassword('');
                    setFormNip('');
                    setFormSpecialty('');
                    setFormSubjectIds([]);
                    setFormClassIds([]);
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
                      : editingTeacher
                        ? 'Simpan Perubahan'
                        : 'Simpan Guru'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deletingTeacher)}
        title="Hapus Data Guru?"
        description={
          deletingTeacher
            ? `Apakah Anda yakin ingin menghapus akun guru "${deletingTeacher.user.fullName}" secara permanen?`
            : ''
        }
        isDeleting={isDeleting}
        onCancel={() => setDeletingTeacher(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
