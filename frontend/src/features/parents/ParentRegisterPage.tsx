import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, HeartHandshake, Lock, Mail, Phone, User } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../authentication/auth.store';

export const ParentRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { registerParent, isLoading, error } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerParent({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        password,
      });
      navigate('/parent', { replace: true });
    } catch {
      // Handled in store
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-600 text-white rounded-2xl mb-3">
            <HeartHandshake className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Daftar Akun Wali Murid</h2>
          <p className="text-sm text-slate-500 mt-1">
            Pantau perkembangan belajar dan hasil permainan anak di TIRTANUSA
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
            <Input
              required
              placeholder="Nama lengkap wali murid"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="relative">
            <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
            <Input
              type="email"
              required
              placeholder="Email aktif"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="relative">
            <Phone className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
            <Input
              placeholder="Nomor HP / WhatsApp (opsional)"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="relative">
            <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
            <Input
              type="password"
              required
              minLength={6}
              placeholder="Kata sandi (min. 6 karakter)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isLoading}>
            {isLoading ? 'Mendaftar...' : 'Daftar & Masuk'}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Sudah punya akun? Masuk</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
