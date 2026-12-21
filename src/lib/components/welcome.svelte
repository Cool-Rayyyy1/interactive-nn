<script lang="ts">
	import '$lib/underlying-math.css';
	import { interactiveVisualization } from '$lib/course-navigation';
</script>

<svelte:head>
	<title>Interactive NN</title>
</svelte:head>

<article class="math-lesson welcome">
	<h1>Welcome to Interactive NN!</h1>
	<p class="lesson-lead">
		<strong>Interactive NN</strong> is an open-source learning tool that helps students understand
		the fundamental concepts, mathematics, and intuition behind artificial neural networks (NN)
		through hands-on exploration and visualization.
	</p>
	<p>
		We recommend starting with the fundamentals in <a href="/getting-started">Getting Started</a>.
	</p>
	<p>
		In <strong>{interactiveVisualization.title}</strong>, explore how neurons connect and
		communicate in <a href={interactiveVisualization.network.url}>{interactiveVisualization.network.title}</a>.
		Then adjust the network’s weights and watch it learn in
		<a href={interactiveVisualization.training.url}>{interactiveVisualization.training.title}</a>.
	</p>
	<footer>
		The development of this tool was supported by <strong>NSF Award #2314156</strong>.
	</footer>
</article>

<style>
	.welcome { max-width: 50rem; }
	.welcome p { max-width: 70ch; }
	.welcome .lesson-lead { max-width: 63ch; }
	.welcome p + p { margin-top: 1.25em; }
	footer {
		margin-top: 2rem;
		padding-top: 1rem;
		border-top: 1px solid #d7e2e6;
		font-size: .95rem;
		color: #425c69;
	}
</style>
