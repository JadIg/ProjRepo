# TechForGood Forms Frontend (Refactored)

This frontend has been refactored from a single, monolithic `App.svelte` into a layered, maintainable architecture with clear separation of concerns: routing, pages, layout, state stores, and service/API access.

## Quick Start

```bash
cd frontend
npm install
npm run dev
```
Visit: http://localhost:5173

## High-Level Architecture

| Layer | Purpose |
|-------|---------|
| `src/router` | Lightweight hash router (no external dependency) + route matching with dynamic imports for code splitting. |
| `src/pages` | Page-level components (Login, Register, Dashboard, Form Fill, Stats, Form Builder wrapper). |
| `src/components/layout` | Reusable structural UI (Header, Sidebar). |
| `src/lib` | Existing complex widgets (e.g. `FormBuilder.svelte`) kept intact; future work: break into smaller components. |
| `src/services` | API client abstraction (fetch wrappers & domain calls). |
| `src/stores` | Svelte stores for auth & forms state (centralized, testable). |
| `src/assets` / `app.css` | Global styles & static assets. |

## Directory Structure (Simplified)

```
src/
	App.svelte              # Shell: Header + Sidebar + <Router />
	main.js                 # Mounts App
	router/
		routes.js             # Route table & matcher
		Router.svelte         # Resolves current route, loads component
	pages/
		LoginPage.svelte
		RegisterPage.svelte
		DashboardPage.svelte
		FormFillPage.svelte
		StatsPage.svelte
		FormBuilderPage.svelte
	components/
		layout/
			Header.svelte
			Sidebar.svelte
	services/
		apiClient.js          # All HTTP calls centralized
	stores/
		authStore.js          # Auth/user state
		formsStore.js         # Forms, selection, stats & actions
	lib/
		FormBuilder.svelte    # (Original complex component)
```

## Key Improvements

- Removed massive conditional branches from `App.svelte` and replaced with dedicated page components.
- Introduced simple router (hash-based) with dynamic imports for performance; avoids adding dependencies.
- Centralized all network access in `apiClient.js` for easier error handling and future token injection.
- Added dedicated stores (`authStore.js`, `formsStore.js`) to make state explicit and reusable across pages.
- Isolated layout elements (Header, Sidebar) so page components focus only on their primary responsibility.
- Prepared ground for incremental splitting of `FormBuilder.svelte` into smaller subcomponents (future task).

## Usage Notes

- Auth guard: navigating to protected paths (`/`, `/forms/new`, etc.) without a user automatically redirects to `#/login`.
- Dynamic imports allow future code splitting of heavy components without manual configuration.
- To add a new page: define a route entry in `routes.js`, create the page component, and use `navigate('/your/path')`.
- API base URL currently hard-coded (`http://localhost:5000`); move to environment config if needed.

## Future Enhancements (Suggested)

1. Break `FormBuilder.svelte` into:
	 - `QuestionEditor.svelte`
	 - `QuestionList.svelte`
	 - `FormSettings.svelte`
2. Add token-based auth & interceptor for 401 refresh.
3. Replace hash router with SvelteKit for SSR, file-based routing, and better deployment flexibility.
4. Add unit tests for stores & services (e.g. using Vitest).
5. Add accessibility fixes for label associations & drag roles (warnings surfaced during build).

## Migrating to SvelteKit (Optional Roadmap)

If you choose to migrate later:
1. `npm create svelte@latest` in a new directory.
2. Move `lib/` components and stores under `src/lib` in SvelteKit.
3. Convert `pages/` to SvelteKit `src/routes` structure (`+page.svelte`, `+layout.svelte`).
4. Replace custom router with SvelteKit navigation & load functions.
5. Move API base URL to environment via `.env` and `import.meta.env`.

## Original Template Info

The original Vite + Svelte template documentation has been condensed. For full details refer to the official repos:
- Svelte: https://github.com/sveltejs/svelte
- Vite Plugin: https://github.com/sveltejs/vite-plugin-svelte

