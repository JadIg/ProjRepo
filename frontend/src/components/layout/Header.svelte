<script>
  import { currentUser, logout } from '../../stores/authStore.js';
  import { forms } from '../../stores/formsStore.js';
  import { get } from 'svelte/store';

  function handleLogout() {
    forms.set([]);
    logout();
    window.location.hash = '#/login';
    window.location.reload();
  }
</script>

<header class="bg-linear-to-r from-slate-500 to-slate-700 text-white py-4 px-8 shadow-lg">
  <div class="max-w-7xl mx-auto flex justify-between items-center">
    <h1 class="text-2xl font-bold m-0">📝 TechForGood Forms</h1>
    {#if $currentUser}
      <div class="flex items-center gap-3 bg-white/15 backdrop-blur-sm py-2 px-3.5 rounded-lg">
        <span class="text-sm">{$currentUser.name} ({$currentUser.tenantName})</span>
        <button on:click={handleLogout} class="bg-white/25 border border-white/40 text-white py-1.5 px-3 rounded-md cursor-pointer text-xs hover:bg-white/35 transition">Logout</button>
      </div>
    {/if}
  </div>
</header>
