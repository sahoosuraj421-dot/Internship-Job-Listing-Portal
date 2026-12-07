import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const API_ORIGIN = API_BASE.replace(/\/api\/v1\/?$/, '');

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });

const ADMIN_TOKEN_KEY = 'portal_admin_token';
const USER_TOKEN_KEY = 'portal_user_token';
const USER_PROFILE_KEY = 'portal_user_profile';

export const getToken = () => localStorage.getItem(ADMIN_TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(ADMIN_TOKEN_KEY, t) : localStorage.removeItem(ADMIN_TOKEN_KEY));

export const getUserToken = () => localStorage.getItem(USER_TOKEN_KEY);
export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
export const setUserSession = (token, user) => {
  if (token && user) {
    localStorage.setItem(USER_TOKEN_KEY, token);
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_TOKEN_KEY);
    localStorage.removeItem(USER_PROFILE_KEY);
  }
};

export const resolveResumeUrl = (link) => {
  if (!link) return '';
  if (link.startsWith('/api/')) return `${API_ORIGIN}${link}`;
  return link;
};

api.interceptors.request.use((cfg) => {
  if (cfg.url.startsWith('/admin')) {
    const t = getToken();
    if (t) cfg.headers.Authorization = `Bearer ${t}`;
  } else if (cfg.url.startsWith('/auth') || cfg.url.startsWith('/applications')) {
    const ut = getUserToken();
    if (ut) cfg.headers.Authorization = `Bearer ${ut}`;
  }
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = err.config?.url || '';
    if (err.response?.status === 401) {
      if (url.startsWith('/admin') && !url.includes('/login')) {
        setToken(null);
        window.dispatchEvent(new Event('admin-logout'));
      } else if (url.startsWith('/auth') && !url.includes('/login') && !url.includes('/register')) {
        setUserSession(null, null);
        window.dispatchEvent(new Event('user-logout'));
      }
    }
    err.userMessage =
      err.response?.data?.message ||
      (err.request ? 'Cannot reach the server. Check your connection.' : err.message);
    return Promise.reject(err);
  },
);

export const opportunitiesApi = {
  list: (params) => api.get('/opportunities', { params }).then((r) => r.data),
  get: (id) => api.get(`/opportunities/${id}`).then((r) => r.data.data),
};

export const uploadsApi = {
  uploadResume: (payload) => api.post('/uploads/resume', payload).then((r) => r.data.data),
};

export const applicationsApi = {
  submit: (payload) => api.post('/applications', payload).then((r) => r.data.data),
};

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
  myApplications: () => api.get('/auth/my-applications').then((r) => r.data.data),
};

export const adminApi = {
  login: (creds) => api.post('/admin/login', creds).then((r) => r.data.token),
  listOpportunities: () => api.get('/admin/opportunities').then((r) => r.data.data),
  createOpportunity: (b) => api.post('/admin/opportunities', b).then((r) => r.data.data),
  updateOpportunity: (id, b) => api.put(`/admin/opportunities/${id}`, b).then((r) => r.data.data),
  deleteOpportunity: (id) => api.delete(`/admin/opportunities/${id}`),
  listApplications: () => api.get('/admin/applications').then((r) => r.data.data),
  setApplicationStatus: (id, status) => api.patch(`/admin/applications/${id}/status`, { status }).then((r) => r.data.data),
};

export default api;
