import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ApiError, request, useApi } from './api.js';

// Token JWT disimpan di sessionStorage: otomatis hilang saat tab browser ditutup.
const KEY_ACCESS = 'admin.access';
const KEY_REFRESH = 'admin.refresh';
const tokens = {
  get access() { return sessionStorage.getItem(KEY_ACCESS); },
  get refresh() { return sessionStorage.getItem(KEY_REFRESH); },
  save({ access, refresh }) {
    if (access) sessionStorage.setItem(KEY_ACCESS, access);
    if (refresh) sessionStorage.setItem(KEY_REFRESH, refresh);
  },
  clear() {
    sessionStorage.removeItem(KEY_ACCESS);
    sessionStorage.removeItem(KEY_REFRESH);
  },
};

const SESI_BERAKHIR = 'Sesi Anda telah berakhir. Silakan masuk kembali.';
let refreshing = null; // satu proses refresh dipakai bersama oleh permintaan yang bersamaan

function refreshAccess() {
  if (!tokens.refresh) return Promise.reject(new ApiError(SESI_BERAKHIR, 401));
  refreshing ??= request('/auth/token/refresh/', { method: 'POST', body: { refresh: tokens.refresh } })
    .then(data => { tokens.save(data); return data.access; })
    .finally(() => { refreshing = null; });
  return refreshing;
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (tokens.refresh ? 'checking' : 'guest')); // checking | guest | authenticated
  const [notice, setNotice] = useState(null); // { text, tone } untuk ditampilkan di halaman masuk

  const endSession = useCallback((text = '', tone = 'info') => {
    tokens.clear();
    setUser(null);
    setStatus('guest');
    setNotice(text ? { text, tone } : null);
  }, []);

  /** fetch dengan token admin; access token yang kedaluwarsa diperpanjang otomatis satu kali. */
  const authRequest = useCallback(async (path, options = {}) => {
    const send = token => request(path, { ...options, headers: { ...options.headers, Authorization: `Bearer ${token}` } });
    try {
      if (!tokens.access) throw new ApiError(SESI_BERAKHIR, 401);
      return await send(tokens.access);
    } catch (error) {
      if (error.status !== 401) throw error;
    }
    let access;
    try {
      access = await refreshAccess();
    } catch (error) {
      if (error.status === 0) throw error; // server mati: sesi tidak dihapus
      endSession(SESI_BERAKHIR);
      throw new ApiError(SESI_BERAKHIR, 401);
    }
    try {
      return await send(access);
    } catch (error) {
      if (error.status === 401) endSession(SESI_BERAKHIR);
      throw error;
    }
  }, [endSession]);

  // Saat halaman dimuat ulang, cek apakah token yang tersimpan masih sah.
  useEffect(() => {
    if (status !== 'checking') return undefined;
    let active = true;
    authRequest('/auth/me/')
      .then(me => { if (active) { setUser(me); setStatus('authenticated'); } })
      .catch(error => {
        if (!active) return;
        if (error.status === 403) endSession('Akun ini tidak lagi memiliki akses admin.', 'error');
        else endSession(error.status === 0 ? error.message : SESI_BERAKHIR, error.status === 0 ? 'error' : 'info');
      });
    return () => { active = false; };
  }, [status, authRequest, endSession]);

  const login = useCallback(async (username, password) => {
    const data = await request('/auth/token/', { method: 'POST', body: { username, password } });
    tokens.save(data);
    setUser(data.user);
    setNotice(null);
    setStatus('authenticated');
    return data.user;
  }, []);

  const logout = useCallback(() => {
    const refresh = tokens.refresh;
    endSession('Anda telah keluar dari panel admin.', 'success');
    // Cabut refresh token di server agar tidak bisa dipakai lagi.
    if (refresh) request('/auth/logout/', { method: 'POST', body: { refresh } }).catch(() => {});
  }, [endSession]);

  const value = useMemo(
    () => ({ user, status, notice, login, logout, authRequest }),
    [user, status, notice, login, logout, authRequest],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus dipakai di dalam <AuthProvider>.');
  return context;
}

/** Sama seperti useApi, tetapi memakai token admin. */
export function useAuthApi(path) {
  const { authRequest } = useAuth();
  return useApi(path, authRequest);
}

/** Pembungkus rute panel admin: tamu diarahkan ke halaman masuk. */
export function RequireAdmin({ children }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'checking') {
    return <div className="layar-tunggu" role="status"><span className="spinner" aria-hidden="true" /> Memeriksa sesi admin…</div>;
  }
  if (status !== 'authenticated') return <Navigate to="/masuk" replace state={{ from: location.pathname + location.search }} />;
  return children;
}
