<script>
  import { login } from '../services/apiClient.js';
  import { setUser, authLoading, authMessage } from '../stores/authStore.js';
  import { loadForms } from '../stores/formsStore.js';

  let email = '';
  let password = '';

  async function handleLogin() {
    authLoading.set(true);
    authMessage.set({ type: '', text: '' });
    try {
      const raw = await login(email, password);
      setUser(raw);
      await loadForms();
      window.location.hash = '#/';
    } catch (e) {
      authMessage.set({ type: 'error', text: e.message || 'Login failed' });
    } finally {
      authLoading.set(false);
    }
  }
</script>

<main class="flex justify-center items-center min-h-screen p-12">
  <div class="bg-white rounded-xl shadow-xl p-10 w-full max-w-md">
    <h2 class="text-3xl font-bold text-gray-800 mb-4">Sign In</h2>
    <p class="text-gray-600 mb-6">Access your organization's forms.</p>
    {#if $authMessage.text}
      <div class="px-4 py-3 rounded-lg font-medium mb-2 {$authMessage.type==='error' ? 'bg-red-100 text-red-800 border-l-4 border-red-600' : 'bg-green-100 text-green-800 border-l-4 border-green-600'}">{$authMessage.text}</div>
    {/if}
    <form on:submit|preventDefault={handleLogin} class="flex flex-col gap-3.5 mt-4">
      <div class="flex flex-col gap-1.5">
        <label for="login-email" class="text-sm font-semibold text-gray-700">Email</label>
        <input id="login-email" type="email" bind:value={email} required placeholder="you@org.com" class="px-4 py-3 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition" />
      </div>
      <div class="flex flex-col gap-1.5">
        <label for="login-password" class="text-sm font-semibold text-gray-700">Password</label>
        <input id="login-password" type="password" bind:value={password} required class="px-4 py-3 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition" />
      </div>
      <button type="submit" disabled={$authLoading} class="mt-2 bg-linear-to-r from-slate-500 to-slate-700 text-white font-semibold py-3.5 px-5 rounded-lg text-base cursor-pointer hover:shadow-lg transition disabled:opacity-60 disabled:cursor-not-allowed">{$authLoading ? 'Signing in...' : 'Sign In'}</button>
    </form>
    <p class="mt-5 text-sm text-gray-600">No account? <a href="#/register" class="text-slate-500 font-semibold no-underline hover:underline">Register</a></p>
  </div>
</main>
