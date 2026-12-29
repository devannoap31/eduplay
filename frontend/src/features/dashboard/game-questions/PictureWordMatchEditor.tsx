import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Gamepad2,
  ImagePlus,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { ENV } from '../../../config/env.config';
import { apiClient, getApiErrorMessage } from '../../../services/api.client';
import { useAuthStore } from '../../authentication/auth.store';
import {
  DeleteConfirmModal,
  SchoolSummary,
  SearchableSchoolDropdown,
} from '../root-management.shared';

type PwmCategory = 'pets' | 'farm' | 'wild' | 'sea' | 'birds' | 'insects';
type QuestionStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

interface PwmQuestionItem {
  id: string;
  schoolId: string;
  ownerUserId: string;
  category: PwmCategory;
  word: string;
  translation: string;
  imageUrl: string;
  sortOrder: number;
  status: QuestionStatus;
  createdAt: string;
  updatedAt: string;
  owner?: { id: string; fullName: string };
  school?: { id: string; name: string; code: string };
}

interface TeacherOption {
  id: string;
  schoolId: string;
  status?: string;
  user: {
    id: string;
    fullName: string;
    status?: string;
  };
}

const PWM_CATEGORY_OPTIONS: Array<{ value: PwmCategory; label: string }> = [
  { value: 'pets', label: 'Pets (Hewan Peliharaan)' },
  { value: 'farm', label: 'Farm Animals (Hewan Ternak)' },
  { value: 'wild', label: 'Wild Animals (Hewan Liar)' },
  { value: 'sea', label: 'Sea Animals (Hewan Laut)' },
  { value: 'birds', label: 'Birds (Burung)' },
  { value: 'insects', label: 'Insects (Serangga)' },
];

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg']);
const ALLOWED_MIME_TYPES = new Set([
  'image/webp',
  'image/png',
  'image/jpeg',
  'image/jpg',
]);

function getCategoryLabel(category: PwmCategory): string {
  return PWM_CATEGORY_OPTIONS.find((item) => item.value === category)?.label ?? category;
}

function getApiOrigin(): string {
  return ENV.API_BASE_URL.replace(/\/api\/v1\/?$/, '');
}

function resolveQuestionImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/')) {
    return `${getApiOrigin()}${trimmed}`;
  }
  return trimmed;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateClientImageFile(file: File): string | null {
  const lowerName = file.name.trim().toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : '';
  const mime = (file.type || '').toLowerCase();

  if (!ext || !ALLOWED_EXTENSIONS.has(ext) || (mime && !ALLOWED_MIME_TYPES.has(mime))) {
    return 'Format gambar harus WebP, PNG, atau JPEG (.webp, .png, .jpg, .jpeg). SVG dan format lain tidak diizinkan.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Ukuran gambar melebihi batas maksimal 5 MB.';
  }
  return null;
}

