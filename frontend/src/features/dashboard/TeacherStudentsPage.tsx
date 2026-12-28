import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Copy,
  GraduationCap,
  Hash,
  KeyRound,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';
import {
  DeleteConfirmModal,
  getStageLabelFromLevel,
  RootClassItem,
  RootStudentItem,
  useDebouncedValue,
} from './root-management.shared';

interface IssuedCodeBanner {
  label: string;
  studentName: string;
  code: string;
  expiresAt: string;
}

interface StudentGameScoreItem {
  id: string;
  score: number;
  accuracy: number | null;
  durationSec: number | null;
  details: {
    level?: number;
    stars?: number;
    gameType?: string;
  } | null;
  createdAt: string;
  session: {
    game: { slug: string; title: string; category: string };
  };
}

export const TeacherStudentsPage: React.FC = () => {
  const { user } = useAuthStore();
  const schoolStage = user?.schoolContext?.schoolStage;
  const schoolName = user?.schoolContext?.schoolName;

  const [classes, setClasses] = useState<RootClassItem[]>([]);
  const [students, setStudents] = useState<RootStudentItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 250);

  // Issued code banner
  const [issuedCode, setIssuedCode] = useState<IssuedCodeBanner | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  // Detail modal
  const [detailStudent, setDetailStudent] = useState<RootStudentItem | null>(null);
  const [detailScores, setDetailScores] = useState<StudentGameScoreItem[]>([]);
  const [detailScoresForId, setDetailScoresForId] = useState<string | null>(null);
  const detailScoresLoading = Boolean(detailStudent && detailScoresForId !== detailStudent.id);

  useEffect(() => {
    if (!detailStudent) return;
    const studentId = detailStudent.id;
    let active = true;
    (apiClient.get(`/progress/students/${studentId}`) as Promise<{
      gameScores?: StudentGameScoreItem[];
    }>)
      .then((res) => {
        if (!active) return;
        setDetailScores(Array.isArray(res.gameScores) ? res.gameScores.slice(0, 5) : []);
      })
      .catch(() => {
        if (!active) return;
        setDetailScores([]);
      })
      .finally(() => {
        if (active) setDetailScoresForId(studentId);
      });
    return () => {
      active = false;
    };
  }, [detailStudent]);

  // Add / Edit modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<RootStudentItem | null>(null);
  const [formNumber, setFormNumber] = useState('');
  const [formNickname, setFormNickname] = useState('');
  const [formFullName, setFormFullName] = useState('');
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
      const classList = (await apiClient.get('/classes')) as RootClassItem[];
      setClasses(classList);

      const effectiveClassId =
        selectedClassId && classList.some((c) => c.id === selectedClassId)
          ? selectedClassId
          : classList[0]?.id ?? '';

      if (effectiveClassId !== selectedClassId) {
        setSelectedClassId(effectiveClassId);
      }

      const studentList = (await apiClient.get('/students', {
        params: effectiveClassId ? { classId: effectiveClassId } : undefined,
      })) as RootStudentItem[];
      setStudents(studentList);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat data siswa kelas Anda'));
    } finally {
      setLoading(false);
    }
  }, [selectedClassId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // ESC closes open modals
  useEffect(() => {
    if (!isFormModalOpen && !detailStudent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFormModalOpen) {
          setIsFormModalOpen(false);
        } else {
          setDetailStudent(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFormModalOpen, detailStudent]);

  const activeClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) ?? classes[0] ?? null,
    [classes, selectedClassId],
  );

  const filteredStudents = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = students.filter((st) => {
      if (!q) return true;
      return (
        st.fullName.toLowerCase().includes(q) ||
        (st.nickname ?? '').toLowerCase().includes(q) ||
        (st.studentNumber ?? '').toLowerCase().includes(q)
      );
    });
    return list.sort((a, b) =>
      (a.studentNumber ?? 'ZZZ').localeCompare(b.studentNumber ?? 'ZZZ', 'id', {
        numeric: true,
      }) || a.fullName.localeCompare(b.fullName, 'id'),
    );
  }, [students, debouncedSearch]);

  const openCreateModal = () => {
    setEditingStudent(null);
    setFormNumber('');
    setFormNickname('');
    setFormFullName('');
    setFormClassId(activeClass?.id ?? classes[0]?.id ?? '');
    setFormError(null);
    setFormSuccess(null);
    setIsFormModalOpen(true);
  };

  const openEditModal = (student: RootStudentItem) => {
    setDetailStudent(null);
    setEditingStudent(student);
    setFormNumber(student.studentNumber ?? '');
    setFormNickname(student.nickname ?? '');
    setFormFullName(student.fullName);
    setFormClassId(student.classId ?? activeClass?.id ?? '');
    setFormError(null);
    setFormSuccess(null);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClassId) {
      setFormError('Kelas wajib dipilih.');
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
          classId: formClassId,
        });
        setSuccessMsg(`Data siswa "${formFullName.trim()}" berhasil diperbarui.`);
        setIsFormModalOpen(false);
      } else {
        await apiClient.post('/students', {
          studentNumber: formNumber.trim() || undefined,
          nickname: formNickname.trim() || undefined,
          fullName: formFullName.trim(),
          classId: formClassId,
        });
        // Keep modal open for fast multi-entry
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
      setDetailStudent((prev) => (prev?.id === deletingStudent.id ? null : prev));
      setDeletingStudent(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menghapus siswa'));
      setDeletingStudent(null);
    } finally {
      setIsDeleting(false);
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
      setDetailStudent(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menerbitkan kode'));
    }
  };

  const getInitials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'S';

  const detailIsTk = detailStudent
    ? getStageLabelFromLevel(detailStudent.class?.level, detailStudent.school?.stage ?? schoolStage) ===
      'TK/PAUD'
    : schoolStage === 'TK';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">Siswa</h1>
          <p className="text-sm text-slate-500">
            Kelola daftar siswa di kelas yang Anda ajar
            {schoolName ? ` — ${schoolName}` : ''}. Klik kartu siswa untuk melihat detail dan aksi.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={classes.length === 0}
          onClick={openCreateModal}
          className="gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>TAMBAH SISWA BARU</span>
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

      {/* Class Selector Tabs (only shows tabs if teacher is assigned classes) */}
      {classes.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {classes.map((cls) => {
            const active = cls.id === (activeClass?.id ?? '');
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => setSelectedClassId(cls.id)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer flex items-center gap-2 border ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                }`}
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>{cls.name}</span>
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full font-extrabold ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {cls.level}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search Bar */}
      <Card className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama lengkap, panggilan, atau no absen..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="text-xs font-bold text-slate-500 px-2 shrink-0">
          {filteredStudents.length} siswa ditampilkan
        </div>
      </Card>

      {/* Card Grid per Student */}
      {loading ? (
        <Card className="p-10 text-center text-sm font-semibold text-slate-500">
          Memuat daftar siswa...
        </Card>
      ) : classes.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <p className="text-base font-black text-slate-800">
            Belum ada kelas yang ditugaskan kepada Anda
          </p>
          <p className="text-sm text-slate-500">
            Silakan hubungi Admin Sekolah untuk menautkan akun guru Anda ke kelas yang Anda ajar.
          </p>
        </Card>
      ) : filteredStudents.length === 0 ? (
        <Card className="p-10 text-center text-sm font-semibold text-slate-500">
          Tidak ada siswa yang ditemukan di kelas {activeClass?.name ?? ''}.
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setDetailStudent(st)}
              className="text-left group rounded-2xl bg-white border border-slate-200 p-4 shadow-sm hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex items-center gap-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white font-black text-base flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                {getInitials(st.nickname || st.fullName)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-black text-slate-900 truncate">{st.fullName}</p>
                  {st.studentNumber && (
                    <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                      #{st.studentNumber}
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-sky-700 truncate mt-0.5">
                  Panggilan: {st.nickname || '-'}
                </p>
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  <Badge variant="primary">{st.class?.name ?? activeClass?.name ?? '-'}</Badge>
                  <Badge variant="info">{st.class?.level ?? activeClass?.level ?? '-'}</Badge>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail Siswa Modal (shown when clicking a student card) */}
      {detailStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Detail Siswa"
          onClick={() => setDetailStudent(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white font-black text-sm flex items-center justify-center shrink-0">
                  {getInitials(detailStudent.nickname || detailStudent.fullName)}
                </div>
                <div className="min-w-0">
                  <h2 className="font-black text-slate-900 truncate">Detail Siswa</h2>
                  <p className="text-[11px] text-slate-500 truncate">Tekan ESC untuk menutup</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailStudent(null)}
                aria-label="Tutup modal detail"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/70 px-4">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5" />
                    <span>No Absen</span>
                  </dt>
                  <dd className="text-sm font-mono font-bold text-slate-900">
                    {detailStudent.studentNumber || '-'}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <UserRound className="w-3.5 h-3.5" />
                    <span>Nama Panggilan</span>
                  </dt>
                  <dd className="text-sm font-bold text-sky-800">
                    {detailStudent.nickname || '-'}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-xs font-bold text-slate-500">Nama Lengkap</dt>
                  <dd className="text-sm font-black text-slate-900 text-right">
                    {detailStudent.fullName}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-xs font-bold text-slate-500">Nama Kelas</dt>
                  <dd className="text-sm font-bold text-slate-800">
                    {detailStudent.class?.name ?? '-'}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-xs font-bold text-slate-500">Jenjang</dt>
                  <dd className="text-sm font-bold text-slate-800">
                    {detailStudent.class?.level ?? '-'}
                  </dd>
                </div>
              </dl>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Skor Game Center Terbaru
                </p>
                {detailScoresLoading ? (
                  <p className="text-xs text-slate-500">Memuat riwayat skor...</p>
                ) : detailScores.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada riwayat skor Game Center.</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                    {detailScores.map((item) => {
                      const modeLabel =
                        item.details?.gameType === 'sort'
                          ? 'Urutkan'
                          : item.details?.gameType === 'missing'
                            ? 'Angka Hilang'
                            : null;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">
                              {item.session.game.title}
                              {modeLabel ? ` • ${modeLabel}` : ''}
                            </p>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                              {item.details?.level ? <span>Lv. {item.details.level}</span> : null}
                              {typeof item.details?.stars === 'number' ? (
                                <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                                  {item.details.stars}
                                </span>
                              ) : null}
                              {item.accuracy !== null ? (
                                <span>{Math.round(item.accuracy)}%</span>
                              ) : null}
                              {item.durationSec !== null ? (
                                <span>{item.durationSec} dtk</span>
                              ) : null}
                            </p>
                          </div>
                          <span className="font-black text-indigo-700 shrink-0">
                            {item.score}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEditModal(detailStudent)}
                  className="gap-1.5 justify-center"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>EDIT</span>
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => setDeletingStudent(detailStudent)}
                  className="gap-1.5 justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>HAPUS</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleIssueCode(detailStudent, 'parent-codes')}
                  className={`gap-1.5 justify-center ${detailIsTk ? 'col-span-2' : ''}`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Kode Wali</span>
                </Button>
                {!detailIsTk && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => handleIssueCode(detailStudent, 'quick-access-code')}
                    className="justify-center"
                  >
                    Kode Siswa
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Siswa */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingStudent ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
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

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Kelas</label>
                <select
                  required
                  value={formClassId}
                  onChange={(e) => setFormClassId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="">-- Pilih Nama Kelas --</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.level})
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
