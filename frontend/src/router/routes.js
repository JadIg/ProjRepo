// Simple hash-based route table
// Each route maps to a component loader function (dynamic import) for code splitting potential later.

export const routes = {
  '/': () => import('../pages/DashboardPage.svelte'),
  '/login': () => import('../pages/LoginPage.svelte'),
  '/register': () => import('../pages/RegisterPage.svelte'),
  '/forms/new': () => import('../pages/FormBuilderPage.svelte'),
  '/forms/:id': () => import('../pages/FormFillPage.svelte'),
  '/forms/:id/edit': () => import('../pages/FormBuilderPage.svelte'),
  '/forms/:id/stats': () => import('../pages/StatsPage.svelte')
};

export function matchRoute(path) {
  // Exact match first
  if (routes[path]) return { loader: routes[path], params: {} };

  // Param match: /forms/:id, /forms/:id/edit, /forms/:id/stats
  const patterns = [
    { pattern: /^\/forms\/([^/]+)$/ , route: '/forms/:id' },
    { pattern: /^\/forms\/([^/]+)\/edit$/ , route: '/forms/:id/edit' },
    { pattern: /^\/forms\/([^/]+)\/stats$/ , route: '/forms/:id/stats' }
  ];
  for (const p of patterns) {
    const m = path.match(p.pattern);
    if (m) {
      return { loader: routes[p.route], params: { id: m[1] } };
    }
  }
  return null;
}
