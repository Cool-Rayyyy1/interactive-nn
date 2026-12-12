<script lang="ts">
	import { page } from '$app/state';
	import { courseTrail } from '$lib/course-navigation';
	import * as Breadcrumb from '$lib/components/ui/breadcrumb/index.js';

	const trail = $derived(courseTrail(page.url.pathname, page.url.hash));
</script>

<Breadcrumb.Root aria-label="Breadcrumb" class="min-w-0">
	<Breadcrumb.List class="gap-x-2 gap-y-1 text-sm leading-snug">
		{#each trail as crumb, i}
			{#if i === trail.length - 1}
				<Breadcrumb.Item class="min-w-0">
					<Breadcrumb.Page class="font-semibold text-slate-800">{crumb.title}</Breadcrumb.Page>
				</Breadcrumb.Item>
			{:else}
				<Breadcrumb.Item class="hidden text-slate-600 md:inline-flex">
					{#if crumb.url}
						<Breadcrumb.Link href={crumb.url}>{crumb.title}</Breadcrumb.Link>
					{:else}
						<span>{crumb.title}</span>
					{/if}
				</Breadcrumb.Item>
				<Breadcrumb.Separator class="hidden text-slate-400 md:inline-flex" />
			{/if}
		{/each}
	</Breadcrumb.List>
</Breadcrumb.Root>
