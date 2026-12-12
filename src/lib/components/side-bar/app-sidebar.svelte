<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import { about, courseSections, courseTrail } from '$lib/course-navigation';
	import type { ComponentProps } from 'svelte';

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof Sidebar.Root> = $props();
	const sidebar = Sidebar.useSidebar();
	const current = $derived(courseTrail(page.url.pathname, page.url.hash).at(-1)?.url);
	afterNavigate(() => sidebar.setOpenMobile(false));
</script>

<Sidebar.Root {...restProps} bind:ref>
	<Sidebar.Header>
		<div class="flex flex-col place-items-center">
			<h1 class="text-xl font-bold text-blue-400">
				<a href="/">Interactive NN</a>
			</h1>
			<img class="object-fit h-32 w-32" alt="Interactive-NN Logo" src="/nn-icon.png" />
		</div>
	</Sidebar.Header>

	<Sidebar.Separator class="m-1" />

	<Sidebar.Content>
		{#each courseSections as group (group.title)}
			<Sidebar.Group>
				<Sidebar.GroupLabel class="h-auto min-h-8 py-1 text-base leading-snug font-semibold text-slate-800">
					{#if group.url}
						<a href={group.url} aria-current={current === group.url ? 'page' : undefined}>{group.title}</a>
					{:else}
						{group.title}
					{/if}
				</Sidebar.GroupLabel>

				<Sidebar.GroupContent>
					<Sidebar.Menu>
						{#each group.items as item (item.url)}
							<Sidebar.MenuItem>
								<Sidebar.MenuButton isActive={current === item.url}
									class="h-auto min-h-8 py-1.5 pr-2 pl-4 leading-snug whitespace-normal data-[active=true]:bg-blue-50 data-[active=true]:text-blue-800">
									{#snippet child({ props })}
										<a href={item.url} aria-current={current === item.url ? 'page' : undefined} {...props}>{item.title}</a>
									{/snippet}
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
						{/each}
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
		{/each}
	</Sidebar.Content>

	<Sidebar.Footer>
		<Sidebar.Group>
			<Sidebar.GroupLabel class="text-sm font-semibold text-slate-700 hover:bg-sidebar-accent">
				<a href={about.url} aria-current={current === about.url ? 'page' : undefined}>{about.title}</a>
			</Sidebar.GroupLabel>
		</Sidebar.Group>
	</Sidebar.Footer>

	<Sidebar.Rail />
</Sidebar.Root>
