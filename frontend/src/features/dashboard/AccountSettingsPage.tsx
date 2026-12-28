import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, KeyRound, Lock, UserCog } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { AuthUser, useAuthStore } from '../authentication/auth.store';

interface ClassOption {
  id: string;
  name: string;
  level: string;
}

interface SchoolOption {
  id: string;
  name: string;
  code: string;
  classes: ClassOption[];
}

interface MyCodeResponse {
  accessCode: {
    id: string;
    code: string;
    schoolId: string | null;
    schoolName: string | null;
    classId: string | null;
    className: string | null;
    updatedAt: string;
  } | null;
  isRoot: boolean;
  schools: SchoolOption[];
}

export const AccountSettingsPage: React.FC = () => {
  const { user, setUser, refreshProfile } = useAuthStore();
  const isRootUser = Boolean(user?.roles.includes('ROOT'));
  const isSchoolAdmin = Boolean(!isRootUser && user?.roles.includes('SCHOOL_ADMIN'));

  // School code state (SCHOOL_ADMIN only)
  const [schoolCode, setSchoolCode] = useState(user?.schoolContext?.schoolCode ?? '');
  const [schoolCodeSaving, setSchoolCodeSaving] = useState(false);
  const [schoolCodeError, setSchoolCodeError] = useState<string | null>(null);
  const [schoolCodeSuccess, setSchoolCodeSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user?.schoolContext?.schoolCode) {
      setSchoolCode(user.schoolContext.schoolCode);
    }
  }, [user?.schoolContext?.schoolCode]);

  // 6-digit Game Center unique code state
  const [code, setCode] = useState('');
  const [currentCode, setCurrentCode] = useState<string | null>(null);
  const [isRoot, setIsRoot] = useState(false);
  const [schools, setSchools] = useState<SchoolOption[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [codeLoading, setCodeLoading] = useState(true);
  const [codeSaving, setCodeSaving] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeSuccess, setCodeSuccess] = useState<string | null>(null);

  // Profile (name, email, password) state
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isRootUser) {
      setCodeLoading(false);
      return;
    }
    let active = true;
    async function loadMyCode() {
      try {
        const res = (await apiClient.get('/game-access/my-code')) as unknown as MyCodeResponse;
        if (!active) return;
        setIsRoot(res.isRoot);
        setSchools(res.schools ?? []);
        if (res.accessCode) {
          setCurrentCode(res.accessCode.code);
          setCode(res.accessCode.code);
          if (res.accessCode.schoolId) setSelectedSchoolId(res.accessCode.schoolId);
          if (res.accessCode.classId) setSelectedClassId(res.accessCode.classId);
        } else if (res.schools?.length > 0) {
          setSelectedSchoolId(res.schools[0].id);
        }
      } catch (err) {
        if (active) {
          setCodeError(getApiErrorMessage(err, 'Gagal memuat kode unik akun'));
        }
      } finally {
        if (active) setCodeLoading(false);
      }
    }
    loadMyCode();
    return () => {
      active = false;
    };
  }, [isRootUser]);

  const selectedSchool = schools.find((s) => s.id === selectedSchoolId);

  const handleSaveCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(cleaned)) {
      setCodeError('Kode unik wajib terdiri dari tepat 6 digit huruf atau angka.');
      return;
    }

    setCodeSaving(true);
    setCodeError(null);
    setCodeSuccess(null);
    try {
      const saved = (await apiClient.put('/game-access/my-code', {
        code: cleaned,
        ...(isRoot ? { schoolId: selectedSchoolId, classId: selectedClassId || undefined } : {}),
      })) as unknown as { code: string };
      setCurrentCode(saved.code);
      setCode(saved.code);
      setCodeSuccess(
        `Kode unik "${saved.code}" berhasil disimpan. Kode lama (jika ada) otomatis tidak berlaku.`,
      );
    } catch (err) {
      setCodeError(getApiErrorMessage(err, 'Gagal menyimpan kode unik'));
    } finally {
      setCodeSaving(false);
    }
  };

  const handleSaveSchoolCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = schoolCode.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,8}$/.test(cleaned)) {
      setSchoolCodeError('Kode sekolah wajib 4–8 karakter (huruf, angka, atau tanda hubung "-").');
      return;
    }

    setSchoolCodeSaving(true);
    setSchoolCodeError(null);
    setSchoolCodeSuccess(null);
    try {
      const updated = (await apiClient.patch('/schools/my-school/code', {
        code: cleaned,
      })) as unknown as { code: string };
      setSchoolCode(updated.code);
      await refreshProfile();
      setSchoolCodeSuccess(
        `Kode sekolah berhasil diubah menjadi "${updated.code}". Kode lama otomatis tidak berlaku.`,
      );
    } catch (err) {
      setSchoolCodeError(getApiErrorMessage(err, 'Gagal memperbarui kode sekolah'));
    } finally {
      setSchoolCodeSaving(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileError(null);
    setProfileSuccess(null);

    try {
      const payload: Record<string, string> = {
        fullName: fullName.trim(),
        email: email.trim(),
      };
      if (newPassword.trim()) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const updated = (await apiClient.patch('/auth/profile', payload)) as unknown as AuthUser;
      setUser(updated);
      setCurrentPassword('');
      setNewPassword('');
      setProfileSuccess('Profil dan kredensial akun berhasil diperbarui.');
    } catch (err) {
      setProfileError(getApiErrorMessage(err, 'Gagal memperbarui profil'));
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">
          {isRootUser ? 'Profil' : 'Kode Unik & Pengaturan Akun'}
        </h1>
        <p className="text-sm text-slate-500 font-medium">
          {isRootUser
            ? 'Ubah nama, email, dan password akun Anda.'
            : 'Kelola kode unik 6 digit untuk akses Game Center IFP serta ubah nama, email, dan password Anda.'}
        </p>
      </div>

      <div className={`grid grid-cols-1 gap-4 sm:gap-6 ${isRootUser ? 'max-w-2xl' : 'lg:grid-cols-2'}`}>
        {/* Card 1: Kode Unik Game Center (disembunyikan untuk ROOT) */}
        {!isRootUser && (
          <Card className="p-4 sm:p-6 space-y-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900">Kode Unik Game Center (6 Digit)</h2>
              <p className="text-xs text-slate-500">
                1 akun hanya memiliki 1 kode aktif (huruf &amp; angka, tidak membedakan huruf besar/kecil).
              </p>
            </div>
          </div>

          {currentCode && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-sky-800 uppercase">Kode Aktif Saat Ini</span>
              <span className="font-mono text-lg sm:text-xl font-black tracking-[0.18em] sm:tracking-[0.25em] text-sky-900 break-all">
                {currentCode}
              </span>
            </div>
          )}

          <form onSubmit={handleSaveCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kode Unik Baru (6 Digit Alfanumerik)
              </label>
              <Input
                value={code}
                maxLength={6}
                disabled={codeLoading}
                onChange={(e) => setCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase())}
                placeholder="Misal: SINTA1"
                className="font-mono text-lg font-bold tracking-[0.2em] uppercase"
                required
              />
            </div>

            {isRoot && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Pilih Sekolah Tujuan (Khusus Root)
                  </label>
                  <select
                    value={selectedSchoolId}
                    onChange={(e) => {
                      setSelectedSchoolId(e.target.value);
                      setSelectedClassId('');
                    }}
                    required
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    <option value="">-- Pilih Sekolah --</option>
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Filter Kelas (Opsional)
                  </label>
                  <select
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    <option value="">Semua Kelas di Sekolah Ini</option>
                    {(selectedSchool?.classes ?? []).map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.level})
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {codeError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 break-words">
                {codeError}
              </div>
            )}

            {codeSuccess && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="min-w-0 break-words">{codeSuccess}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={codeSaving || codeLoading}
              className="w-full sm:w-auto"
            >
              {codeSaving ? 'Menyimpan...' : 'Simpan Kode Unik'}
            </Button>
          </form>
          </Card>
        )}

        {/* Card 2: Ubah Nama, Email & Password */}
        <Card className="p-4 sm:p-6 space-y-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700 shrink-0">
              <UserCog className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900">Ubah Nama, Email &amp; Password</h2>
              <p className="text-xs text-slate-500">
                Kosongkan kolom password baru jika hanya ingin mengubah nama atau email.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Lengkap</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@tirtanusa.id"
                required
              />
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Ganti Password (Opsional)</span>
              </p>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Password saat ini"
              />
              <Input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Password baru (min. 6 karakter)"
              />
            </div>

            {profileError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 break-words">
                {profileError}
              </div>
            )}

            {profileSuccess && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="min-w-0 break-words">{profileSuccess}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={profileSaving}
              className="w-full sm:w-auto"
            >
              {profileSaving ? 'Menyimpan...' : 'Simpan Perubahan Akun'}
            </Button>
          </form>
        </Card>
      </div>

      {/* Card 3: Ubah Kode Sekolah (Khusus Admin Sekolah semua jenjang) */}
      {isSchoolAdmin && (
        <Card className="p-4 sm:p-6 space-y-4 max-w-2xl">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900">Kode Sekolah</h2>
              <p className="text-xs text-slate-500">
                4–8 karakter (huruf, angka, atau tanda hubung &ldquo;-&rdquo;), otomatis kapital dan harus unik.
              </p>
            </div>
          </div>

          {user?.schoolContext?.schoolCode && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-800 uppercase">
                Kode Sekolah Aktif Saat Ini
              </span>
              <span className="font-mono text-lg sm:text-xl font-black tracking-[0.15em] text-amber-950 break-all">
                {user.schoolContext.schoolCode}
              </span>
            </div>
          )}

          <form onSubmit={handleSaveSchoolCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kode Sekolah Baru (4–8 Karakter)
              </label>
              <Input
                value={schoolCode}
                maxLength={8}
                onChange={(e) =>
                  setSchoolCode(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').toUpperCase())
                }
                placeholder="Misal: SDPJG3"
                className="font-mono text-lg font-bold tracking-[0.15em] uppercase"
                required
              />
            </div>

            {schoolCodeError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 break-words">
                {schoolCodeError}
              </div>
            )}

            {schoolCodeSuccess && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="min-w-0 break-words">{schoolCodeSuccess}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={schoolCodeSaving}
              className="w-full sm:w-auto"
            >
              {schoolCodeSaving ? 'Menyimpan...' : 'Simpan Kode Sekolah'}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};
