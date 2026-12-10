import React, { useCallback, useEffect, useState } from 'react';
import { Plus, School } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';

interface SchoolModuleItem {
  id: string;
  moduleCode: string;
  isEnabled: boolean;
}

interface SchoolItem {
  id: string;
  code: string;
  name: string;
  stage: string;
  status: string;
  schoolModules: SchoolModuleItem[];
}

export const SchoolsModulesPage: React.FC = () => {
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadSchools = useCallback(async () => {
    try {
      setError(null);
      const list = (await apiClient.get('/schools')) as SchoolItem[];
      setSchools(list);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar sekolah'));
    }
  }, []);

  useEffect(() => {
    loadSchools();
  }, [loadSchools]);

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/schools', {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        stage: 'TK',
      });
      setCode('');
      setName('');
      await loadSchools();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambah sekolah'));
    }
  };

  const handleToggleModule = async (schoolId: string, mod: SchoolModuleItem) => {
    try {
      await apiClient.put(`/admin/schools/${schoolId}/modules/${mod.moduleCode}`, {
        isEnabled: !mod.isEnabled,
      });
      await loadSchools();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memperbarui status modul'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Sekolah &amp; Aktivasi Modul (Root)</h1>
        <p className="text-sm text-slate-500">
          Kelola tenant sekolah dan nyalakan/matikan modul per sekolah.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <Card className="p-5 space-y-4">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <School className="w-5 h-5 text-indigo-600" />
          <span>Tambah Sekolah Baru</span>
        </h2>
        <form onSubmit={handleCreateSchool} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            required
            placeholder="Kode (mis. TK-HARAPAN)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <Input
            required
            placeholder="Nama sekolah"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" variant="primary" size="md" className="gap-1.5">
            <Plus className="w-4 h-4" />
            <span>Daftarkan Sekolah</span>
          </Button>
        </form>
      </Card>

      <div className="space-y-4">
        {schools.map((school) => (
          <Card key={school.id} className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-black text-slate-900">{school.name}</h3>
                <p className="text-xs text-slate-500">
                  Kode: {school.code} &bull; Jenjang: {school.stage}
                </p>
              </div>
              <Badge variant="primary">{school.status}</Badge>
            </div>

            <div className="flex flex-wrap gap-2">
              {school.schoolModules.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleToggleModule(school.id, mod)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                    mod.isEnabled
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  {mod.moduleCode}: {mod.isEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
