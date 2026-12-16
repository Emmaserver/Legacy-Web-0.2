'use client';

import { useEffect, useState } from 'react';
import { apiFetch, apiFetchPaginated } from '@/lib/api';

interface VendaRelatorio {
  id: string;
  estadoPagamento: 'PAGO' | 'PENDENTE' | 'PARCIAL';
  valorTotal: string;
  valorPago: string;
  createdAt: string;
  client: { id: string; nome: string } | null;
}

interface RelatorioVendas {
  periodo: { inicio: string; fim: string };
  totalVendido: number;
  quantidadeVendas: number;
  vendas: VendaRelatorio[];
}

interface ProdutoVendido {
  productId: string;
  nome: string;
  quantidadeVendida: number;
  valorTotal: number;
}

interface VendaCliente {
  id: string;
  estadoPagamento: 'PAGO' | 'PENDENTE' | 'PARCIAL';
  valorTotal: string;
  valorPago: string;
  createdAt: string;
}

interface RelatorioCliente {
  clientId: string;
  totalComprado: number;
  totalPago: number;
  totalEmAberto: number;
  vendas: VendaCliente[];
}

interface Cliente {
  id: string;
  nome: string;
}

function formatKz(valor: string | number) {
  return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(Number(valor));
}

function formatData(iso: string) {
  return new Date(iso).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' });
}

function dataLocal(d: Date) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

const CORES_ESTADO_PAGAMENTO: Record<string, string> = {
  PAGO: 'bg-emerald-100 text-emerald-700',
  PENDENTE: 'bg-red-100 text-red-700',
  PARCIAL: 'bg-amber-100 text-amber-700',
};

const inputClass =
  'px-3 py-2 border border-gray-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500';
const labelClass = 'block text-xs font-semibold text-gray-700 uppercase mb-1';
const btnClass =
  'px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50 cursor-pointer';

type Aba = 'vendas' | 'produtos' | 'clientes';

