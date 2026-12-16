'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';

export default function AlterarPasswordPage() {
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (nova.length < 8) {
      setErro('A nova password deve ter no mínimo 8 caracteres.');
      return;
    }
    if (nova !== confirmar) {
      setErro('A confirmação não coincide com a nova password.');
      return;
    }
    if (nova === atual) {
      setErro('A nova password tem de ser diferente da atual.');
      return;
    }

    try {
      setGuardando(true);
      await apiFetch('/users/me/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword: atual, newPassword: nova }),
      });
      setSucesso('Password alterada com sucesso.');
      setAtual('');
      setNova('');
      setConfirmar('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao alterar a password.');
    } finally {
      setGuardando(false);
    }
  }

  const inputClass =
    'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500';
  const labelClass = 'block text-xs font-semibold text-gray-700 uppercase mb-1';

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Alterar password</h1>

      <div className="bg-white rounded-xl shadow p-6 w-full max-w-md space-y-4">
        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {erro}
          </div>
        )}
        {sucesso && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm">
            {sucesso}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Password atual *</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={atual}
              onChange={(e) => setAtual(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Nova password * (mínimo 8 caracteres)</label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={nova}
              onChange={(e) => setNova(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Confirmar nova password *</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={guardando}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50"
            >
              {guardando ? 'A guardar...' : 'Alterar password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
