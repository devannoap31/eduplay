import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Plus,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';

interface SubjectItem {
  id: string;
  code: string;
  name: string;
  gradeLevels?: string[] | null;
}

interface ClassItem {
  id: string;
  name: string;
  level: string;
}

interface MaterialItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  contentUrl: string | null;
  status: string;
  subject?: { id: string; name: string };
  targetClasses?: Array<{
    class: { id: string; name: string; level: string };
  }>;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MaterialsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isTeacherOnly = Boolean(
    user?.roles.includes('TEACHER') &&
      !user?.roles.includes('ROOT') &&
      !user?.roles.includes('SCHOOL_ADMIN'),
  );

  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contentUrl, setContentUrl] = useState('');

  // Upload & Drag-and-Drop state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [subjList, classList, matList] = await Promise.all([
        apiClient.get('/subjects') as Promise<SubjectItem[]>,
        apiClient.get('/classes') as Promise<ClassItem[]>,
        apiClient.get('/materials') as Promise<MaterialItem[]>,
      ]);
      setSubjects(subjList);
      setClasses(classList);
      setMaterials(matList);
      if (!subjectId && subjList.length > 0) {
        setSubjectId(subjList[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat materi pembelajaran'));
    }
  }, [subjectId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId) ?? null,
    [subjects, subjectId],
  );

  // Filter classes by selected subject's gradeLevels (and already scoped to teacher's classes by /classes API)
  const availableClasses = useMemo(() => {
    if (!activeSubject) return [];
    const levels = activeSubject.gradeLevels;
    if (!Array.isArray(levels) || levels.length === 0) {
      return classes;
    }
    const allowed = new Set(levels.map((lvl) => lvl.trim().toLowerCase()));
    return classes.filter((cls) => allowed.has(cls.level.trim().toLowerCase()));
  }, [activeSubject, classes]);

  // Keep selectedClassIds valid & auto-select if TEACHER only has 1 available class
  useEffect(() => {
    const validIds = new Set(availableClasses.map((c) => c.id));
    if (isTeacherOnly && availableClasses.length === 1) {
      setSelectedClassIds([availableClasses[0].id]);
      return;
    }
    setSelectedClassIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [availableClasses, isTeacherOnly]);

  const toggleClassId = (id: string) => {
    setSelectedClassIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const uploadSingleFile = async (file: File) => {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Ukuran file melebihi batas maksimal 10 MB.');
      return;
    }
    try {
      setUploading(true);
      setError(null);
      setSuccessMsg(null);
      const formData = new FormData();
      formData.append('file', file);
      const res = (await apiClient.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })) as unknown as { publicUrl: string };
      setContentUrl(res.publicUrl);
      setUploadedFile({ name: file.name, size: file.size });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengunggah file media'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadSingleFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await uploadSingleFile(file);
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setContentUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) {
      setError('Pilih mata pelajaran terlebih dahulu.');
      return;
    }
    if (selectedClassIds.length === 0) {
      setError('Pilih minimal 1 kelas tujuan materi.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.post('/materials', {
        subjectId,
        classIds: selectedClassIds,
        title: title.trim(),
        description: description.trim() || undefined,
        contentUrl: contentUrl.trim() || undefined,
      });
      setTitle('');
      setDescription('');
      setContentUrl('');
      setUploadedFile(null);
      if (!(isTeacherOnly && availableClasses.length === 1)) {
        setSelectedClassIds([]);
      }
      setSuccessMsg('Materi berhasil dipublikasikan.');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambah materi'));
    } finally {
      setSubmitting(false);
    }
  };

  const allAvailableSelected =
    availableClasses.length > 0 &&
    availableClasses.every((c) => selectedClassIds.includes(c.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">Materi Pembelajaran</h1>
        <p className="text-sm text-slate-500">
          Kelola dan bagikan materi ke satu atau beberapa kelas sesuai mata pelajaran.
        </p>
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

      <Card className="p-4 sm:p-6 space-y-5">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />
          <span>Tambah Materi Baru</span>
        </h2>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mata Pelajaran
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                required
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Judul Materi</label>
              <Input
                required
                placeholder="Judul materi pembelajaran"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ringkasan Materi (Opsional)
              </label>
              <Input
                placeholder="Deskripsi singkat atau instruksi belajar"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Kelas Tujuan (auto-filled if teacher has 1 class, multi-select otherwise) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-bold text-slate-700">
                Kelas Tujuan (wajib, bisa pilih lebih dari 1)
              </label>
              {availableClasses.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedClassIds(
                      allAvailableSelected ? [] : availableClasses.map((c) => c.id),
                    )
                  }
                  className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  {allAvailableSelected ? 'Hapus Semua' : 'Pilih Semua'}
                </button>
              )}
            </div>

            {availableClasses.length === 0 ? (
              <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
                {isTeacherOnly
                  ? 'Tidak ada kelas yang Anda ajar untuk jenjang mata pelajaran ini.'
                  : 'Belum ada kelas yang sesuai dengan jenjang mata pelajaran ini.'}
              </div>
            ) : isTeacherOnly && availableClasses.length === 1 ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-800">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Otomatis dikirim ke kelas Anda: {availableClasses[0].name} (
                  {availableClasses[0].level})
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {availableClasses.map((cls) => {
                  const selected = selectedClassIds.includes(cls.id);
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => toggleClassId(cls.id)}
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

          {/* Drag & Drop File Upload (iLovePDF-style) */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Upload File Materi (Opsional, maks. 10 MB)
            </label>

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileInputChange}
              disabled={uploading}
            />

            {uploadedFile ? (
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-900 truncate">
                      {uploadedFile.name}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5 mt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Berhasil diunggah &bull; {formatFileSize(uploadedFile.size)}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Ganti File</span>
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={uploading}
                    onClick={handleRemoveFile}
                    className="gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </Button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !uploading && fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-3xl border-2 border-dashed p-8 sm:p-10 text-center transition-all cursor-pointer select-none ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-50 scale-[1.01] shadow-inner'
                    : 'border-slate-300 bg-slate-50/80 hover:border-indigo-400 hover:bg-indigo-50/40'
                } ${uploading ? 'opacity-70 cursor-wait' : ''}`}
              >
                <div className="flex flex-col items-center gap-3">
                  <div
                    className={`p-4 rounded-2xl transition-colors ${
                      isDragging
                        ? 'bg-indigo-600 text-white'
                        : 'bg-indigo-100 text-indigo-600'
                    }`}
                  >
                    <UploadCloud className="w-9 h-9" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base sm:text-lg font-black text-slate-900">
                      {uploading
                        ? 'Mengunggah file materi...'
                        : isDragging
                          ? 'Lepaskan file di sini!'
                          : 'Tarik & letakkan file di sini'}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">
                      atau klik tombol di bawah untuk memilih file (PDF, Gambar, Audio, Video &bull; maks. 10 MB)
                    </p>
                  </div>
                  {!uploading && (
                    <span className="mt-1 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition">
                      <UploadCloud className="w-4 h-4" />
                      <span>Pilih File Materi</span>
                    </span>
                  )}
                </div>
              </div>
            )}

            <div>
              <Input
                placeholder="Atau tempel URL tautan eksternal (opsional)"
                value={contentUrl}
                onChange={(e) => {
                  setContentUrl(e.target.value);
                  if (!e.target.value.trim()) setUploadedFile(null);
                }}
              />
            </div>
          </div>

          <div>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting || uploading}
              className="gap-1.5 w-full sm:w-auto"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{submitting ? 'Mempublikasikan...' : 'Publikasikan Materi'}</span>
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-4 sm:p-6">
        <h2 className="font-bold text-slate-900 mb-4">Daftar Materi ({materials.length})</h2>
        {materials.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada materi tersimpan.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {materials.map((m) => (
              <div
                key={m.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 break-words">{m.title}</span>
                    {m.subject && (
                      <Badge variant="primary" className="shrink-0">
                        {m.subject.name}
                      </Badge>
                    )}
                    {(m.targetClasses ?? []).map(({ class: cls }) => (
                      <Badge key={cls.id} variant="info" className="shrink-0">
                        {cls.name}
                      </Badge>
                    ))}
                  </div>
                  {m.description && (
                    <p className="text-xs text-slate-500 break-words">{m.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                  {m.contentUrl && (
                    <a
                      href={m.contentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Buka File</span>
                    </a>
                  )}
                  <Badge variant={m.status === 'ACTIVE' ? 'success' : 'warning'}>
                    {m.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
