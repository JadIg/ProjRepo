<script>
  import { register, getTenants } from '../services/apiClient.js';
  import { setUser, authLoading, authMessage } from '../stores/authStore.js';
  import { loadForms } from '../stores/formsStore.js';
  import { onMount } from 'svelte';

  let name = '';
  let email = '';
  let password = '';
  let organization = '';
  let tenants = [];
  let tenantsLoading = true;

  onMount(async () => {
    tenantsLoading = true;
    try {
      tenants = await getTenants();
    } catch {}
    tenantsLoading = false;
  });

  async function handleRegister() {
    if (password.length < 6) {
      authMessage.set({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }
    authLoading.set(true);
    authMessage.set({ type: '', text: '' });
    try {
      // Convert organization to number or undefined
      const tenantId = organization && !isNaN(Number(organization)) ? Number(organization) : undefined;
      console.log('Register payload:', { name, email, password, tenantId });
      const user = await register(name, email, password, tenantId);
      setUser(user);
      await loadForms();
      window.location.hash = '#/';
    } catch (e) {
      authMessage.set({ type: 'error', text: e.message || 'Registration failed' });
    } finally {
      authLoading.set(false);
    }
  }
</script>

<main class="flex justify-center items-center min-h-screen p-12">
  <div class="bg-white rounded-xl shadow-xl p-10 w-full max-w-md">
    <h2 class="text-3xl font-bold text-gray-800 mb-4">Create Account</h2>
    <p class="text-gray-600 mb-6">Join an organization to start filling forms.</p>
    {#if $authMessage.text}
      <div class="px-4 py-3 rounded-lg font-medium mb-2 {$authMessage.type==='error' ? 'bg-red-100 text-red-800 border-l-4 border-red-600' : 'bg-green-100 text-green-800 border-l-4 border-green-600'}">{$authMessage.text}</div>
    {/if}
    <form on:submit|preventDefault={handleRegister} class="flex flex-col gap-3.5 mt-4">
      <div class="flex flex-col gap-1.5">
        <label for="reg-name" class="text-sm font-semibold text-gray-700">Full Name</label>
        <input id="reg-name" type="text" bind:value={name} required class="px-4 py-3 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition" />
      </div>
      <div class="flex flex-col gap-1.5">
        <label for="reg-email" class="text-sm font-semibold text-gray-700">Email</label>
        <input id="reg-email" type="email" bind:value={email} required class="px-4 py-3 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition" />
      </div>
      <div class="flex flex-col gap-1.5">
        <label for="reg-password" class="text-sm font-semibold text-gray-700">Password</label>
        <input id="reg-password" type="password" bind:value={password} minlength="6" required class="px-4 py-3 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition" />
      </div>
      <div class="flex flex-col gap-1.5">
        <label for="reg-organization" class="text-sm font-semibold text-gray-700">Organization</label>
        <select id="reg-organization" bind:value={organization} class="px-4 py-3 border-2 border-gray-200 rounded-lg text-base focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10 transition">
          <option value="">None / Create New</option>
          {#if tenantsLoading}
            <option disabled>Loading...</option>
          {:else}
            {#each tenants as t}
              <option value={t.id}>{t.name}</option>
            {/each}
          {/if}
        </select>
      </div>
      <button type="submit" disabled={$authLoading} class="mt-2 bg-linear-to-r from-slate-500 to-slate-700 text-white font-semibold py-3.5 px-5 rounded-lg text-base cursor-pointer hover:shadow-lg transition disabled:opacity-60 disabled:cursor-not-allowed">{$authLoading ? 'Creating...' : 'Sign Up'}</button>
    </form>
    <p class="mt-5 text-sm text-gray-600">Already have an account? <a href="#/login" class="text-slate-500 font-semibold no-underline hover:underline">Sign in</a></p>
  </div>
</main>