export const PictureWordMatchEditor: React.FC = () => {
  const { user } = useAuthStore();
  const isRoot = Boolean(user?.roles.includes('ROOT'));
  const isSchoolAdmin = Boolean(!isRoot && user?.roles.includes('SCHOOL_ADMIN'));
  const isTeacherOnly = Boolean(!isRoot && !isSchoolAdmin && user?.roles.includes('TEACHER'));
  const isDisabledForSchool = Boolean(
    user?.schoolContext?.disabledGameSlugs?.includes('picture-word-match'),
  );

  const [questions, setQuestions] = useState<PwmQuestionItem[]>([]);
  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterSchoolId, setFilterSchoolId] = useState<string>('');
  const [filterOwnerId, setFilterOwnerId] = useState<string>('');

  // Status toggle & delete states
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingQuestion, setDeletingQuestion] = useState<PwmQuestionItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<PwmQuestionItem | null>(null);
  const [formCategory, setFormCategory] = useState<PwmCategory>('pets');
  const [formWord, setFormWord] = useState('');
  const [formTranslation, setFormTranslation] = useState('');
  const [formSortOrder, setFormSortOrder] = useState('0');
  const [formStatus, setFormStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [formSchoolId, setFormSchoolId] = useState('');
  const [formOwnerUserId, setFormOwnerUserId] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');

  // Deferred upload + local preview state (uploads only when Save is clicked)
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const revokeLocalPreview = useCallback((url: string | null) => {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeLocalPreview(localPreviewUrl);
    };
  }, [localPreviewUrl, revokeLocalPreview]);

  // Load schools (ROOT) & teachers (SCHOOL_ADMIN / ROOT)
  useEffect(() => {
    if (isTeacherOnly) return;
    let active = true;
    async function loadReferenceData() {
      try {
        const [teacherList, schoolList] = await Promise.all([
          apiClient.get('/teachers') as Promise<TeacherOption[]>,
          isRoot ? (apiClient.get('/schools') as Promise<SchoolSummary[]>) : Promise.resolve([]),
        ]);
        if (!active) return;
        setTeachers(teacherList);
        if (isRoot) {
          setSchools(schoolList);
        }
      } catch {
        // Non-fatal: editor list still loads using backend permissions
      }
    }
    void loadReferenceData();
    return () => {
      active = false;
    };
  }, [isRoot, isTeacherOnly]);

  const fetchQuestions = useCallback(async () => {
    const params: Record<string, string> = {};
    if (filterCategory) params.category = filterCategory;
    if (filterStatus) params.status = filterStatus;
    if (isRoot && filterSchoolId) params.schoolId = filterSchoolId;
    if (!isTeacherOnly && filterOwnerId) params.ownerUserId = filterOwnerId;

    return (await apiClient.get('/game-questions/picture-word-match', {
      params,
    })) as unknown as PwmQuestionItem[];
  }, [filterCategory, filterOwnerId, filterSchoolId, filterStatus, isRoot, isTeacherOnly]);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchQuestions();
      setQuestions(list);
      setBrokenImages({});
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar soal Picture Word Match'));
    } finally {
      setLoading(false);
    }
  }, [fetchQuestions]);

  useEffect(() => {
    let active = true;
    fetchQuestions()
      .then((list) => {
        if (!active) return;
        setQuestions(list);
        setBrokenImages({});
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Gagal memuat daftar soal Picture Word Match'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchQuestions]);

  // Close Add/Edit modal cleanly on Escape
  const closeModal = useCallback(() => {
    if (formSaving) return;
    setIsModalOpen(false);
    setEditingQuestion(null);
    setPendingFile(null);
    setLocalPreviewUrl((prev) => {
      revokeLocalPreview(prev);
      return null;
    });
    setFormError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [formSaving, revokeLocalPreview]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeModal, isModalOpen]);

  const activeTeachersForFilter = useMemo(() => {
    const activeOnly = teachers.filter(
      (t) =>
        (!t.status || t.status === 'ACTIVE') &&
        (!t.user.status || t.user.status === 'ACTIVE'),
    );
    if (isRoot && filterSchoolId) {
      return activeOnly.filter((t) => t.schoolId === filterSchoolId);
    }
    return activeOnly;
  }, [filterSchoolId, isRoot, teachers]);

  const activeTeachersForForm = useMemo(() => {
    const activeOnly = teachers.filter(
      (t) =>
        (!t.status || t.status === 'ACTIVE') &&
        (!t.user.status || t.user.status === 'ACTIVE'),
    );
    if (isRoot) {
      if (!formSchoolId) return [];
      return activeOnly.filter((t) => t.schoolId === formSchoolId);
    }
    return activeOnly;
  }, [formSchoolId, isRoot, teachers]);

  const openCreateModal = () => {
    setError(null);
    setSuccessMsg(null);
    setEditingQuestion(null);
    setFormCategory(
      (filterCategory as PwmCategory) || 'pets',
    );
    setFormWord('');
    setFormTranslation('');
    setFormSortOrder(String(questions.length));
    setFormStatus('ACTIVE');
    const defaultSchool = isRoot ? filterSchoolId || schools[0]?.id || '' : user?.schoolId || '';
    setFormSchoolId(defaultSchool);
    setFormOwnerUserId(!isTeacherOnly && filterOwnerId ? filterOwnerId : '');
    setFormImageUrl('');
    setPendingFile(null);
    setLocalPreviewUrl((prev) => {
      revokeLocalPreview(prev);
      return null;
    });
    setFormError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsModalOpen(true);
  };

  const openEditModal = (question: PwmQuestionItem) => {
    setError(null);
    setSuccessMsg(null);
    setEditingQuestion(question);
    setFormCategory(question.category);
    setFormWord(question.word);
    setFormTranslation(question.translation);
    setFormSortOrder(String(question.sortOrder));
    setFormStatus(question.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE');
    setFormSchoolId(question.schoolId);
    setFormOwnerUserId(question.ownerUserId);
    setFormImageUrl(question.imageUrl);
    setPendingFile(null);
    setLocalPreviewUrl((prev) => {
      revokeLocalPreview(prev);
      return null;
    });
    setFormError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsModalOpen(true);
  };

  const handleSelectImageFile = (file: File) => {
    const validationError = validateClientImageFile(file);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError(null);
    const nextUrl = URL.createObjectURL(file);
    setPendingFile(file);
    setLocalPreviewUrl((prev) => {
      revokeLocalPreview(prev);
      return nextUrl;
    });
  };

  const handleClearPendingFile = () => {
    setPendingFile(null);
    setLocalPreviewUrl((prev) => {
      revokeLocalPreview(prev);
      return null;
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedWord = formWord.trim();
    const trimmedTranslation = formTranslation.trim();
    const parsedOrder = Number.parseInt(formSortOrder, 10);
    const safeSortOrder = Number.isNaN(parsedOrder) || parsedOrder < 0 ? 0 : parsedOrder;

    if (!trimmedWord) {
      setFormError('Kata bahasa Inggris wajib diisi.');
      return;
    }
    if (!trimmedTranslation) {
      setFormError('Terjemahan bahasa Indonesia wajib diisi.');
      return;
    }
    if (isRoot && !editingQuestion && !formSchoolId) {
      setFormError('Pilih sekolah tujuan terlebih dahulu.');
      return;
    }
    if (!editingQuestion && !pendingFile) {
      setFormError('Pilih file gambar (WebP, PNG, atau JPEG) terlebih dahulu.');
      return;
    }
    if (editingQuestion && !pendingFile && !formImageUrl.trim()) {
      setFormError('Gambar soal wajib tersedia.');
      return;
    }

    setFormSaving(true);
    setFormError(null);

    try {
      let resolvedImageUrl = formImageUrl.trim();

      if (pendingFile) {
        const uploadData = new FormData();
        if (isRoot) {
          const uploadSchoolId = editingQuestion ? editingQuestion.schoolId : formSchoolId;
          if (uploadSchoolId) {
            uploadData.append('schoolId', uploadSchoolId);
          }
        }
        uploadData.append('file', pendingFile);

        const uploaded = (await apiClient.post(
          '/game-questions/picture-word-match/upload-image',
          uploadData,
          { headers: { 'Content-Type': 'multipart/form-data' } },
        )) as unknown as { publicUrl: string };
        resolvedImageUrl = uploaded.publicUrl;
      }

      if (editingQuestion) {
        await apiClient.patch(`/game-questions/picture-word-match/${editingQuestion.id}`, {
          category: formCategory,
          word: trimmedWord,
          translation: trimmedTranslation,
          imageUrl: resolvedImageUrl,
          sortOrder: safeSortOrder,
          status: formStatus,
        });
        setSuccessMsg(`Soal "${trimmedWord}" berhasil diperbarui.`);
      } else {
        const payload: Record<string, unknown> = {
          category: formCategory,
          word: trimmedWord,
          translation: trimmedTranslation,
          imageUrl: resolvedImageUrl,
          sortOrder: safeSortOrder,
          status: formStatus,
        };
        if (isRoot) {
          payload.schoolId = formSchoolId;
        }
        if ((isRoot || isSchoolAdmin) && formOwnerUserId) {
          payload.ownerUserId = formOwnerUserId;
        }
        await apiClient.post('/game-questions/picture-word-match', payload);
        setSuccessMsg(`Soal "${trimmedWord}" berhasil ditambahkan.`);
      }

      setIsModalOpen(false);
      setEditingQuestion(null);
      setPendingFile(null);
      setLocalPreviewUrl((prev) => {
        revokeLocalPreview(prev);
        return null;
      });
      await loadQuestions();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan soal Picture Word Match'));
    } finally {
      setFormSaving(false);
    }
  };

  const handleToggleStatus = async (question: PwmQuestionItem) => {
    const nextStatus = question.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setTogglingId(question.id);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.patch(`/game-questions/picture-word-match/${question.id}`, {
        status: nextStatus,
      });
      setSuccessMsg(
        `Soal "${question.word}" diubah menjadi ${nextStatus === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}.`,
      );
      await loadQuestions();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengubah status soal'));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingQuestion) return;
    setIsDeleting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.delete(`/game-questions/picture-word-match/${deletingQuestion.id}`);
      setSuccessMsg(`Soal "${deletingQuestion.word}" berhasil dihapus.`);
      setDeletingQuestion(null);
      await loadQuestions();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menghapus soal'));
      setDeletingQuestion(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const activePreviewUrl = localPreviewUrl ?? resolveQuestionImageUrl(formImageUrl);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Edit Soal: Pasangkan Gambar &amp; Kata
            </h1>
            {isDisabledForSchool ? (
              <Badge variant="warning" className="gap-1">
                <Lock className="w-3 h-3" />
                <span>Game Nonaktif</span>
              </Badge>
            ) : (
              <Badge variant="success">Aktif</Badge>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {isTeacherOnly
              ? 'Kelola kosakata dan gambar khusus untuk kode akses Game Center akun Anda tanpa mengubah 30 soal hewan bawaan.'
              : isSchoolAdmin
                ? `Kelola soal Picture Word Match milik Anda atau guru di ${user?.schoolContext?.schoolName ?? 'sekolah Anda'}.`
                : 'Kelola soal Picture Word Match berdasarkan sekolah dan guru pemilik.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => void loadQuestions()}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={openCreateModal}
            className="gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Soal</span>
          </Button>
        </div>
      </div>

      {isDisabledForSchool && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-semibold text-amber-800">
          Game ini sedang dinonaktifkan oleh Administrator TIRTANUSA untuk sekolah Anda. Soal tetap
          dapat dikelola di sini, tetapi tidak tampil di Game Center sebelum game diaktifkan kembali.
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 break-words">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-700 break-words">
          {successMsg}
        </div>
      )}

      {/* Filter Bar */}
      <Card className="p-4 space-y-3">
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${
            isRoot ? 'lg:grid-cols-4' : isSchoolAdmin ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          }`}
        >
          {isRoot && (
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-600">Filter Sekolah</label>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 min-w-0">
                  <SearchableSchoolDropdown
                    schools={schools}
                    value={filterSchoolId}
                    onChange={(schoolId) => {
                      setFilterSchoolId(schoolId);
                      setFilterOwnerId('');
                    }}
                    placeholder="Semua Sekolah"
                  />
                </div>
                {filterSchoolId && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterSchoolId('');
                      setFilterOwnerId('');
                    }}
                    title="Reset filter sekolah"
                    aria-label="Reset filter sekolah"
                    className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {!isTeacherOnly && (
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-600">Filter Pemilik Soal</label>
              <select
                value={filterOwnerId}
                onChange={(e) => setFilterOwnerId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Semua Pemilik</option>
                {user?.id && <option value={user.id}>Milik Saya ({user.fullName})</option>}
                {activeTeachersForFilter.map((t) => (
                  <option key={t.user.id} value={t.user.id}>
                    {t.user.fullName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-600">Kategori Hewan</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Semua Kategori</option>
              {PWM_CATEGORY_OPTIONS.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-600">Status Soal</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Semua Status</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Nonaktif</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Question List */}
      {loading ? (
        <Card className="p-10 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-500">
            Memuat daftar soal Picture Word Match...
          </p>
        </Card>
      ) : questions.length === 0 ? (
        <Card className="p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Gamepad2 className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              Belum Ada Soal Kustom
            </h2>
            <p className="text-sm text-slate-500">
              Tambahkan soal gambar dan kata Bahasa Inggris Anda sendiri, atau atur filter di atas.
              Saat belum ada soal kustom aktif, permainan tetap menampilkan 30 hewan bawaan.
            </p>
          </div>
          <div>
            <Button type="button" variant="primary" size="md" onClick={openCreateModal} className="gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Tambah Soal Pertama</span>
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {questions.map((item) => {
            const imgSrc = resolveQuestionImageUrl(item.imageUrl);
            const isBroken = Boolean(brokenImages[item.id]);
            const isActive = item.status === 'ACTIVE';

            return (
              <Card key={item.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  {/* Image Thumbnail */}
                  <div className="relative aspect-[4/3] w-full rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                    {imgSrc && !isBroken ? (
                      <img
                        src={imgSrc}
                        alt={item.word}
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <div className="text-slate-400 flex flex-col items-center gap-1 p-3 text-center">
                        <ImagePlus className="w-7 h-7" />
                        <span className="text-xs font-semibold">Gambar tidak dapat dimuat</span>
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 border border-slate-200 text-[11px] font-mono font-bold text-slate-700">
                      #{item.sortOrder}
                    </span>
                    <div className="absolute top-2 right-2">
                      {isActive ? (
                        <Badge variant="success">Aktif</Badge>
                      ) : (
                        <Badge variant="warning">Nonaktif</Badge>
                      )}
                    </div>
                  </div>

                  {/* Word & Category Info */}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="info">{getCategoryLabel(item.category)}</Badge>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 break-words">
                      {item.word}
                    </h3>
                    <p className="text-sm font-semibold text-slate-600 break-words">
                      Arti: {item.translation}
                    </p>
                    {!isTeacherOnly && (
                      <p className="text-xs text-slate-500 truncate">
                        Pemilik: {item.owner?.fullName ?? item.ownerUserId}
                        {isRoot && item.school ? ` • ${item.school.name}` : ''}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleToggleStatus(item)}
                    disabled={togglingId === item.id}
                    className="flex-1 gap-1.5 min-w-[110px]"
                  >
                    {isActive ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Nonaktifkan</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Aktifkan</span>
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditModal(item)}
                    aria-label={`Edit ${item.word}`}
                    className="gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => setDeletingQuestion(item)}
                    aria-label={`Hapus ${item.word}`}
                    className="gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Soal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingQuestion ? 'Edit Soal Picture Word Match' : 'Tambah Soal Picture Word Match'}
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl"
          >
            <div className="sticky top-0 z-10 px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="min-w-0">
                <h2 className="font-black text-slate-900 truncate">
                  {editingQuestion ? 'Edit Soal Picture Word Match' : 'Tambah Soal Baru'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Gambar hanya diunggah ke server saat Anda menekan tombol Simpan.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={formSaving}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm font-semibold text-rose-700 break-words">
                  {formError}
                </div>
              )}

              {/* ROOT: School selection on create */}
              {isRoot && !editingQuestion && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Sekolah Tujuan
                  </label>
                  <SearchableSchoolDropdown
                    schools={schools}
                    value={formSchoolId}
                    onChange={(schoolId) => {
                      setFormSchoolId(schoolId);
                      setFormOwnerUserId('');
                    }}
                    placeholder="-- Pilih Sekolah Tujuan --"
                  />
                </div>
              )}

              {/* SCHOOL_ADMIN / ROOT: Owner teacher selection on create */}
              {!isTeacherOnly && !editingQuestion && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pemilik Soal (Kode Akses IFP)
                  </label>
                  <select
                    value={formOwnerUserId}
                    onChange={(e) => setFormOwnerUserId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Akun Saya ({user?.fullName ?? 'Admin'})</option>
                    {activeTeachersForForm.map((t) => (
                      <option key={t.user.id} value={t.user.id}>
                        Guru: {t.user.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Image Upload & Pre-Save Preview */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Gambar Hewan (WebP, PNG, JPEG — Maks. 5 MB)
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!formSaving) setIsDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDragging(false);
                    if (formSaving) return;
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) handleSelectImageFile(dropped);
                  }}
                  className={`rounded-2xl border-2 border-dashed p-4 transition-colors ${
                    isDragging
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400'
                  }`}
                >
                  {activePreviewUrl ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="w-36 h-28 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          src={activePreviewUrl}
                          alt="Pratinjau gambar soal"
                          className="w-full h-full object-contain p-1.5"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
                        {pendingFile ? (
                          <>
                            <p className="text-xs font-bold text-emerald-700">
                              Siap diunggah saat Simpan:
                            </p>
                            <p className="text-xs font-semibold text-slate-800 truncate">
                              {pendingFile.name} ({formatFileSize(pendingFile.size)})
                            </p>
                          </>
                        ) : (
                          <p className="text-xs font-semibold text-slate-600">
                            Menggunakan gambar tersimpan saat ini. Pilih gambar baru jika ingin mengganti.
                          </p>
                        )}
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={formSaving}
                          >
                            Ganti Gambar
                          </Button>
                          {pendingFile && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={handleClearPendingFile}
                              disabled={formSaving}
                            >
                              Batalkan Pilihan Baru
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-3 space-y-2">
                      <UploadCloud className="w-8 h-8 text-indigo-500 mx-auto" />
                      <p className="text-xs sm:text-sm font-bold text-slate-700">
                        Seret gambar ke sini atau klik untuk memilih file
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Mendukung .webp, .png, .jpg, .jpeg (maksimal 5 MB)
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={formSaving}
                      >
                        Pilih Gambar
                      </Button>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".webp,.png,.jpg,.jpeg,image/webp,image/png,image/jpeg"
                    onChange={(e) => {
                      const picked = e.target.files?.[0];
                      if (picked) handleSelectImageFile(picked);
                    }}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Word & Translation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kata Bahasa Inggris
                  </label>
                  <Input
                    required
                    maxLength={120}
                    placeholder="Mis. Rabbit"
                    value={formWord}
                    onChange={(e) => setFormWord(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Terjemahan Bahasa Indonesia
                  </label>
                  <Input
                    required
                    maxLength={120}
                    placeholder="Mis. Kelinci"
                    value={formTranslation}
                    onChange={(e) => setFormTranslation(e.target.value)}
                  />
                </div>
              </div>

              {/* Category, Sort Order, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as PwmCategory)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {PWM_CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Urutan Soal
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={formSortOrder}
                    onChange={(e) => setFormSortOrder(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="ACTIVE">Aktif</option>
                    <option value="INACTIVE">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={closeModal}
                  disabled={formSaving}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={formSaving}
                >
                  Simpan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Soal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingQuestion)}
        title="Hapus Soal Picture Word Match?"
        description={
          deletingQuestion
            ? `Apakah Anda yakin ingin menghapus soal "${deletingQuestion.word}" (${deletingQuestion.translation})?`
            : ''
        }
        isDeleting={isDeleting}
        onCancel={() => setDeletingQuestion(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
};
