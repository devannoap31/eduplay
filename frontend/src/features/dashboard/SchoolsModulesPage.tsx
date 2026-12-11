import React, { useCallback, useEffect, useState } from 'react';
import { Plus, School, UserPlus } from 'lucide-react';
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

const MODULE_LABELS: Record<string, string> = {
  M04: 'Materi Belajar',
  M05: 'Upload Media',
  M06: 'Aktivitas Interaktif',
  M07: 'Koleksi Game',
  M08: 'Sesi Permainan',
  M09: 'Kuis & Tugas',
  M10: 'Laporan & Observasi',
  M11: 'Kiosk IFP TK',
  M12: 'Portal Wali Murid',
};

function getModuleLabel(code: string): string {
  return MODULE_LABELS[code] ?? code;
}

export const SchoolsModulesPage: React.FC = () => {
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [stage, setStage] = useState<'TK' | 'SD' | 'SMP'>('TK');

  const [adminSchoolId, setAdminSchoolId] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadSchools = useCallback(async () => {
    try {
      setError(null);
      const list = (await apiClient.get('/schools')) as SchoolItem[];
      setSchools(list);
      if (!adminSchoolId && list.length > 0) {
        setAdminSchoolId(list[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar sekolah'));
    }
  }, [adminSchoolId]);

  useEffect(() => {
    loadSchools();
  }, [loadSchools]);

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSuccessMsg(null);
      const created = (await apiClient.post('/schools', {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        stage,
      })) as SchoolItem;
      setCode('');
      setName('');
      setAdminSchoolId(created.id);
      setSuccessMsg(`Sekolah "${created.name}" (${created.stage}) berhasil didaftarkan.`);
      await loadSchools();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambah sekolah'));
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSchoolId) return;
    try {
      setError(null);
      setSuccessMsg(null);
      await apiClient.post(`/schools/${adminSchoolId}/admins`, {
        fullName: adminName.trim(),
        email: adminEmail.trim(),
        password: adminPassword,
      });
      setAdminName('');
      setAdminEmail('');
      setAdminPassword('');
      setSuccessMsg('Akun Admin Sekolah berhasil dibuat dan siap digunakan untuk login.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal membuat akun Admin Sekolah'));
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
          Daftarkan sekolah (TK/SD/SMP), buatkan akun Admin Sekolah, dan nyalakan/matikan modul.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-700">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <School className="w-5 h-5 text-indigo-600" />
            <span>Tambah Sekolah Baru</span>
          </h2>
          <form onSubmit={handleCreateSchool} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              required
              placeholder="Kode (mis. SD-HARAPAN)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Input
              required
              placeholder="Nama sekolah"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as 'TK' | 'SD' | 'SMP')}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
            >
              <option value="TK">Jenjang: TK</option>
              <option value="SD">Jenjang: SD</option>
              <option value="SMP">Jenjang: SMP</option>
            </select>
            <Button type="submit" variant="primary" size="md" className="gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Daftarkan Sekolah</span>
            </Button>
          </form>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-600" />
            <span>Buat Akun Admin Sekolah</span>
          </h2>
          <form onSubmit={handleCreateAdmin} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={adminSchoolId}
              onChange={(e) => setAdminSchoolId(e.target.value)}
              className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              required
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.stage} &bull; {s.code})
                </option>
              ))}
            </select>
            <Input
              required
              placeholder="Nama lengkap Admin"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
            />
            <Input
              type="email"
              required
              placeholder="Email Admin Sekolah"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
            />
            <Input
              type="password"
              required
              minLength={6}
              placeholder="Password (min. 6 karakter)"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
            />
            <Button type="submit" variant="primary" size="md" className="gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Buat Akun Admin</span>
            </Button>
          </form>
        </Card>
      </div>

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
                  title={`Kode modul: ${mod.moduleCode}`}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                    mod.isEnabled
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  {getModuleLabel(mod.moduleCode)}: {mod.isEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
