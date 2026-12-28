<script lang="ts">
  import CustomBreadcrumbs from '$lib/components/layout/custom-breadcrumbs.svelte';
  import AppSidebar from '$lib/components/side-bar/app-sidebar.svelte';
  import * as Sidebar from '$lib/components/ui/sidebar/index.js';

  import 'katex/dist/katex.min.css';
  import '../app.css';

  // Svelte 5 runes layout：从 $props() 里取 children
  let { children } = $props();
</script>

<Sidebar.Provider>
  <AppSidebar />
  <Sidebar.Inset class="min-w-0">
    <header class="flex min-h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-3 py-2 sm:px-5">
      <Sidebar.Trigger class="size-9 shrink-0 text-slate-600" />
      <span aria-hidden="true" class="h-5 w-px shrink-0 bg-slate-200"></span>
      <CustomBreadcrumbs />
    </header>
    <div class="m-2">
      {@render children()}
    </div>
  </Sidebar.Inset>
</Sidebar.Provider>
