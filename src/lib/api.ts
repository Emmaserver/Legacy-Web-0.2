const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // Recupera o token de autenticação gravado no browser
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // No login, 401 significa credenciais erradas (não sessão expirada)
  const eLogin = endpoint.startsWith('/auth/login');

  if (response.status === 401 && !eLogin) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    throw new Error('Sessão expirada. Por favor, faça login novamente.');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const mensagem = Array.isArray(errorData.message) ? errorData.message.join('. ') : errorData.message;
    throw new Error(
      eLogin && response.status === 401
        ? 'Email ou password incorretos.'
        : mensagem || `Erro na requisição: ${response.statusText}`,
    );
  }

  return response.json();
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Para listas de seleção e tabelas pequenas: pede até 1000 itens de uma vez.
const LIMITE_LISTAS = 1000;

export async function apiFetchPaginated<T>(endpoint: string, options: RequestInit = {}): Promise<T[]> {
  const url = endpoint.includes('limit=')
    ? endpoint
    : `${endpoint}${endpoint.includes('?') ? '&' : '?'}limit=${LIMITE_LISTAS}`;
  const resultado = await apiFetch<PaginatedResponse<T>>(url, options);
  return resultado.data;
}