<script lang="ts">
	import { interactiveVisualization } from '$lib/course-navigation';
</script>

<div class="mt-4 flex justify-center">
	<article class="prose lg:prose-xl">
		<h2>Welcome to Interactive NN!</h2>
		<p>
			Interactive NN is an interactive learning platform for learning the concepts, math, and
			intuition behind <span class="text-blue-400">Neural Networks</span> interactively.
		</p>

		<p>
			This tool is free and open source software, supported by <span class="font-bold"
				>NIH Grant #####</span
			>.
		</p>

		<p>
			The learning path for Interacative NN is organized chronologically, and we recommend that
			students start with the basics in the <a href="/getting-started">Getting Started</a> section. If
			some concepts are already familiar, they can be skipped.
		</p>

		<p>
			In <strong>{interactiveVisualization.title}</strong>, explore how neurons connect in
			<a href={interactiveVisualization.network.url}>{interactiveVisualization.network.title}</a>,
			then adjust the weights in
			<a href={interactiveVisualization.training.url}>{interactiveVisualization.training.title}</a>.
		</p>

		<p>More about this website and tool can be found in the <a href="/about">About</a> page.</p>
	</article>
</div>
