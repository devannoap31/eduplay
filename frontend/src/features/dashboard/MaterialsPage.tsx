import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Plus, Upload } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';

interface SubjectItem {
  id: string;
  code: string;
  name: string;
}

interface MaterialItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  contentUrl: string | null;
  status: string;
  subject?: { id: string; name: string };
}

export const MaterialsPage: React.FC = () => {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contentUrl, setContentUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [subjList, matList] = await Promise.all([
        apiClient.get('/subjects') as Promise<SubjectItem[]>,
        apiClient.get('/materials') as Promise<MaterialItem[]>,
      ]);
      setSubjects(subjList);
      setMaterials(matList);
      if (!subjectId && subjList.length > 0) {
        setSubjectId(subjList[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat materi pembelajaran'));
    }
  }, [subjectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setError(null);
      const formData = new FormData();
      formData.append('file', file);
      const res = (await apiClient.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })) as unknown as { publicUrl: string };
      setContentUrl(res.publicUrl);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengunggah file media'));
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) return;
    try {
      await apiClient.post('/materials', {
        subjectId,
        title: title.trim(),
        description: description.trim() || undefined,
        contentUrl: contentUrl.trim() || undefined,
      });
      setTitle('');
      setDescription('');
      setContentUrl('');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambah materi'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">Materi Pembelajaran</h1>
        <p className="text-sm text-slate-500">
          Kelola materi Matematika, Bahasa Inggris, IPAS, dan mata pelajaran lainnya.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 break-words">
          {error}
        </div>
      )}

      <Card className="p-4 sm:p-5 space-y-4">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />
          <span>Tambah Materi Baru</span>
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
          <Input
            required
            placeholder="Judul materi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            placeholder="Ringkasan materi (opsional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input
            placeholder="URL media/video/dokumen (opsional)"
            value={contentUrl}
            onChange={(e) => setContentUrl(e.target.value)}
          />
          <label className="md:col-span-2 flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 text-xs font-bold text-indigo-700 cursor-pointer hover:bg-indigo-50">
            <Upload className="w-4 h-4 shrink-0" />
            <span className="min-w-0 break-words">
              {uploading
                ? 'Mengunggah file...'
                : 'Atau unggah file media (Gambar / Audio / Video / PDF maks. 10MB)'}
            </span>
            <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
          </label>
          <div className="md:col-span-2">
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full sm:w-auto">
              <Plus className="w-4 h-4 shrink-0" />
              <span>Publikasikan Materi</span>
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-4 sm:p-5">
        <h2 className="font-bold text-slate-900 mb-4">Daftar Materi ({materials.length})</h2>
        {materials.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada materi tersimpan.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {materials.map((m) => (
              <div
                key={m.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 break-words">{m.title}</span>
                    {m.subject && (
                      <Badge variant="primary" className="shrink-0">
                        {m.subject.name}
                      </Badge>
                    )}
                  </div>
                  {m.description && (
                    <p className="text-xs text-slate-500 mt-0.5 break-words">{m.description}</p>
                  )}
                </div>
                <Badge
                  variant={m.status === 'ACTIVE' ? 'success' : 'warning'}
                  className="self-start sm:self-center shrink-0"
                >
                  {m.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
