import { useCallback, useEffect, useState } from 'react';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
export const DJANGO_ADMIN_URL = `${API_URL.replace(/\/api$/, '')}/admin/`;

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/** Ringkas respons error DRF ({ detail } atau { kolom: [pesan] }) menjadi satu kalimat. */
export function errorText(data, fallback = 'Permintaan ke server gagal.') {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return String(data.detail);
  const messages = Object.values(data).flat().filter(item => typeof item === 'string');
  return messages.length ? messages.join(' ') : fallback;
}

/** Pesan error per kolom dari respons 400 DRF, mis. { email: 'Masukkan alamat email yang valid.' } */
export function fieldErrors(error) {
  if (error?.status !== 400 || !error.data || typeof error.data !== 'object') return {};
  return Object.fromEntries(
    Object.entries(error.data)
      .filter(([key]) => key !== 'detail' && key !== 'non_field_errors')
      .map(([key, value]) => [key, [].concat(value).join(' ')]),
  );
}

/** fetch ke API Django. `body` berupa objek (dikirim sebagai JSON) atau FormData (untuk unggah foto). */
export async function request(path, { body, headers, ...options } = {}) {
  const isForm = body instanceof FormData;
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { Accept: 'application/json', ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body === undefined || isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Server tidak dapat dihubungi. Pastikan server Django sedang berjalan.');
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(errorText(data, `Permintaan gagal (kode ${response.status}).`), response.status, data);
  return data;
}

export const rows = value => (Array.isArray(value) ? value : value?.results || []);

/** Ambil data GET. Mengembalikan { data, loading, error, status, reload }; status = kode HTTP (0 bila server tidak terjangkau). */
export function useApi(path, fetcher = request) {
  const [state, setState] = useState({ data: null, loading: Boolean(path), error: '', status: 0 });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!path) return undefined;
    let active = true;
    setState(current => ({ ...current, loading: true, error: '', status: 0 }));
    fetcher(path)
      .then(data => active && setState({ data, loading: false, error: '', status: 200 }))
      .catch(error => active && setState({ data: null, loading: false, error: error.message, status: error.status || 0 }));
    return () => { active = false; };
  }, [path, version, fetcher]);
  const reload = useCallback(() => setVersion(value => value + 1), []);
  return { ...state, reload };
}
