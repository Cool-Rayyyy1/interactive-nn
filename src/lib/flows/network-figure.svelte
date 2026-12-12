<script lang="ts">
	import type { Snippet } from 'svelte';

	let { id, title, instruction, children, reading }: {
		id: string;
		title: string;
		instruction: string;
		children: Snippet;
		reading: Snippet;
	} = $props();
</script>

<figure {id} class="diagram not-prose">
	<figcaption>
		<strong>{title}</strong>
		<span>{instruction}</span>
	</figcaption>
	<div class="paper">{@render children()}</div>
	<p class="reading" aria-live="polite" aria-atomic="true">{@render reading()}</p>
</figure>

<style>
	.diagram {
		--wire: #70879a;
		--teal: #0f766e;
		container-type: inline-size;
		margin: 1.5rem 0 2rem;
		color: #142e40;
		background: #fff;
		border: 1px solid #cedae0;
		border-radius: 1rem;
		overflow: hidden;
		scroll-margin-top: 1rem;
	}
	figcaption { display: grid; gap: .25rem; padding: 1rem 1.25rem; border-bottom: 1px solid #dbe5ea; }
	figcaption strong { font-size: 1.15rem; letter-spacing: -.025em; }
	figcaption span, .reading { font-size: .875rem; line-height: 1.5; }
	figcaption span { color: #465b69; }
	.paper { background: radial-gradient(circle, #d7e3e6 .8px, transparent 1px) 0 0 / 14px 14px, #f7fafb; }
	.reading { margin: 0; border-top: 1px solid #dbe5ea; padding: .75rem 1.25rem; color: #334f59; }
</style>