export default function RelatoriosPage() {
  const [aba, setAba] = useState<Aba>('vendas');

  // Vendas por período
  const hoje = new Date();
  const [inicio, setInicio] = useState(dataLocal(new Date(hoje.getFullYear(), hoje.getMonth(), 1)));
  const [fim, setFim] = useState(dataLocal(hoje));
  const [relVendas, setRelVendas] = useState<RelatorioVendas | null>(null);
  const [erroVendas, setErroVendas] = useState('');
  const [aCarregarVendas, setACarregarVendas] = useState(false);

  // Produtos mais vendidos
  const [produtos, setProdutos] = useState<ProdutoVendido[]>([]);
  const [erroProdutos, setErroProdutos] = useState('');
  const [aCarregarProdutos, setACarregarProdutos] = useState(false);

  // Pagamentos por cliente
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteId, setClienteId] = useState('');
  const [relCliente, setRelCliente] = useState<RelatorioCliente | null>(null);
  const [erroCliente, setErroCliente] = useState('');
  const [aCarregarCliente, setACarregarCliente] = useState(false);

  async function carregarVendas() {
    setErroVendas('');
    if (!inicio || !fim) {
      setErroVendas('Escolha a data de início e a data de fim.');
      return;
    }
    if (inicio > fim) {
      setErroVendas('A data de início não pode ser depois da data de fim.');
      return;
    }
    try {
      setACarregarVendas(true);
      const r = await apiFetch<RelatorioVendas>(`/reports/sales?inicio=${inicio}&fim=${fim}`);
      setRelVendas(r);
    } catch (err) {
      setErroVendas(err instanceof Error ? err.message : 'Erro ao carregar relatório.');
    } finally {
      setACarregarVendas(false);
    }
  }

  async function carregarProdutos() {
    try {
      setACarregarProdutos(true);
      setErroProdutos('');
      const r = await apiFetch<ProdutoVendido[]>('/reports/top-products?limite=10');
      setProdutos(r);
    } catch (err) {
      setErroProdutos(err instanceof Error ? err.message : 'Erro ao carregar produtos.');
    } finally {
      setACarregarProdutos(false);
    }
  }

  async function carregarClientes() {
    try {
      const r = await apiFetchPaginated<Cliente>('/clients?limit=1000');
      setClientes(r);
    } catch (err) {
      setErroCliente(err instanceof Error ? err.message : 'Erro ao carregar clientes.');
    }
  }

  async function carregarCliente(id: string) {
    setClienteId(id);
    setRelCliente(null);
    setErroCliente('');
    if (!id) return;
    try {
      setACarregarCliente(true);
      const r = await apiFetch<RelatorioCliente>(`/reports/client-payments/${id}`);
      setRelCliente(r);
    } catch (err) {
      setErroCliente(err instanceof Error ? err.message : 'Erro ao carregar relatório do cliente.');
    } finally {
      setACarregarCliente(false);
    }
  }

  useEffect(() => {
    carregarVendas();
    carregarProdutos();
    carregarClientes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abas: { id: Aba; nome: string }[] = [
    { id: 'vendas', nome: 'Vendas por período' },
    { id: 'produtos', nome: 'Produtos mais vendidos' },
    { id: 'clientes', nome: 'Pagamentos por cliente' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Relatórios</h1>

      <div className="flex flex-wrap gap-2">
        {abas.map((a) => (
          <button
            key={a.id}
            onClick={() => setAba(a.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              aba === a.id ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-slate-100 shadow'
            }`}
          >
            {a.nome}
          </button>
        ))}
      </div>

      {aba === 'vendas' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow p-4 flex flex-wrap items-end gap-4">
            <div>
              <label className={labelClass}>Data de início</label>
              <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Data de fim</label>
              <input type="date" value={fim} onChange={(e) => setFim(e.target.value)} className={inputClass} />
            </div>
            <button onClick={carregarVendas} disabled={aCarregarVendas} className={btnClass}>
              {aCarregarVendas ? 'A carregar...' : 'Ver relatório'}
            </button>
          </div>

          {erroVendas && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{erroVendas}</div>
          )}

          {relVendas && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl shadow p-4">
                  <p className="text-xs uppercase text-gray-500 font-semibold">Total vendido</p>
                  <p className="text-2xl font-bold text-slate-900">{formatKz(relVendas.totalVendido)}</p>
                </div>
                <div className="bg-white rounded-xl shadow p-4">
                  <p className="text-xs uppercase text-gray-500 font-semibold">Número de vendas</p>
                  <p className="text-2xl font-bold text-slate-900">{relVendas.quantidadeVendas}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="text-left px-4 py-3">Data</th>
                      <th className="text-left px-4 py-3">Cliente</th>
                      <th className="text-right px-4 py-3">Total</th>
                      <th className="text-right px-4 py-3">Pago</th>
                      <th className="text-left px-4 py-3">Pagamento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {relVendas.vendas.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                          Nenhuma venda neste período.
                        </td>
                      </tr>
                    )}
                    {relVendas.vendas.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-gray-500">{formatData(v.createdAt)}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{v.client?.nome ?? 'Avulso'}</td>
                        <td className="px-4 py-3 text-right font-medium">{formatKz(v.valorTotal)}</td>
                        <td className="px-4 py-3 text-right">{formatKz(v.valorPago)}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CORES_ESTADO_PAGAMENTO[v.estadoPagamento]}`}>
                            {v.estadoPagamento}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {aba === 'produtos' && (
        <div className="space-y-4">
          {erroProdutos && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{erroProdutos}</div>
          )}
          {aCarregarProdutos ? (
            <p className="text-gray-500">A carregar...</p>
          ) : (
            <div className="bg-white rounded-xl shadow overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="text-left px-4 py-3">#</th>
                    <th className="text-left px-4 py-3">Produto</th>
                    <th className="text-right px-4 py-3">Quantidade vendida</th>
                    <th className="text-right px-4 py-3">Valor total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {produtos.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                        Ainda não há vendas registadas.
                      </td>
                    </tr>
                  )}
                  {produtos.map((p, i) => (
                    <tr key={p.productId} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{p.nome}</td>
                      <td className="px-4 py-3 text-right">{p.quantidadeVendida}</td>
                      <td className="px-4 py-3 text-right font-medium">{formatKz(p.valorTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {aba === 'clientes' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow p-4">
            <label className={labelClass}>Cliente</label>
            <select
              value={clienteId}
              onChange={(e) => carregarCliente(e.target.value)}
              className={`${inputClass} w-full max-w-sm`}
            >
              <option value="">Escolha um cliente...</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>

          {erroCliente && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{erroCliente}</div>
          )}
          {aCarregarCliente && <p className="text-gray-500">A carregar...</p>}

          {relCliente && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow p-4">
                  <p className="text-xs uppercase text-gray-500 font-semibold">Total comprado</p>
                  <p className="text-xl font-bold text-slate-900">{formatKz(relCliente.totalComprado)}</p>
                </div>
                <div className="bg-white rounded-xl shadow p-4">
                  <p className="text-xs uppercase text-gray-500 font-semibold">Total pago</p>
                  <p className="text-xl font-bold text-emerald-600">{formatKz(relCliente.totalPago)}</p>
                </div>
                <div className="bg-white rounded-xl shadow p-4">
                  <p className="text-xs uppercase text-gray-500 font-semibold">Em aberto</p>
                  <p className="text-xl font-bold text-red-600">{formatKz(relCliente.totalEmAberto)}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="text-left px-4 py-3">Data</th>
                      <th className="text-right px-4 py-3">Total</th>
                      <th className="text-right px-4 py-3">Pago</th>
                      <th className="text-right px-4 py-3">Em falta</th>
                      <th className="text-left px-4 py-3">Pagamento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {relCliente.vendas.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                          Este cliente ainda não tem compras.
                        </td>
                      </tr>
                    )}
                    {relCliente.vendas.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-gray-500">{formatData(v.createdAt)}</td>
                        <td className="px-4 py-3 text-right font-medium">{formatKz(v.valorTotal)}</td>
                        <td className="px-4 py-3 text-right">{formatKz(v.valorPago)}</td>
                        <td className="px-4 py-3 text-right">
                          {formatKz(Number(v.valorTotal) - Number(v.valorPago))}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CORES_ESTADO_PAGAMENTO[v.estadoPagamento]}`}>
                            {v.estadoPagamento}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
