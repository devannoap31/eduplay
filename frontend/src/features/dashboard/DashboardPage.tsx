import React from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { School, Users, Trophy, Play, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header Profile / Welcome */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-slate-900">Selamat Datang di TIRTANUSA Portal</h1>
            <Badge variant="primary">Guru TK</Badge>
          </div>
          <p className="text-sm text-slate-500 font-medium">
            Sekolah Terpilih: <strong className="text-slate-800">TK Al Kautsar</strong> &bull; Kelas: <strong className="text-slate-800">TK B Melati</strong>
          </p>
        </div>

        <div className="flex gap-2">
          <Link to="/game-center">
            <Button variant="kid" size="md" className="gap-2">
              <Play className="w-4 h-4 fill-amber-950" />
              <span>Mulai Sesi Game Baru</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <School className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Sekolah Aktif</p>
            <p className="text-xl font-black text-slate-800">1 Sekolah</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Jumlah Siswa</p>
            <p className="text-xl font-black text-slate-800">24 Anak</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Sesi Permainan</p>
            <p className="text-xl font-black text-slate-800">18 Selesai</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Tingkat Akurasi</p>
            <p className="text-xl font-black text-slate-800">92.4%</p>
          </div>
        </Card>
      </div>

      {/* Recent Sessions Placeholder */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 mb-4">Aktivitas Sesi Permainan Terbaru</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase">
                <th className="pb-3">Permainan</th>
                <th className="pb-3">Mode</th>
                <th className="pb-3">Jumlah Peserta</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              <tr>
                <td className="py-3 font-bold text-slate-800">Susun Angka (1-5)</td>
                <td className="py-3"><Badge variant="info">Individual</Badge></td>
                <td className="py-3">12 Siswa</td>
                <td className="py-3"><Badge variant="success">Selesai</Badge></td>
                <td className="py-3 text-right">
                  <span className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer">
                    Lihat Skor
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-3 font-bold text-slate-800">Kelompokkan Benda</td>
                <td className="py-3"><Badge variant="warning">Team Battle</Badge></td>
                <td className="py-3">2 Tim (16 Siswa)</td>
                <td className="py-3"><Badge variant="success">Selesai</Badge></td>
                <td className="py-3 text-right">
                  <span className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer">
                    Lihat Skor
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
