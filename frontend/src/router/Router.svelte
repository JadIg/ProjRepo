<script>
  import { onMount } from "svelte";
  import { routes, matchRoute } from "./routes.js";
  import { currentUser } from "../stores/authStore.js";
  import { loadForms } from "../stores/formsStore.js";
  import { get } from "svelte/store";

  let currentPath = getInitialPath();
  let component = null;
  let params = {};
  let loading = true;
  let error = null;

  function getInitialPath() {
    const hash = window.location.hash || "#/";
    return hash.slice(1) || "/";
  }

  async function loadComponent(path) {
    loading = true;
    error = null;
    component = null;
    params = {};
    const match = matchRoute(path);
    if (!match) {
      // fallback to root
      window.location.hash = "#/";
      return loadComponent("/");
    }
    params = match.params;
    try {
      const mod = await match.loader();
      component = mod.default;
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  function navigate(path) {
    if (path === currentPath) return;
    window.location.hash = `#${path}`;
  }

  function handleHashChange() {
    currentPath = getInitialPath();
    checkAuthAndLoadComponent();
  }

  function checkAuthAndLoadComponent() {
    const user = get(currentUser);
    const publicPaths = ["/login", "/register"];
    const isPublic = publicPaths.includes(currentPath);

    if (!user && !isPublic) {
      window.location.hash = "#/login";
      currentPath = "/login";
    }

    loadComponent(currentPath);
  }

  onMount(() => {
    window.addEventListener("hashchange", handleHashChange);
    checkAuthAndLoadComponent();
    const user = get(currentUser);
    if (user) loadForms();
    return () => window.removeEventListener("hashchange", handleHashChange);
  });
</script>

{#if loading}
  <div class="route-loading">Loading...</div>
{:else if error}
  <div class="route-error">{error}</div>
{:else if component}
  <svelte:component this={component} {params} {navigate} />
{/if}

<style>
  .route-loading,
  .route-error {
    padding: 2rem;
    text-align: center;
  }
  .route-error {
    color: #b83280;
  }
</style>
