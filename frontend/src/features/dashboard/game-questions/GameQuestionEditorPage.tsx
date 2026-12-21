import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { getGameQuestionEditor } from './game-questions.registry';

export const GameQuestionEditorPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <Navigate to="/dashboard" replace />;
  }

  const entry = getGameQuestionEditor(slug);
  if (!entry) {
    return (
      <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800">
        <h2 className="text-lg font-black">Editor Game Tidak Ditemukan</h2>
        <p className="text-sm mt-1">
          Slug game <code>{slug}</code> belum terdaftar pada menu Edit Soal Game Center.
        </p>
      </div>
    );
  }

  const EditorComponent = entry.component;
  return <EditorComponent />;
};
