import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);
const BACKEND = 'http://127.0.0.1:3001';
const TOKEN_KEY = 'app_token';
const USER_KEY = 'app_user';

// localStorage can throw (private mode, blocked storage) and its contents can be
// corrupt — neither may be allowed to crash the whole app on startup.
function readStoredSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw = localStorage.getItem(USER_KEY);
    const user = raw ? JSON.parse(raw) : null;
    if (token && user && typeof user === 'object' && user.id) return { token, user };
  } catch { /* fall through to "signed out" */ }
  return { token: null, user: null };
}

function storeSession(token, user) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch { /* the session still works until the tab closes */ }
}

function clearStoredSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch { /* nothing to do */ }
}

// Every request in the app (including pages that call axios directly) carries the
// login token, so the server can tell whose data to return.
function setAuthHeader(token) {
  if (token) axios.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete axios.defaults.headers.common.Authorization;
}

export function AuthProvider({ children }) {
  const [initial] = useState(() => {
    const stored = readStoredSession();
    setAuthHeader(stored.token); // before any child effect can make a request
    return stored;
  });
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const hadTokenAtStart = useRef(!!initial.token);

  const isLoggedIn = !!token && !!user;

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    clearStoredSession();
    setAuthHeader(null);
  }, []);

  const saveSession = useCallback((newToken, newUser) => {
    if (typeof newToken !== 'string' || !newUser || typeof newUser !== 'object') {
      throw new Error('Unexpected response from the server');
    }
    setAuthHeader(newToken);
    setToken(newToken);
    setUser(newUser);
    storeSession(newToken, newUser);
  }, []);

  // A 401 from any request means the session is no longer valid (expired token,
  // server secret changed, account removed): sign out instead of leaving the user
  // on pages that silently fail. Wrong passwords at login are also 401, so the
  // auth routes are excluded.
  useEffect(() => {
    const id = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const url = String(error.config?.url ?? '');
        if (error.response?.status === 401 && !/\/api\/auth\/(login|register)/.test(url)) logout();
        return Promise.reject(error);
      },
    );
    return () => axios.interceptors.response.eject(id);
  }, [logout]);

  // On startup, check that the saved login still works. If the server is simply
  // unreachable, keep the session — being offline is not the same as being signed out.
  useEffect(() => {
    if (!hadTokenAtStart.current) return undefined;
    let cancelled = false;
    axios.get(`${BACKEND}/api/auth/me`, { timeout: 8000 })
      .then((res) => {
        if (!cancelled && res.data?.id) {
          setUser((prev) => {
            const next = { ...(prev || {}), ...res.data };
            try { localStorage.setItem(USER_KEY, JSON.stringify(next)); } catch { /* ignore */ }
            return next;
          });
        }
      })
      .catch(() => { /* 401 is handled by the interceptor; network errors keep the session */ });
    return () => { cancelled = true; };
  }, []);

  // Signing out in one tab signs out the others.
  useEffect(() => {
    const onStorage = (e) => { if (e.key === TOKEN_KEY && !e.newValue) logout(); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [logout]);

  const login = useCallback(async (username, password) => {
    const res = await axios.post(`${BACKEND}/api/auth/login`, { username, password });
    saveSession(res.data?.token, res.data?.user);
    return res.data;
  }, [saveSession]);

  const register = useCallback(async (username, password, displayName) => {
    const res = await axios.post(`${BACKEND}/api/auth/register`, { username, password, displayName });
    saveSession(res.data?.token, res.data?.user);
    return res.data;
  }, [saveSession]);

  return (
    <AuthContext.Provider value={{ token, user, isLoggedIn, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}