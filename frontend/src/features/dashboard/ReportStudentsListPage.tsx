import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3, Search, Users } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { getInitials } from '../reports/report-helpers';
import { RootClassItem, RootStudentItem, useDebouncedValue } from './root-management.shared';

export const ReportStudentsListPage: React.FC = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<RootClassItem[]>([]);
  const [students, setStudents] = useState<RootStudentItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 200);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [classList, studentList] = await Promise.all([
        apiClient.get('/classes') as Promise<RootClassItem[]>,
        apiClient.get('/students', {
          params: selectedClassId ? { classId: selectedClassId } : undefined,
        }) as Promise<RootStudentItem[]>,
      ]);
      setClasses(Array.isArray(classList) ? classList : []);
      setStudents(Array.isArray(studentList) ? studentList : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar siswa'));
    } finally {
      setLoading(false);
    }
  }, [selectedClassId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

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
    return list.sort(
      (a, b) =>
        (a.studentNumber ?? 'ZZZ').localeCompare(b.studentNumber ?? 'ZZZ', 'id', {
          numeric: true,
        }) || a.fullName.localeCompare(b.fullName, 'id'),
    );
  }, [students, debouncedSearch]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate('/dashboard/reports')}
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:border-sky-300 hover:text-[#0e465a] transition cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Laporan</span>
          </button>
          <h1 className="text-2xl sm:text-[30px] font-extrabold tracking-tight text-slate-900 mt-2">
            Daftar <span className="text-[#0e6b8a]">Tracking Siswa</span>
          </h1>
        </div>

        <span className="self-start sm:self-end inline-flex items-center gap-1.5 rounded-full bg-[#e3eff8] border border-[#c3dced] px-3.5 py-1.5 text-xs font-extrabold text-[#0e465a]">
          <Users className="w-3.5 h-3.5" />
          <span>{filteredStudents.length} Siswa</span>
        </span>
      </div>

      {error && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="rounded-[26px] bg-[#e3edf4] border border-[#d0e0ec] p-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Cari nama atau no. absen..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10 text-xs bg-white border-[#cfe0ec] rounded-full"
            />
          </div>

          {classes.length > 1 && (
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              aria-label="Filter kelas"
              className="px-4 py-2 rounded-full border border-[#cfe0ec] bg-white text-xs font-bold text-slate-700 min-w-[180px]"
            >
              <option value="">Semua Kelas</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.level})
                </option>
              ))}
            </select>
          )}
        </div>

        {loading ? (
          <p className="text-xs font-semibold text-slate-500 py-8 text-center">
            Memuat daftar siswa...
          </p>
        ) : filteredStudents.length === 0 ? (
          <p className="text-xs font-semibold text-slate-500 py-8 text-center">
            Tidak ada siswa ditemukan.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[64vh] overflow-y-auto pr-1">
            {filteredStudents.map((student) => (
              <div
                key={student.id}
                className="rounded-2xl bg-white border border-white px-3.5 py-3 flex items-center justify-between gap-3 shadow-2xs hover:border-[#9ec8e0] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-[#e3eff8] text-[#0e465a] font-extrabold text-xs flex items-center justify-center shrink-0">
                    {getInitials(student.nickname || student.fullName)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{student.fullName}</p>
                    <p className="text-[11px] font-medium text-slate-500 truncate">
                      {student.class?.name ?? '-'}
                      {student.studentNumber ? ` • ${student.studentNumber}` : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/dashboard/reports/students/${student.id}`)}
                  className="rounded-full bg-[#0e465a] hover:bg-[#093545] text-white text-[11px] font-bold px-3 py-1.5 inline-flex items-center gap-1 cursor-pointer shrink-0 transition"
                >
                  <BarChart3 className="w-3 h-3" />
                  <span>Lihat Tracking</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
