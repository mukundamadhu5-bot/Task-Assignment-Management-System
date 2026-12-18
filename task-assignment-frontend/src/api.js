const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const token = localStorage.getItem('token');
  let response;
  try {
    response = await fetch(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error('Cannot reach the backend. Check VITE_API_URL and that the Render service is running.');
  }

  const text = await response.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:expired'));
    }
    throw new Error(data.message || data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const authApi = {
  login: (payload) => api('/auth/login', { method: 'POST', body: payload }),
  register: (payload) => api('/auth/register', { method: 'POST', body: payload }),
};

export const taskApi = {
  list: () => api('/tasks'),
  create: (payload) => api('/tasks', { method: 'POST', body: payload }),
  updateStatus: (id, status) => api(`/tasks/${id}/status`, { method: 'PATCH', body: { status } }),
  members: () => api('/users/members'),
};
