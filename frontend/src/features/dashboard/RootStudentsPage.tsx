import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRightLeft,
  Copy,
  KeyRound,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';
import { TeacherStudentsPage } from './TeacherStudentsPage';
import {
  ALL_CLASS_LEVELS,
  DeleteConfirmModal,
  getLevelOptionsByStage,
  getLevelOrderIndex,
  getStageLabelFromLevel,
  RootClassItem,
  RootStudentItem,
  SchoolSummary,
  SearchableSchoolDropdown,
  useDebouncedValue,
} from './root-management.shared';

type StudentSortOption =
  | 'number-asc'
  | 'fullName-asc'
  | 'fullName-desc'
  | 'nickname-asc'
  | 'school-asc'
  | 'level-asc';

interface IssuedCodeBanner {
  label: string;
  studentName: string;
  code: string;
  expiresAt: string;
}

export const RootStudentsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isTeacherOnly = Boolean(
    user?.roles.includes('TEACHER') &&
      !user?.roles.includes('ROOT') &&
      !user?.roles.includes('SCHOOL_ADMIN'),
  );
  if (isTeacherOnly) {
    return <TeacherStudentsPage />;
  }
  return <AdminRootStudentsPage />;
};

const AdminRootStudentsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isRoot = Boolean(user?.roles.includes('ROOT'));
  const adminSchoolStage = user?.schoolContext?.schoolStage;
  const adminSchoolName = user?.schoolContext?.schoolName;

  const [students, setStudents] = useState<RootStudentItem[]>([]);
  const [classes, setClasses] = useState<RootClassItem[]>([]);
  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Issued code banner
  const [issuedCode, setIssuedCode] = useState<IssuedCodeBanner | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  // Filters, Search (debounced), Sort
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [filterSchoolId, setFilterSchoolId] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [filterClassId, setFilterClassId] = useState('');
  const [sortBy, setSortBy] = useState<StudentSortOption>('number-asc');

  // Bulk selection & move modal
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [moveSchoolId, setMoveSchoolId] = useState('');
  const [moveClassId, setMoveClassId] = useState('');
  const [isMoving, setIsMoving] = useState(false);
  const [moveError, setMoveError] = useState<string | null>(null);

  // Add / Edit student modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<RootStudentItem | null>(null);
  const [formNumber, setFormNumber] = useState('');
  const [formNickname, setFormNickname] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formSchoolId, setFormSchoolId] = useState('');
  const [formClassId, setFormClassId] = useState('');
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Delete confirmation modal
  const [deletingStudent, setDeletingStudent] = useState<RootStudentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [studentList, classList] = await Promise.all([
        apiClient.get('/students') as Promise<RootStudentItem[]>,
        apiClient.get('/classes') as Promise<RootClassItem[]>,
      ]);
      setStudents(studentList);
      setClasses(classList);

      if (isRoot) {
        const schoolList = (await apiClient.get('/schools')) as SchoolSummary[];
        setSchools(schoolList);
        if (!formSchoolId && schoolList.length > 0) {
          const sId = schoolList[0].id;
          setFormSchoolId(sId);
          const firstClass = classList.find((c) => c.schoolId === sId);
          if (firstClass) setFormClassId(firstClass.id);
        }
      } else if (!formClassId && classList.length > 0) {
        setFormClassId(classList[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat data siswa'));
    } finally {
      setLoading(false);
    }
  }, [formClassId, formSchoolId, isRoot]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // ESC closes open Add/Edit or Bulk Move modal
  useEffect(() => {
    if (!isFormModalOpen && !isMoveModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFormModalOpen(false);
        setIsMoveModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFormModalOpen, isMoveModalOpen]);

  // Level options restricted for SCHOOL_ADMIN
  const filterLevelOptions = useMemo(
    () => (isRoot ? [...ALL_CLASS_LEVELS] : getLevelOptionsByStage(adminSchoolStage)),
    [adminSchoolStage, isRoot],
  );

  // Classes filtered by school in Filter Bar
  const filterBarClasses = useMemo(() => {
    if (!isRoot || !filterSchoolId) return classes;
    return classes.filter((c) => c.schoolId === filterSchoolId);
  }, [classes, filterSchoolId, isRoot]);

  // Classes filtered by selected school in Add/Edit Modal
  const formClassesForSchool = useMemo(
    () => (isRoot ? classes.filter((c) => c.schoolId === formSchoolId) : classes),
    [classes, formSchoolId, isRoot],
  );

  // Classes filtered by selected school in Bulk Move Modal
  const moveClassesForSchool = useMemo(
    () => (isRoot ? classes.filter((c) => c.schoolId === moveSchoolId) : classes),
    [classes, isRoot, moveSchoolId],
  );

  const handleFormSchoolChange = (nextSchoolId: string) => {
    setFormSchoolId(nextSchoolId);
    const matchingClasses = classes.filter((c) => c.schoolId === nextSchoolId);
    setFormClassId(matchingClasses[0]?.id ?? '');
  };

  const handleMoveSchoolChange = (nextSchoolId: string) => {
    setMoveSchoolId(nextSchoolId);
    const matchingClasses = classes.filter((c) => c.schoolId === nextSchoolId);
    setMoveClassId(matchingClasses[0]?.id ?? '');
  };

  const openCreateModal = () => {
    setEditingStudent(null);
    setFormNumber('');
    setFormNickname('');
    setFormFullName('');
    setFormError(null);
    setFormSuccess(null);
    if (isRoot) {
      if (schools.length > 0 && !formSchoolId) {
        handleFormSchoolChange(schools[0].id);
      } else if (formSchoolId && !formClassesForSchool.some((c) => c.id === formClassId)) {
        setFormClassId(formClassesForSchool[0]?.id ?? '');
      }
    } else if (!classes.some((c) => c.id === formClassId)) {
      setFormClassId(classes[0]?.id ?? '');
    }
    setIsFormModalOpen(true);
  };

  const openEditModal = (student: RootStudentItem) => {
    setEditingStudent(student);
    setFormNumber(student.studentNumber ?? '');
    setFormNickname(student.nickname ?? '');
    setFormFullName(student.fullName);
    setFormSchoolId(student.schoolId);
    setFormClassId(student.classId ?? '');
    setFormError(null);
    setFormSuccess(null);
    setIsFormModalOpen(true);
  };

  const openMoveModal = () => {
    if (selectedIds.length === 0) return;
    setMoveError(null);
    if (isRoot) {
      if (schools.length > 0) {
        const targetS = moveSchoolId || schools[0].id;
        setMoveSchoolId(targetS);
        const cls = classes.find((c) => c.schoolId === targetS);
        setMoveClassId(cls?.id ?? '');
      }
    } else {
      setMoveClassId(classes[0]?.id ?? '');
    }
    setIsMoveModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRoot && !formSchoolId) {
      setFormError('Pilih sekolah terlebih dahulu.');
      return;
    }
    if (!formClassId) {
      setFormError('Pilih nama kelas terlebih dahulu.');
      return;
    }

    setFormSaving(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      if (editingStudent) {
        await apiClient.patch(`/students/${editingStudent.id}`, {
          studentNumber: formNumber.trim() || undefined,
          nickname: formNickname.trim() || undefined,
          fullName: formFullName.trim(),
          ...(isRoot ? { schoolId: formSchoolId } : {}),
          classId: formClassId,
        });
        setSuccessMsg(`Data siswa "${formFullName.trim()}" berhasil diperbarui.`);
        setIsFormModalOpen(false);
      } else {
        await apiClient.post('/students', {
          studentNumber: formNumber.trim() || undefined,
          nickname: formNickname.trim() || undefined,
          fullName: formFullName.trim(),
          ...(isRoot ? { schoolId: formSchoolId } : {}),
          classId: formClassId,
        });
        // Keep modal open & retain Sekolah + Kelas for fast multi-entry!
        setFormSuccess(`Siswa "${formFullName.trim()}" berhasil ditambahkan.`);
        setFormNumber('');
        setFormNickname('');
        setFormFullName('');
      }
      await loadData();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan data siswa'));
    } finally {
      setFormSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    setIsDeleting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.delete(`/students/${deletingStudent.id}`);
      setSuccessMsg(`Siswa "${deletingStudent.fullName}" berhasil dihapus.`);
      setSelectedIds((prev) => prev.filter((id) => id !== deletingStudent.id));
      setDeletingStudent(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menghapus siswa'));
      setDeletingStudent(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkMove = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((isRoot && !moveSchoolId) || !moveClassId) {
      setMoveError(
        isRoot
          ? 'Sekolah dan kelas tujuan wajib dipilih.'
          : 'Kelas tujuan wajib dipilih.',
      );
      return;
    }
    setIsMoving(true);
    setMoveError(null);
    try {
      const res = (await apiClient.post('/students/bulk-move', {
        studentIds: selectedIds,
        ...(isRoot ? { targetSchoolId: moveSchoolId } : {}),
        targetClassId: moveClassId,
      })) as { movedCount: number };
      setSuccessMsg(`${res.movedCount} siswa berhasil dipindahkan.`);
      setSelectedIds([]);
      setIsMoveModalOpen(false);
      await loadData();
    } catch (err) {
      setMoveError(getApiErrorMessage(err, 'Gagal memindahkan siswa'));
    } finally {
      setIsMoving(false);
    }
  };

  const handleIssueCode = async (
    student: RootStudentItem,
    type: 'parent-codes' | 'quick-access-code',
  ) => {
    try {
      setError(null);
      const res = (await apiClient.post(`/students/${student.id}/${type}`, {})) as {
        code: string;
        expiresAt: string;
      };
      setCodeCopied(false);
      setIssuedCode({
        label: type === 'parent-codes' ? 'Kode Wali Murid' : 'Kode Quick Access Siswa',
        studentName: student.fullName,
        code: res.code,
        expiresAt: res.expiresAt,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menerbitkan kode'));
    }
  };

  const filteredAndSortedStudents = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = students.filter((st) => {
      if (filterSchoolId && st.schoolId !== filterSchoolId) return false;
      if (filterLevel && st.class?.level !== filterLevel) return false;
      if (filterClassId && st.classId !== filterClassId) return false;
      if (q) {
        const matchFull = st.fullName.toLowerCase().includes(q);
        const matchNick = (st.nickname ?? '').toLowerCase().includes(q);
        if (!matchFull && !matchNick) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'fullName-asc') return a.fullName.localeCompare(b.fullName, 'id');
      if (sortBy === 'fullName-desc') return b.fullName.localeCompare(a.fullName, 'id');
      if (sortBy === 'nickname-asc') {
        return (a.nickname ?? a.fullName).localeCompare(b.nickname ?? b.fullName, 'id');
      }
      if (sortBy === 'school-asc') {
        return (
          (a.school?.name ?? '').localeCompare(b.school?.name ?? '', 'id') ||
          a.fullName.localeCompare(b.fullName, 'id')
        );
      }
      if (sortBy === 'level-asc') {
        return (
          getLevelOrderIndex(a.class?.level) - getLevelOrderIndex(b.class?.level) ||
          a.fullName.localeCompare(b.fullName, 'id')
        );
      }
      return (a.studentNumber ?? 'ZZZ').localeCompare(b.studentNumber ?? 'ZZZ', 'id', {
        numeric: true,
      });
    });

    return list;
  }, [students, debouncedSearch, filterSchoolId, filterLevel, filterClassId, sortBy]);

  const visibleIds = filteredAndSortedStudents.map((s) => s.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {isRoot ? 'Manajemen Siswa (Root)' : 'Manajemen Siswa'}
          </h1>
          <p className="text-sm text-slate-500">
            {isRoot
              ? 'Kelola seluruh siswa dari semua sekolah & kelas yang terdaftar di sistem TIRTANUSA.'
              : `Kelola seluruh siswa di ${adminSchoolName ?? 'sekolah Anda'}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={selectedIds.length === 0}
            onClick={openMoveModal}
            className="gap-1.5"
          >
            <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
            <span>Pindahkan Siswa ({selectedIds.length})</span>
          </Button>
          <Button type="button" variant="primary" size="md" onClick={openCreateModal} className="gap-1.5">
            <Plus className="w-4 h-4" />
            <span>TAMBAH SISWA BARU</span>
          </Button>
        </div>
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

      {issuedCode && (
        <Card className="p-4 border-2 border-indigo-400 bg-indigo-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
              {issuedCode.label} &bull; {issuedCode.studentName}
            </p>
            <p className="text-2xl font-black text-indigo-950 tracking-widest mt-1">
              {issuedCode.code}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(issuedCode.code);
                setCodeCopied(true);
              }}
              className="gap-1.5"
            >
              <Copy className="w-4 h-4" />
              <span>{codeCopied ? 'Tersalin!' : 'Salin Kode'}</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIssuedCode(null)}>
              Tutup
            </Button>
          </div>
        </Card>
      )}

      {/* Search, Filter By & Sort By */}
      <Card className="p-4">
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${
            isRoot ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
          }`}
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama lengkap / panggilan..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {isRoot && (
            <select
              value={filterSchoolId}
              onChange={(e) => {
                setFilterSchoolId(e.target.value);
                setFilterClassId('');
              }}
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
            value={filterClassId}
            onChange={(e) => setFilterClassId(e.target.value)}
            aria-label="Filter berdasarkan nama kelas"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            <option value="">Semua Kelas</option>
            {filterBarClasses.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {isRoot ? `${cls.name} (${cls.school?.name ?? cls.level})` : cls.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as StudentSortOption)}
            aria-label="Urutkan siswa"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            <option value="number-asc">Urutkan: No Absen</option>
            <option value="fullName-asc">Urutkan: Nama Lengkap (A–Z)</option>
            <option value="fullName-desc">Urutkan: Nama Lengkap (Z–A)</option>
            <option value="nickname-asc">Urutkan: Nama Panggilan (A–Z)</option>
            {isRoot && <option value="school-asc">Urutkan: Sekolah (A–Z)</option>}
            <option value="level-asc">Urutkan: Jenjang</option>
          </select>
        </div>
      </Card>

      {/* Tabel Siswa + Checkbox Bulk Select */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table
            className={`w-full text-left border-collapse ${
              isRoot ? 'min-w-[1050px]' : 'min-w-[880px]'
            }`}
          >
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3 w-[42px] text-center">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAllVisible}
                    aria-label="Pilih semua siswa tampil"
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-3 w-[54px]">No</th>
                <th className="py-3 px-3 w-[95px]">No Absen</th>
                <th className="py-3 px-3">Nama Panggilan</th>
                <th className="py-3 px-3">Nama Lengkap</th>
                <th className="py-3 px-3">Nama Kelas</th>
                <th className="py-3 px-3 w-[180px]">Jenjang</th>
                {isRoot && <th className="py-3 px-3">Sekolah</th>}
                <th className="py-3 px-3 w-[320px] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={isRoot ? 9 : 8} className="py-8 text-center text-slate-500 font-medium">
                    Memuat data siswa...
                  </td>
                </tr>
              ) : filteredAndSortedStudents.length === 0 ? (
                <tr>
                  <td colSpan={isRoot ? 9 : 8} className="py-8 text-center text-slate-500 font-medium">
                    Tidak ada siswa yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredAndSortedStudents.map((st, idx) => {
                  const stageLabel = getStageLabelFromLevel(st.class?.level, st.school?.stage);
                  const isTkStudent = stageLabel === 'TK/PAUD';
                  const isChecked = selectedIds.includes(st.id);

                  return (
                    <tr
                      key={st.id}
                      className={`transition-colors ${
                        isChecked ? 'bg-indigo-50/60' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectOne(st.id)}
                          aria-label={`Pilih ${st.fullName}`}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-500 tabular-nums">{idx + 1}</td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-700">
                        {st.studentNumber || '-'}
                      </td>
                      <td className="py-3 px-3 font-semibold text-sky-800">
                        {st.nickname || '-'}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">{st.fullName}</td>
                      <td className="py-3 px-3 font-semibold text-slate-700">
                        {st.class?.name ?? '-'}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-800">
                            {st.class?.level ?? '-'}
                          </span>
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
                        <td className="py-3 px-3 font-semibold text-slate-700">
                          {st.school?.name ?? '-'}
                        </td>
                      )}
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(st)}
                            className="gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>EDIT</span>
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setDeletingStudent(st)}
                            className="gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>HAPUS</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleIssueCode(st, 'parent-codes')}
                            className="gap-1"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Kode Wali</span>
                          </Button>
                          {!isTkStudent && (
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => handleIssueCode(st, 'quick-access-code')}
                            >
                              Kode Siswa
                            </Button>
                          )}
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

      {/* Modal Tambah / Edit Siswa (5 inputan, tetap terbuka setelah Create, ESC to close) */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingStudent ? 'Edit Siswa' : 'Tambah Siswa Baru'}
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-visible"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-3xl">
              <div>
                <h2 className="font-black text-slate-900">
                  {editingStudent ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">No Absen</label>
                  <Input
                    placeholder="Mis. 01 / TKA-01"
                    value={formNumber}
                    onChange={(e) => setFormNumber(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Panggilan
                  </label>
                  <Input
                    placeholder="Mis. Aisyah"
                    value={formNickname}
                    onChange={(e) => setFormNickname(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
                <Input
                  required
                  placeholder="Mis. Aisyah Putri"
                  value={formFullName}
                  onChange={(e) => setFormFullName(e.target.value)}
                />
              </div>

              {isRoot && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sekolah</label>
                  <SearchableSchoolDropdown
                    schools={schools}
                    value={formSchoolId}
                    onChange={handleFormSchoolChange}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Kelas</label>
                {formClassesForSchool.length === 0 ? (
                  <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span>Belum ada kelas di sekolah ini.</span>
                    <Link
                      to="/dashboard/classes"
                      onClick={() => setIsFormModalOpen(false)}
                      className="underline font-black text-amber-900 hover:text-indigo-700 shrink-0"
                    >
                      Buat kelas di menu Kelas &rarr;
                    </Link>
                  </div>
                ) : (
                  <select
                    required
                    value={formClassId}
                    onChange={(e) => setFormClassId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    <option value="">-- Pilih Nama Kelas --</option>
                    {formClassesForSchool.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.level})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormNumber('');
                    setFormNickname('');
                    setFormFullName('');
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
                      : editingStudent
                        ? 'Simpan Perubahan'
                        : 'Simpan Siswa'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Pindahkan Beberapa Siswa Terpilih */}
      {isMoveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Pindahkan Siswa Terpilih"
          onClick={() => setIsMoveModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-visible"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-3xl">
              <div>
                <h2 className="font-black text-slate-900">
                  Pindahkan {selectedIds.length} Siswa
                </h2>
                <p className="text-[11px] text-slate-500">
                  {isRoot
                    ? 'Pilih sekolah dan kelas tujuan. Tekan ESC untuk menutup.'
                    : 'Pilih kelas tujuan di sekolah Anda. Tekan ESC untuk menutup.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMoveModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBulkMove} className="p-5 space-y-4">
              {moveError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {moveError}
                </div>
              )}

              {isRoot && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Sekolah Tujuan
                  </label>
                  <SearchableSchoolDropdown
                    schools={schools}
                    value={moveSchoolId}
                    onChange={handleMoveSchoolChange}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kelas Tujuan
                </label>
                <select
                  required
                  value={moveClassId}
                  onChange={(e) => setMoveClassId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="">
                    {moveClassesForSchool.length === 0
                      ? '-- Sekolah tujuan belum punya kelas --'
                      : '-- Pilih Kelas Tujuan --'}
                  </option>
                  {moveClassesForSchool.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.level})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setIsMoveModalOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" variant="primary" size="md" disabled={isMoving}>
                  {isMoving ? 'Memindahkan...' : 'Pindahkan Sekarang'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Siswa */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingStudent)}
        title="Hapus Data Siswa?"
        description={
          deletingStudent
            ? `Apakah Anda yakin ingin menghapus siswa "${deletingStudent.fullName}" secara permanen?`
            : ''
        }
        isDeleting={isDeleting}
        onCancel={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
