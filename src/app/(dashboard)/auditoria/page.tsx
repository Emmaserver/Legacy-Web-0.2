'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface RegistoAuditoria {
  id: string;
  acao: string;
  entidade: string;
  entidadeId: string | null;
  detalhes: Record<string, unknown> | null;
  createdAt: string;
  user: { id: string; nome: string; email: string } | null;
}

interface RespostaPaginada<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const NOMES_ACAO: Record<string, string> = {
  CRIAR_VENDA: 'Venda criada',
  REGISTRAR_PAGAMENTO: 'Pagamento registado',
  CANCELAR_VENDA: 'Venda cancelada',
  ENTRADA_STOCK: 'Entrada de stock',
  SAIDA_STOCK: 'Saída de stock',
  AJUSTE_STOCK: 'Ajuste de stock',
  CRIAR_UTILIZADOR: 'Utilizador criado',
  DESATIVAR_UTILIZADOR: 'Utilizador desativado',
  ALTERAR_PASSWORD: 'Password alterada',
};

const NOMES_ENTIDADE: Record<string, string> = {
  Sale: 'Venda',
  Payment: 'Pagamento',
  Product: 'Produto',
  User: 'Utilizador',
  StockMovement: 'Stock',
};

function formatData(iso: string) {
  return new Date(iso).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'medium' });
}

function resumirDetalhes(detalhes: Record<string, unknown> | null) {
  if (!detalhes) return '—';
  const texto = Object.entries(detalhes)
    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
    .join(' · ');
  return texto || '—';
}

export default function AuditoriaPage() {
  const [registos, setRegistos] = useState<RegistoAuditoria[]>([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);

  async function carregar(p: number) {
    try {
      setCarregando(true);
      setErro('');
      const r = await apiFetch<RespostaPaginada<RegistoAuditoria>>(`/audit-logs?page=${p}&limit=20`);
      setRegistos(r.data);
      setTotalPaginas(r.totalPages || 1);
      setTotal(r.total);
      setPagina(r.page);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar auditoria.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar(1);
  }, []);

  const btnClass =
    'px-4 py-2 text-sm font-medium rounded-lg bg-white shadow text-gray-700 hover:bg-slate-100 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Auditoria</h1>
        <span className="text-sm text-gray-500">{total} registos</span>
      </div>

      {erro && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">{erro}</div>
      )}

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Data</th>
              <th className="text-left px-4 py-3">Utilizador</th>
              <th className="text-left px-4 py-3">Ação</th>
              <th className="text-left px-4 py-3">Entidade</th>
              <th className="text-left px-4 py-3">Detalhes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {carregando && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  A carregar...
                </td>
              </tr>
            )}
            {!carregando && registos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  Ainda não há registos de auditoria.
                </td>
              </tr>
            )}
            {!carregando &&
              registos.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 align-top">
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatData(r.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-slate-900 block">{r.user?.nome ?? '—'}</span>
                    <span className="text-xs text-gray-400">{r.user?.email}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{NOMES_ACAO[r.acao] ?? r.acao}</td>
                  <td className="px-4 py-3 text-gray-600">{NOMES_ENTIDADE[r.entidade] ?? r.entidade}</td>
                  <td className="px-4 py-3 text-xs text-gray-500 break-words max-w-xs">
                    {resumirDetalhes(r.detalhes)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <button onClick={() => carregar(pagina - 1)} disabled={pagina <= 1 || carregando} className={btnClass}>
          Anterior
        </button>
        <span className="text-sm text-gray-500">
          Página {pagina} de {totalPaginas}
        </span>
        <button
          onClick={() => carregar(pagina + 1)}
          disabled={pagina >= totalPaginas || carregando}
          className={btnClass}
        >
          Seguinte
        </button>
      </div>
    </div>
  );
}
