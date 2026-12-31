import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, KeyRound, Lock, UserCog } from 'lucide-react';
import { Button } from '../../components/ui/Button';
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
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-[30px] font-extrabold tracking-tight text-slate-900 leading-tight">
          {isRootUser ? (
            'Profil'
          ) : (
            <>
              Kode Unik &amp; <span className="text-[#0369a1]">Pengaturan Akun</span>
            </>
          )}
        </h1>
      </div>

      <div className={`grid grid-cols-1 gap-5 ${isRootUser ? 'max-w-2xl' : 'lg:grid-cols-2'}`}>
        {/* Card 1: Kode Unik Game Center (disembunyikan untuk ROOT) */}
        {!isRootUser && (
          <div className="rounded-[26px] bg-white border border-[#cde0ee] shadow-[0_14px_30px_-14px_rgba(14,70,90,0.16)] overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-gradient-to-r from-[#0e465a] via-[#13607d] to-[#0284c7] text-white flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-white/15 border border-white/20 text-white shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-extrabold text-sm sm:text-base text-white">
                  Kode Unik Game Center (6 Digit)
                </h2>
              </div>
            </div>

            <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                {currentCode && (
                  <div className="rounded-2xl bg-gradient-to-r from-[#e3f1fa] to-[#eef7fc] border border-[#bddbef] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#0e465a] uppercase tracking-wider">
                      Kode Aktif Saat Ini
                    </span>
                    <span className="font-mono text-lg sm:text-xl font-black tracking-[0.2em] text-[#093545] bg-white px-3 py-1 rounded-xl border border-[#cde0ee] break-all">
                      {currentCode}
                    </span>
                  </div>
                )}

                <form onSubmit={handleSaveCode} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0e465a] mb-1.5">
                      Kode Unik Baru (6 Digit Alfanumerik)
                    </label>
                    <Input
                      value={code}
                      maxLength={6}
                      disabled={codeLoading}
                      onChange={(e) =>
                        setCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase())
                      }
                      placeholder="Misal: SINTA1"
                      className="font-mono text-lg font-bold tracking-[0.2em] uppercase bg-[#f6fafd] border-[#cfe0ec] rounded-xl"
                      required
                    />
                  </div>

                  {isRoot && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-[#0e465a] mb-1.5">
                          Pilih Sekolah Tujuan (Khusus Root)
                        </label>
                        <select
                          value={selectedSchoolId}
                          onChange={(e) => {
                            setSelectedSchoolId(e.target.value);
                            setSelectedClassId('');
                          }}
                          required
                          className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#cfe0ec] text-sm font-semibold bg-[#f6fafd]"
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
                        <label className="block text-xs font-bold text-[#0e465a] mb-1.5">
                          Filter Kelas (Opsional)
                        </label>
                        <select
                          value={selectedClassId}
                          onChange={(e) => setSelectedClassId(e.target.value)}
                          className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#cfe0ec] text-sm font-semibold bg-[#f6fafd]"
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
                    className="w-full sm:w-auto rounded-full bg-[#0e465a] hover:bg-[#093545] px-5 shadow-xs"
                  >
                    {codeSaving ? 'Menyimpan...' : 'Simpan Kode Unik'}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Card 2: Ubah Nama, Email & Password */}
        <div className="rounded-[26px] bg-white border border-[#cde0ee] shadow-[0_14px_30px_-14px_rgba(14,70,90,0.16)] overflow-hidden flex flex-col">
          <div className="px-5 py-4 bg-gradient-to-r from-[#0369a1] to-[#0284c7] text-white flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/15 border border-white/20 text-white shrink-0">
              <UserCog className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-sm sm:text-base text-white">
                Ubah Nama, Email &amp; Password
              </h2>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0e465a] mb-1.5">Nama Lengkap</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap"
                className="bg-[#f6fafd] border-[#cfe0ec] rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0e465a] mb-1.5">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@tirtanusa.id"
                className="bg-[#f6fafd] border-[#cfe0ec] rounded-xl"
                required
              />
            </div>

            <div className="pt-3 border-t border-[#e6f0f7] space-y-3">
              <p className="text-xs font-bold text-[#0e465a] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0 text-[#0284c7]" />
                <span>Ganti Password (Opsional)</span>
              </p>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Password saat ini"
                className="bg-[#f6fafd] border-[#cfe0ec] rounded-xl"
              />
              <Input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Password baru (min. 6 karakter)"
                className="bg-[#f6fafd] border-[#cfe0ec] rounded-xl"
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
              className="w-full sm:w-auto rounded-full bg-[#0e465a] hover:bg-[#093545] px-5 shadow-xs"
            >
              {profileSaving ? 'Menyimpan...' : 'Simpan Perubahan Akun'}
            </Button>
          </form>
        </div>
      </div>

      {/* Card 3: Ubah Kode Sekolah (Khusus Admin Sekolah semua jenjang) */}
      {isSchoolAdmin && (
        <div className="rounded-[26px] bg-white border border-[#e6d7c3] shadow-[0_14px_30px_-14px_rgba(180,120,60,0.16)] overflow-hidden max-w-2xl">
          <div className="px-5 py-4 bg-gradient-to-r from-[#b45309] to-[#d97706] text-white flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/15 border border-white/20 text-white shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-sm sm:text-base text-white">Kode Sekolah</h2>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {user?.schoolContext?.schoolCode && (
              <div className="rounded-2xl bg-[#fdf7f0] border border-[#ead9c6] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-amber-900 uppercase tracking-wider">
                  Kode Sekolah Aktif Saat Ini
                </span>
                <span className="font-mono text-lg sm:text-xl font-black tracking-[0.15em] text-amber-950 bg-white px-3 py-1 rounded-xl border border-[#ead9c6] break-all">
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
                  className="font-mono text-lg font-bold tracking-[0.15em] uppercase bg-[#fdfaf7] border-[#ead9c6] rounded-xl"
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
                className="w-full sm:w-auto rounded-full bg-[#0e465a] hover:bg-[#093545] px-5 shadow-xs"
              >
                {schoolCodeSaving ? 'Menyimpan...' : 'Simpan Kode Sekolah'}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
