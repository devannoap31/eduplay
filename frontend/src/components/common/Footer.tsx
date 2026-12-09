import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:flex sm:justify-between sm:items-center">
        <p className="text-sm">
          &copy; {new Date().getFullYear()} TIRTANUSA &mdash; Interactive Learning Platform. Built for PBL Kelompok Mahasiswa.
        </p>
        <p className="text-xs text-slate-500 mt-2 sm:mt-0">
          Target Awal: TK Al Kautsar &bull; Modular Multi-School Architecture
        </p>
      </div>
    </footer>
  );
};
