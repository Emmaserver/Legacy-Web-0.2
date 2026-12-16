'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Tags,
  ArrowLeftRight,
  Users,
  ShoppingCart,
  History,
  BarChart3,
  LogOut,
  Boxes,
  ShieldCheck,
  ScrollText,
  KeyRound,
  Menu,
  X,
} from 'lucide-react';

interface UsuarioLogado {
  id: string;
  nome: string;
  email: string;
  papel: 'ADMINISTRADOR' | 'GERENTE';
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    const dados = localStorage.getItem('user');
    if (dados) {
      setUsuario(JSON.parse(dados));
    }
  }, []);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Produtos', href: '/produtos', icon: Package },
    { name: 'Categorias', href: '/categorias', icon: Tags },
    { name: 'Stock', href: '/stock', icon: ArrowLeftRight },
    { name: 'Clientes', href: '/clientes', icon: Users },
    { name: 'POS', href: '/pos', icon: ShoppingCart },
    { name: 'Histórico', href: '/historico', icon: History },
    { name: 'Relatórios', href: '/relatorios', icon: BarChart3 },
    ...(usuario?.papel === 'ADMINISTRADOR'
      ? [
          { name: 'Utilizadores', href: '/utilizadores', icon: ShieldCheck },
          { name: 'Auditoria', href: '/auditoria', icon: ScrollText },
        ]
      : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const linkClass = (ativo: boolean) =>
    `flex items-center gap-3 h-10 px-3 rounded-lg text-sm font-medium transition ${
      ativo ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-slate-800 hover:text-white'
    }`;

  // Conteúdo do menu. No desktop os textos só aparecem quando a barra abre (hover).
  function conteudo(mobile: boolean) {
    const label = mobile
      ? 'whitespace-nowrap'
      : 'whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200';

    return (
      <>
        <div className="flex items-center gap-3 h-16 px-4 shrink-0 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0 shadow">
            <Boxes className="w-5 h-5" />
          </div>
          <div className={label}>
            <p className="text-sm font-bold text-indigo-400 leading-none">Gestão & Vendas</p>
            <span className="text-[10px] text-gray-400">Plataforma Legacy</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.name}
                onClick={() => setMenuAberto(false)}
                className={linkClass(pathname === item.href)}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className={label}>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-2 space-y-1 border-t border-slate-800 shrink-0">
          <div className="flex items-center gap-3 h-10 px-3">
            <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0">
              {(usuario?.nome ?? 'O').charAt(0).toUpperCase()}
            </div>
            <div className={label}>
              <p className="text-xs font-semibold text-white leading-none">{usuario?.nome ?? 'Operador'}</p>
              <span className="text-[10px] text-emerald-400">&bull; Ligado</span>
            </div>
          </div>
          <Link
            href="/alterar-password"
            title="Alterar password"
            onClick={() => setMenuAberto(false)}
            className={linkClass(pathname === '/alterar-password')}
          >
            <KeyRound className="w-5 h-5 shrink-0" />
            <span className={label}>Alterar password</span>
          </Link>
          <button
            onClick={handleLogout}
            title="Terminar Sessão"
            className="w-full flex items-center gap-3 h-10 px-3 rounded-lg text-sm font-medium text-gray-300 hover:bg-red-600 hover:text-white transition cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className={label}>Terminar sessão</span>
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Desktop: barra lateral compacta que abre ao passar o cursor */}
      <aside className="group hidden lg:flex flex-col fixed inset-y-0 left-0 z-50 w-16 hover:w-60 bg-slate-900 text-white shadow-xl overflow-hidden transition-[width] duration-200">
        {conteudo(false)}
      </aside>

      {/* Telemóvel e ecrãs pequenos: barra fina no topo com botão de menu */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between h-14 px-4 bg-slate-900 text-white shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold text-indigo-400">Gestão & Vendas</span>
        </div>
        <button
          onClick={() => setMenuAberto(true)}
          title="Abrir menu"
          className="p-2 rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {menuAberto && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenuAberto(false)} />
          <aside className="relative flex flex-col w-64 max-w-[80%] bg-slate-900 text-white shadow-xl">
            <button
              onClick={() => setMenuAberto(false)}
              title="Fechar menu"
              className="absolute top-4 right-3 p-1 rounded hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {conteudo(true)}
          </aside>
        </div>
      )}
    </>
  );
}
