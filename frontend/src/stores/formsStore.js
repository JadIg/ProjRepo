import { writable, get } from 'svelte/store';
import { getForms, getForm, getFormStats, deleteForm as apiDeleteForm, submitForm as apiSubmitForm } from '../services/apiClient.js';
import { currentUser } from './authStore.js';

export const forms = writable([]);
export const formsLoading = writable(false);
export const formsMessage = writable({ type: '', text: '' });
export const selectedForm = writable(null);
export const statsData = writable(null);

export async function loadForms() {
  const user = get(currentUser);
  if (!user?.tenantId) return;
  formsLoading.set(true);
  formsMessage.set({ type: '', text: '' });
  try {
    const data = await getForms(user.tenantId, user.userId, user.role);
    forms.set(data);
  } catch (e) {
    formsMessage.set({ type: 'error', text: e.message });
    forms.set([]);
  } finally {
    formsLoading.set(false);
  }
}

export async function openForm(id) {
  formsLoading.set(true);
  formsMessage.set({ type: '', text: '' });
  try {
    const data = await getForm(id);
    selectedForm.set(data);
    statsData.set(null);
  } catch (e) {
    formsMessage.set({ type: 'error', text: e.message });
  } finally {
    formsLoading.set(false);
  }
}

export async function openStats(id) {
  formsLoading.set(true);
  formsMessage.set({ type: '', text: '' });
  try {
    const data = await getFormStats(id);
    statsData.set(data);
  } catch (e) {
    formsMessage.set({ type: 'error', text: e.message });
  } finally {
    formsLoading.set(false);
  }
}

export async function removeForm(id, title) {
  if (!confirm(`Move form "${title}" to trash? You can restore it later.`)) return false;
  const user = get(currentUser);
  formsLoading.set(true);
  try {
    await apiDeleteForm(id, user?.userId);
    forms.update(list => list.filter(f => f.id !== id));
    formsMessage.set({ type: 'success', text: `Form "${title}" moved to trash.` });
    return true;
  } catch (e) {
    formsMessage.set({ type: 'error', text: e.message });
    return false;
  } finally {
    formsLoading.set(false);
  }
}

export async function submitSelectedForm(answers) {
  const form = get(selectedForm);
  const user = get(currentUser);
  if (!form) return;
  formsLoading.set(true);
  try {
    const payload = {
      userId: user ? user.userId : null,
      answers: Object.entries(answers)
        .filter(([_, val]) => val !== '')
        .map(([qId, val]) => ({ questionId: parseInt(qId), value: val.toString() }))
    };
    await apiSubmitForm(form.id, payload);
    return true;
  } catch (e) {
    formsMessage.set({ type: 'error', text: e.message });
    return false;
  } finally {
    formsLoading.set(false);
  }
}

export function clearSelection() {
  selectedForm.set(null);
  statsData.set(null);
}
