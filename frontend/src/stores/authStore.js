import { writable } from 'svelte/store';

// Try to restore user from localStorage immediately
let initialUser = null;
try {
  const stored = localStorage.getItem('tg_user');
  if (stored) initialUser = JSON.parse(stored);
} catch {}

export const currentUser = writable(initialUser);
export const authLoading = writable(false);
export const authMessage = writable({ type: '', text: '' });

// Normalize backend PascalCase fields to camelCase used across UI
function normalize(raw) {
  if (!raw) return null;
  return {
    userId: raw.UserId ?? raw.userId ?? raw.id,
    name: raw.Name ?? raw.name,
    role: raw.Role ?? raw.role,
    tenantId: raw.TenantId ?? raw.tenantId,
    tenantName: raw.TenantName ?? raw.tenantName
  };
}

export function setUser(user) {
  const normalized = normalize(user);
  currentUser.set(normalized);
  try { localStorage.setItem('tg_user', JSON.stringify(normalized)); } catch {}
}

// Hydration is now automatic on store creation
export function hydrateUser() {
  // No-op: hydration happens at module load
}

export function logout() {
  currentUser.set(null);
  try { localStorage.removeItem('tg_user'); } catch {}
}
