<script lang="ts">
	import SimpleMinimum from '$lib/components/charts/simple-minimum.svelte';
</script>

<div class="mt-4 flex justify-center">
	<article class="prose lg:prose-xl">
		<h2>Underlying Math</h2>
		<p>
			How does a neural network know which way to adjust its weights? During training, a
			<strong>loss function</strong> measures how far the network's predictions are from the
			target values. The goal is to adjust the weights to lower that loss.
		</p>
		<p>
			<strong>Calculus</strong> helps us choose those adjustments. A derivative tells us how
			quickly the loss changes as we adjust one weight. Backpropagation computes these
			derivatives across the network's layers, and gradient descent uses them to update the weights.
		</p>
		<p>
			Imagine the curve below shows the loss at different values of one weight. The slope
			at your current position tells you which way to move toward a lower loss.
		</p>

		<SimpleMinimum />

		<h3>Section Content</h3>
		<ul>
			<li><a href="/calculus/motivation">Motivation</a></li>
			<li><a href="/calculus/derivatives">Derivatives</a></li>
			<li>
				<a href="/calculus/derivatives-of-activation-functions"
					>Derivatives of Activation Functions</a
				>
			</li>
			<li><a href="/calculus/gradient-descent">Gradient Descent</a></li>
			<li><a href="/calculus/backpropagation">Backpropagation</a></li>
		</ul>
	</article>
</div>
