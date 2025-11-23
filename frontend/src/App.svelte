<script>
  import { onMount } from 'svelte';
  import Header from './components/layout/Header.svelte';
  import Sidebar from './components/layout/Sidebar.svelte';
  import Router from './router/Router.svelte';
  import { currentUser, hydrateUser } from './stores/authStore.js';

  onMount(() => {
    hydrateUser();
  });
</script>

<div class="min-h-screen flex flex-col">
  {#if $currentUser}
    <Header />
  {/if}
  <div class="flex flex-1 min-h-[calc(100vh-70px)]">
    {#if $currentUser}
    <Sidebar navigate={(p) => window.location.hash = `#${p}` } />
      {/if}
    <section class="flex-1 overflow-y-auto bg-gray-50"><Router /></section>
  </div>
</div>

<style>
  :global(body){font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;background:#f5f7fa;margin:0;color:#2d3748;}*{box-sizing:border-box;}
</style>