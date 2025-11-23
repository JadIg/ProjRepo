// Base URL: prefer env override (e.g. Vite: VITE_API_URL), fallback to localhost
export const API_URL = import.meta?.env?.VITE_API_URL || 'http://localhost:5000';

// Optional global unauthorized handler (set externally)
let onUnauthorized = null;
export function setOnUnauthorized(fn) { onUnauthorized = fn; }

// Utility to build query strings from object (skips undefined/null)
function toQuery(params = {}) {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return q ? `?${q}` : '';
}

function buildHeaders(extra = {}) {
  const base = { 'Content-Type': 'application/json' };
  return { ...base, ...extra };
}

// Core request with timeout + structured error
// Define an options shape explicitly to satisfy Svelte compiler/type checks
/** @typedef {{ method?: string; headers?: Record<string,string>; body?: any; timeout?: number }} RequestOpts */
async function request(path, /** @type {RequestOpts} */ { method = 'GET', headers = {}, body, timeout = 15000 } = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  const opts = { method, headers: buildHeaders(headers), signal: controller.signal };
  if (body !== undefined) opts.body = JSON.stringify(body);
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, opts);
  } catch (e) {
    clearTimeout(id);
    if (e.name === 'AbortError') {
      const err = new Error('Request timed out'); // @ts-ignore augment
      err.status = 0; throw err;
    }
    throw e;
  }
  clearTimeout(id);
  if (!res.ok) {
    const text = await res.text();
    const message = text || (res.status === 401 ? 'Unauthorized' : `Request failed: ${res.status}`);
    const error = new Error(message); // @ts-ignore augment dynamic fields
    error.status = res.status; // @ts-ignore
    error.path = path;
    if (res.status === 401 && typeof onUnauthorized === 'function') {
      try { onUnauthorized(error); } catch {}
    }
    throw error;
  }
  if (res.status === 204) return null;
  try { return await res.json(); } catch { return null; }
}

export async function login(email, password) {
  try {
    return await request('/auth/login', { method: 'POST', body: { email, password } });
  } catch (e) {
    if (e.status === 401) e.message = 'Invalid email or password.';
    throw e;
  }
}
export async function register(name, email, password, tenantId) {
  // Only include tenantId if defined, and use correct property name
  const body = tenantId !== undefined ? { name, email, password, tenantId } : { name, email, password };
  return request('/auth/register', { method: 'POST', body });
}
export async function getTenants() {
  return request('/tenants');
}
export async function getForms(tenantId, userId, role) {
  return request(`/forms${toQuery({ tenantId, userId, role })}`);
}
export async function getForm(id) {
  return request(`/forms/${id}`);
}
export async function createForm(payload) {
  return request('/forms', { method: 'POST', body: payload });
}
export async function updateForm(id, payload) {
  return request(`/forms/${id}`, { method: 'PUT', body: payload });
}
export async function deleteForm(id, userId) {
  return request(`/forms/${id}${toQuery({ userId })}`, { method: 'DELETE' });
}
export async function getDeletedForms(tenantId) {
  return request(`/forms/deleted${toQuery({ tenantId })}`);
}
export async function restoreForm(id) {
  return request(`/forms/${id}/restore`, { method: 'POST' });
}
export async function permanentlyDeleteForm(id) {
  return request(`/forms/${id}/permanent`, { method: 'DELETE' });
}
export async function submitForm(formId, payload) {
  try {
    return await request(`/forms/${formId}/submit`, { method: 'POST', body: payload });
  } catch (e) {
    if (e.status === 401) e.message = 'Form requires authentication. Please sign in.';
    throw e;
  }
}
export async function getFormStats(formId) {
  return request(`/forms/${formId}/stats`);
}

// Additional helpers (versions, submissions)
export async function getFormVersions(id) { return request(`/forms/${id}/versions`); }
export async function getFormSubmissions(id) { return request(`/forms/${id}/submissions`); }

export const api = {
  login,
  register,
  getTenants,
  getForms,
  getForm,
  createForm,
  updateForm,
  deleteForm,
  getDeletedForms,
  restoreForm,
  permanentlyDeleteForm,
  submitForm,
  getFormStats,
  getFormVersions,
  getFormSubmissions,
  setOnUnauthorized
};
