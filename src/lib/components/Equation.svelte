<script lang="ts">
	import katex from 'katex';

	let { latex }: { latex: string } = $props();
	const markup = $derived(katex.renderToString(latex, { throwOnError: false }));
</script>

{@html markup}
