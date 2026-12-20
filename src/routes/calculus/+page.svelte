<script lang="ts">
	import '$lib/underlying-math.css';
	import { courseSections } from '$lib/course-navigation';
	import SimpleMinimum from '$lib/components/charts/simple-minimum.svelte';

	const lessons = courseSections.find(section => section.url === '/calculus')?.items ?? [];
</script>

<svelte:head>
	<title>Underlying Math | Interactive NN</title>
</svelte:head>

<article class="math-lesson">
	<header>
		<h1>Underlying Math</h1>
		<p class="lesson-lead">
			During training, a <strong>loss function</strong> measures how far a neural network’s
			predictions are from the target values. How should we adjust the network’s weights
			to minimize this loss?
		</p>
		<p>
			Calculus helps us answer that question. Imagine changing just one weight while holding
			the others fixed. The <strong>partial derivative</strong> tells us how quickly the loss
			changes as we increase that weight. The partial derivatives for all the weights together
			form the <strong>gradient</strong> of the loss with respect to the weights.
		</p>
		<p>
			<strong>Gradient descent</strong> takes a step in the direction opposite to the gradient.
			The learning rate controls the size of that step.
		</p>
	</header>

	<section>
		<h2>Four steps in a training iteration</h2>
		<ol>
			<li>
				<strong>Make a prediction.</strong> The input passes through the network, layer by layer,
				to produce an output. This is the <strong>forward pass</strong>.
			</li>
			<li>
				<strong>Measure the error.</strong> The loss function compares the prediction with the
				target and calculates the loss.
			</li>
			<li>
				<strong>Determine how each weight affects the loss.</strong> For each weight, calculate
				the partial derivative of the loss with respect to that weight.
			</li>
			<li>
				<strong>Update the weights.</strong> Gradient descent subtracts the learning rate times
				each weight’s partial derivative from that weight. The next forward pass uses the updated weights.
			</li>
		</ol>
	</section>

	<section>
		<h2>Why is step 3 challenging?</h2>
		<p>
			A neural network may contain thousands, millions, or even billions of weights. Changing
			a weight in an early layer can affect many neurons in later layers and ultimately change
			the prediction. Calculating each derivative independently would repeat much of the same work.
		</p>
		<p>
			<strong>Backpropagation</strong> works backward from the output layer toward the input
			layer. It uses the chain rule of calculus to trace how a change in one layer affects the
			loss through the layers that follow. When several weights feed into the same neuron,
			backpropagation calculates how that neuron’s output affects the loss once and reuses
			the result for each incoming weight.
		</p>
		<p class="takeaway">
			<strong>Backpropagation calculates the gradient.</strong>
			<strong>Gradient descent uses it to update the weights.</strong>
		</p>
	</section>

	<section>
		<h2>Which way should a weight move?</h2>
		<p>
			In this example, the horizontal axis shows one weight and the vertical axis shows the loss.
			Move along the curve and compare the weights <strong>3</strong> and <strong>7</strong>.
			Both give a loss of 5. Should we increase the weight in both cases?
		</p>
		<SimpleMinimum />
		<p>
			At 3, the slope is negative, so increasing the weight a little lowers the loss.
			At 7, the slope is positive, so decreasing the weight a little lowers the loss.
			Both updates move toward <strong>5</strong>, where this curve reaches its minimum loss of 1.
		</p>
	</section>

	<nav aria-labelledby="section-content">
		<h2 id="section-content">Section Content</h2>
		<ul>
			{#each lessons as lesson (lesson.url)}
				<li><a href={lesson.url}>{lesson.title}</a></li>
			{/each}
		</ul>
	</nav>
</article>

<style>
	ol, ul {
		max-width: 70ch;
		padding-inline-start: 1.6em;
		color: #374d5b;
	}
	ol { list-style: decimal; }
	ul { list-style: disc; }
	li { margin-block: .55em; padding-inline-start: .25em; }
	li::marker { color: #0b655e; font-weight: 700; }
	.takeaway {
		margin-block: 1.25em;
		padding-inline-start: 1em;
		border-inline-start: .2em solid #0b655e;
		color: #172e3d;
	}
	.takeaway strong { display: block; }
</style>
