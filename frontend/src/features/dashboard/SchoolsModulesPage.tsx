import React, { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Gamepad2, Plus, School, UserPlus } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import type { SchoolSubscriptionDto } from '../authentication/auth.store';

type SubscriptionPlanType =
  | 'TRIAL_7_DAYS'
  | 'MONTH_1'
  | 'MONTH_3'
  | 'MONTH_6'
  | 'YEAR_1'
  | 'UNLIMITED';

interface SchoolModuleItem {
  id: string;
  moduleCode: string;
  isEnabled: boolean;
}

interface SchoolGameAccessItem {
  id: string;
  gameSlug: string;
  isEnabled: boolean;
}

interface SchoolItem {
  id: string;
  code: string;
  name: string;
  stage: string;
  status: string;
  subscriptionPlan: SubscriptionPlanType;
  subscription?: SchoolSubscriptionDto;
  schoolModules: SchoolModuleItem[];
  gameAccesses?: SchoolGameAccessItem[];
}

const SUBSCRIPTION_OPTIONS: Array<{ value: SubscriptionPlanType; label: string }> = [
  { value: 'TRIAL_7_DAYS', label: '7 Hari Percobaan Gratis' },
  { value: 'MONTH_1', label: '1 Bulan' },
  { value: 'MONTH_3', label: '3 Bulan' },
  { value: 'MONTH_6', label: '6 Bulan' },
  { value: 'YEAR_1', label: '1 Tahun' },
  { value: 'UNLIMITED', label: 'Selamanya Terbuka (Mitra)' },
];

const GAME_ITEMS: Array<{ slug: string; label: string }> = [
  { slug: 'number-ordering', label: 'Susun Angka' },
  { slug: 'picture-word-match', label: 'Pasangkan Gambar & Kata' },
  { slug: 'guided-writing', label: 'Belajar Menulis' },
  { slug: 'sort-it', label: 'Kelompokkan Benda' },
  { slug: 'number-rush', label: 'Number Rush' },
  { slug: 'mathquest', label: 'MathQuest 3D' },
  { slug: 'monster-tavern', label: 'Kedai Pantai Ceria' },
];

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
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlanType>('TRIAL_7_DAYS');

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
        subscriptionPlan,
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

  const handleUpdateSubscription = async (schoolId: string, plan: SubscriptionPlanType) => {
    try {
      setError(null);
      await apiClient.patch(`/schools/${schoolId}/subscription`, { plan });
      setSuccessMsg('Masa aktif sekolah berhasil diperbarui.');
      await loadSchools();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memperbarui masa aktif sekolah'));
    }
  };

  const handleToggleGame = async (
    schoolId: string,
    gameSlug: string,
    currentEnabled: boolean,
  ) => {
    try {
      setError(null);
      await apiClient.patch(`/schools/${schoolId}/games/${gameSlug}`, {
        isEnabled: !currentEnabled,
      });
      await loadSchools();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memperbarui akses game'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">
          Sekolah &amp; Aktivasi Modul (Root)
        </h1>
        <p className="text-sm text-slate-500">
          Daftarkan sekolah (TK/SD/SMP), buatkan akun Admin Sekolah, dan nyalakan/matikan modul.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="p-4 sm:p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <School className="w-5 h-5 text-indigo-600 shrink-0" />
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
              className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
            >
              <option value="TK">Jenjang: TK</option>
              <option value="SD">Jenjang: SD</option>
              <option value="SMP">Jenjang: SMP</option>
            </select>
            <select
              value={subscriptionPlan}
              onChange={(e) => setSubscriptionPlan(e.target.value as SubscriptionPlanType)}
              className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
            >
              {SUBSCRIPTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Masa Aktif: {opt.label}
                </option>
              ))}
            </select>
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full sm:col-span-2">
              <Plus className="w-4 h-4 shrink-0" />
              <span>Daftarkan Sekolah</span>
            </Button>
          </form>
        </Card>

        <Card className="p-4 sm:p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Buat Akun Admin Sekolah</span>
          </h2>
          <form onSubmit={handleCreateAdmin} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={adminSchoolId}
              onChange={(e) => setAdminSchoolId(e.target.value)}
              className="w-full min-w-0 sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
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
            <div className="sm:col-span-2">
              <Input
                type="password"
                required
                minLength={6}
                placeholder="Password (min. 6 karakter)"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full sm:col-span-2">
              <Plus className="w-4 h-4 shrink-0" />
              <span>Buat Akun Admin</span>
            </Button>
          </form>
        </Card>
      </div>

      <div className="space-y-4">
        {schools.map((school) => {
          const sub = school.subscription;
          return (
            <Card key={school.id} className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-black text-slate-900 break-words">{school.name}</h3>
                  <p className="text-xs text-slate-500 break-words">
                    Kode: {school.code} &bull; Jenjang: {school.stage}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full md:w-auto shrink-0">
                  <div className="flex items-center gap-1.5 min-w-0 w-full sm:w-auto text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2">
                    <CalendarClock className="w-4 h-4 text-indigo-600 shrink-0" />
                    <select
                      value={school.subscriptionPlan}
                      onChange={(e) =>
                        handleUpdateSubscription(
                          school.id,
                          e.target.value as SubscriptionPlanType,
                        )
                      }
                      aria-label={`Masa aktif ${school.name}`}
                      className="w-full sm:w-auto min-w-0 bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      {SUBSCRIPTION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {sub && (
                    <Badge
                      variant={
                        sub.status === 'UNLIMITED' || sub.status === 'ACTIVE'
                          ? 'success'
                          : 'warning'
                      }
                      className="shrink-0 self-start sm:self-center"
                    >
                      {sub.status === 'UNLIMITED'
                        ? 'Selamanya'
                        : sub.status === 'ACTIVE'
                          ? `Sisa ${sub.daysRemaining ?? 0} Hari`
                          : sub.status === 'GRACE_PERIOD'
                            ? `Tenggang ${sub.graceDaysRemaining ?? 0} Hari`
                            : 'Kedaluwarsa'}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Modul Dashboard (Admin Sekolah &amp; Guru)
                </p>
                <div className="flex flex-wrap gap-2">
                  {school.schoolModules.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => handleToggleModule(school.id, mod)}
                      title={`Kode modul: ${mod.moduleCode}`}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors text-left cursor-pointer ${
                        mod.isEnabled
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {getModuleLabel(mod.moduleCode)}: {mod.isEnabled ? 'Aktif' : 'Nonaktif'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>Akses Game Center (7 Game)</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {GAME_ITEMS.map((g) => {
                    const record = school.gameAccesses?.find((ga) => ga.gameSlug === g.slug);
                    const isEnabled = record ? record.isEnabled : true;
                    return (
                      <button
                        key={g.slug}
                        type="button"
                        onClick={() => handleToggleGame(school.id, g.slug, isEnabled)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors text-left cursor-pointer ${
                          isEnabled
                            ? 'bg-sky-50 text-sky-700 border-sky-300'
                            : 'bg-rose-50 text-rose-600 border-rose-200'
                        }`}
                      >
                        {g.label}: {isEnabled ? 'Aktif' : 'Terkunci'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
