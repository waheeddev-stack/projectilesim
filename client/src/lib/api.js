// Thin fetch wrapper for the Express API. Cookies carry the session (httpOnly).

export function resolveApiBase(raw) {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '/api';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

const BASE = resolveApiBase(import.meta.env?.VITE_API_URL);
const IS_CROSS_ORIGIN = /^https?:\/\//i.test(BASE);
const TOKEN_KEY = 'pms_bearer_token';
let memoryToken = null;

function getToken() {
  if (!IS_CROSS_ORIGIN) return null;
  if (memoryToken) return memoryToken;
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(TOKEN_KEY) : null;
  } catch {
    return null;
  }
}

function setToken(token) {
  if (!IS_CROSS_ORIGIN) return;
  memoryToken = token || null;
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore storage errors */
  }
}

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request(path, { method = 'GET', body, query } = {}) {
  const qs = query
    ? '?' +
      new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== '' && v !== null))
    : '';
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}${qs}`, {
      method,
      credentials: 'include',
      headers: Object.keys(headers).length ? headers : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Cannot reach the server. Is the API running?');
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    if (res.status === 401) setToken(null);
    throw new ApiError(
      res.status,
      data?.error?.code || 'ERROR',
      data?.error?.message || `Request failed (${res.status})`,
    );
  }
  return data;
}

export const api = {
  me: () => request('/auth/me'),
  register: async (body) => {
    const data = await request('/auth/register', { method: 'POST', body });
    if (data?.token) setToken(data.token);
    return data;
  },
  login: async (body) => {
    const data = await request('/auth/login', { method: 'POST', body });
    if (data?.token) setToken(data.token);
    return data;
  },
  logout: async () => {
    try {
      return await request('/auth/logout', { method: 'POST' });
    } finally {
      setToken(null);
    }
  },
  listExperiments: (query) => request('/experiments', { query }),
  getExperiment: (id) => request(`/experiments/${id}`),
  createExperiment: (body) => request('/experiments', { method: 'POST', body }),
  deleteExperiment: (id) => request(`/experiments/${id}`, { method: 'DELETE' }),
  stats: () => request('/stats'),
};
