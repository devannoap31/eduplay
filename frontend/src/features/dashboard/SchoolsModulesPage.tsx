import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Plus,
  Power,
  School,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import type { SchoolSubscriptionDto } from '../authentication/auth.store';
import { DeleteConfirmModal } from './root-management.shared';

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
  M11: 'Kode Unik Game Center',
  M12: 'Portal Wali Murid',
  M13: 'Edit Soal Game Center',
};

const TK_VISIBLE_MODULES = ['M07', 'M10', 'M11', 'M12', 'M13'];
const NON_TK_VISIBLE_MODULES = ['M04', 'M05', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12', 'M13'];

function getVisibleModulesForSchool(school: SchoolItem): SchoolModuleItem[] {
  const allowedCodes = school.stage === 'TK' ? TK_VISIBLE_MODULES : NON_TK_VISIBLE_MODULES;
  return allowedCodes.map((code) => {
    const existing = school.schoolModules.find((m) => m.moduleCode === code);
    return (
      existing ?? {
        id: `${school.id}-${code}`,
        moduleCode: code,
        isEnabled: false,
      }
    );
  });
}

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
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createTab, setCreateTab] = useState<'school' | 'admin'>('school');
  const [managingSchoolId, setManagingSchoolId] = useState<string | null>(null);
  const [togglingSchool, setTogglingSchool] = useState<SchoolItem | null>(null);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [deletingSchool, setDeletingSchool] = useState<SchoolItem | null>(null);
  const [isDeletingSchool, setIsDeletingSchool] = useState(false);

  const managingSchool = schools.find((s) => s.id === managingSchoolId) ?? null;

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

  const handleConfirmToggleStatus = async () => {
    if (!togglingSchool) return;
    const nextStatus = togglingSchool.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setIsTogglingStatus(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.patch(`/schools/${togglingSchool.id}/status`, { status: nextStatus });
      setSuccessMsg(
        nextStatus === 'INACTIVE'
          ? `Sekolah "${togglingSchool.name}" berhasil dinonaktifkan. Data tetap tersimpan aman.`
          : `Sekolah "${togglingSchool.name}" berhasil diaktifkan kembali.`,
      );
      setTogglingSchool(null);
      await loadSchools();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengubah status sekolah'));
      setTogglingSchool(null);
    } finally {
      setIsTogglingStatus(false);
    }
  };

  const handleConfirmDeleteSchool = async () => {
    if (!deletingSchool) return;
    setIsDeletingSchool(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await apiClient.delete(`/schools/${deletingSchool.id}`);
      if (adminSchoolId === deletingSchool.id) {
        setAdminSchoolId('');
      }
      if (managingSchoolId === deletingSchool.id) {
        setManagingSchoolId(null);
      }
      setSuccessMsg(`Sekolah "${deletingSchool.name}" beserta seluruh datanya berhasil dihapus.`);
      setDeletingSchool(null);
      await loadSchools();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menghapus sekolah'));
      setDeletingSchool(null);
    } finally {
      setIsDeletingSchool(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            Sekolah &amp; Aktivasi Modul (Root)
          </h1>
          <p className="text-sm text-slate-500">
            Daftarkan sekolah (TK/SD/SMP), buatkan akun Admin Sekolah, dan atur masa aktif, modul, serta game.
          </p>
        </div>
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => setIsCreateModalOpen(true)}
          className="gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Tambah Sekolah &amp; Admin</span>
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

      <Card className="overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
          <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm sm:text-base">
            <School className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 shrink-0" />
            <span>Daftar Sekolah, Masa Aktif, Modul &amp; Game ({schools.length})</span>
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[880px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Sekolah</th>
                <th className="py-3 px-4 w-[230px]">Masa Aktif</th>
                <th className="py-3 px-4 w-[220px]">Modul &amp; Game</th>
                <th className="py-3 px-4 w-[220px] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 align-middle text-sm">
              {schools.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500 font-medium">
                    Belum ada sekolah terdaftar.
                  </td>
                </tr>
              ) : (
                schools.map((school) => {
                  const sub = school.subscription;
                  const isActiveSchool = school.status === 'ACTIVE';
                  const visibleModules = getVisibleModulesForSchool(school);
                  const enabledModulesCount = visibleModules.filter((m) => m.isEnabled).length;
                  const enabledGamesCount = GAME_ITEMS.filter((g) => {
                    const rec = school.gameAccesses?.find((ga) => ga.gameSlug === g.slug);
                    return rec ? rec.isEnabled : true;
                  }).length;

                  return (
                    <tr
                      key={school.id}
                      className={`transition-colors ${
                        isActiveSchool ? 'hover:bg-slate-50/70' : 'bg-slate-50/80 opacity-85'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-black text-slate-900">{school.name}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <span className="font-mono font-semibold bg-slate-100 px-1.5 py-0.5 rounded">
                            {school.code}
                          </span>
                          <Badge variant="primary">{school.stage}</Badge>
                          <Badge variant={isActiveSchool ? 'success' : 'warning'}>
                            {isActiveSchool ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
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
                            className="w-full min-w-0 bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer"
                          >
                            {SUBSCRIPTION_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        {sub && (
                          <div>
                            <Badge
                              variant={
                                sub.status === 'UNLIMITED' || sub.status === 'ACTIVE'
                                  ? 'success'
                                  : 'warning'
                              }
                            >
                              {sub.status === 'UNLIMITED'
                                ? 'Selamanya'
                                : sub.status === 'ACTIVE'
                                  ? `Sisa ${sub.daysRemaining ?? 0} Hari`
                                  : sub.status === 'GRACE_PERIOD'
                                    ? `Tenggang ${sub.graceDaysRemaining ?? 0} Hari`
                                    : 'Kedaluwarsa'}
                            </Badge>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setManagingSchoolId(school.id)}
                          className="gap-1.5 w-full justify-center"
                        >
                          <SlidersHorizontal className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span>Atur Modul &amp; Game</span>
                        </Button>
                        <p className="mt-1.5 text-[11px] font-semibold text-slate-500 text-center">
                          {enabledModulesCount}/{visibleModules.length} Modul &bull;{' '}
                          {enabledGamesCount}/{GAME_ITEMS.length} Game aktif
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setTogglingSchool(school)}
                            className={`gap-1 ${
                              isActiveSchool
                                ? 'text-amber-700 border-amber-300 hover:bg-amber-50'
                                : 'text-emerald-700 border-emerald-300 hover:bg-emerald-50'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{isActiveSchool ? 'Nonaktifkan' : 'Aktifkan'}</span>
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setDeletingSchool(school)}
                            className="gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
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

      {/* Modal 1: Tambah Sekolah Baru & Buat Akun Admin Sekolah */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Sekolah & Admin"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="font-black text-slate-900">Tambah Sekolah &amp; Akun Admin</h2>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 pt-4 flex gap-2 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setCreateTab('school')}
                className={`px-4 py-2 text-xs font-bold rounded-t-xl border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                  createTab === 'school'
                    ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <School className="w-4 h-4" />
                <span>1. Tambah Sekolah Baru</span>
              </button>
              <button
                type="button"
                onClick={() => setCreateTab('admin')}
                className={`px-4 py-2 text-xs font-bold rounded-t-xl border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                  createTab === 'admin'
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>2. Buat Akun Admin Sekolah</span>
              </button>
            </div>

            <div className="p-5">
              {createTab === 'school' ? (
                <form
                  onSubmit={async (e) => {
                    await handleCreateSchool(e);
                    setCreateTab('admin');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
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
              ) : (
                <form
                  autoComplete="off"
                  onSubmit={async (e) => {
                    await handleCreateAdmin(e);
                    setIsCreateModalOpen(false);
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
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
                    name="new-admin-name"
                    autoComplete="off"
                    placeholder="Nama lengkap Admin"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                  />
                  <Input
                    type="email"
                    required
                    name="new-admin-email"
                    autoComplete="off"
                    placeholder="Email Admin Sekolah"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      type="password"
                      required
                      minLength={6}
                      name="new-admin-password"
                      autoComplete="new-password"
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
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Atur Modul Dashboard & Akses 7 Game */}
      {managingSchool && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Atur Modul dan Game ${managingSchool.name}`}
          onClick={() => setManagingSchoolId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
              <div>
                <h2 className="font-black text-slate-900">
                  Atur Modul &amp; Game &bull; {managingSchool.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Klik untuk mengaktifkan atau menonaktifkan akses bagi Admin Sekolah &amp; Guru terkait.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManagingSchoolId(null)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Modul Dashboard ({managingSchool.stage} &bull; Admin Sekolah &amp; Guru)
                </p>
                <div className="flex flex-wrap gap-2">
                  {getVisibleModulesForSchool(managingSchool).map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => handleToggleModule(managingSchool.id, mod)}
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

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Akses Game Center (7 Game)
                </p>
                <div className="flex flex-wrap gap-2">
                  {GAME_ITEMS.map((g) => {
                    const record = managingSchool.gameAccesses?.find(
                      (ga) => ga.gameSlug === g.slug,
                    );
                    const isEnabled = record ? record.isEnabled : true;
                    return (
                      <button
                        key={g.slug}
                        type="button"
                        onClick={() => handleToggleGame(managingSchool.id, g.slug, isEnabled)}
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
            </div>

            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end shrink-0">
              <Button type="button" variant="primary" size="sm" onClick={() => setManagingSchoolId(null)}>
                Selesai
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Nonaktifkan / Aktifkan Sekolah */}
      {togglingSchool && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Status Sekolah"
          onClick={() => !isTogglingStatus && setTogglingSchool(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-2xl shrink-0 ${
                  togglingSchool.status === 'ACTIVE'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {togglingSchool.status === 'ACTIVE'
                    ? 'Nonaktifkan Sekolah?'
                    : 'Aktifkan Sekolah?'}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {togglingSchool.status === 'ACTIVE'
                    ? `Sekolah "${togglingSchool.name}" akan dinonaktifkan. Data tetap tersimpan, tetapi Admin Sekolah, Guru, dan Game Center tidak dapat diakses sementara.`
                    : `Sekolah "${togglingSchool.name}" akan diaktifkan kembali sehingga Admin Sekolah, Guru, dan Game Center dapat diakses seperti biasa.`}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="md"
                disabled={isTogglingStatus}
                onClick={() => setTogglingSchool(null)}
              >
                BATAL
              </Button>
              <Button
                type="button"
                variant={togglingSchool.status === 'ACTIVE' ? 'danger' : 'primary'}
                size="md"
                disabled={isTogglingStatus}
                onClick={handleConfirmToggleStatus}
              >
                {isTogglingStatus ? 'Memproses...' : 'IYA'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Permanen Sekolah */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingSchool)}
        title="Hapus Data Sekolah Permanen?"
        description={
          deletingSchool
            ? `Apakah Anda yakin ingin menghapus sekolah "${deletingSchool.name}" secara permanen beserta seluruh kelas, siswa, guru, dan akun terkait? Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        isDeleting={isDeletingSchool}
        onCancel={() => setDeletingSchool(null)}
        onConfirm={handleConfirmDeleteSchool}
      />
    </div>
  );
};
