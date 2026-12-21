<script lang="ts">
	import '$lib/underlying-math.css';
	import ActivationChart from '$lib/components/charts/activation-chart.svelte';
	import {
		dx_relu,
		dx_sigmoid,
		dx_tanh,
		relu,
		sigmoid,
		tanh
	} from '$lib/math/latex';
	import { ActivationFunction, type SeriesData } from '$lib/types';
	import { activate, derive, range } from '$lib/utils';
	import { Math } from 'svelte-math';
	import * as Card from '$lib/components/ui/card/index.js';

	const keys = ['activation', 'derivative'];

	const inputRange = range(-3, 3, 0.01);

	const smallInputRange = range(-3, 3, 0.1);

	let sigmoidData: SeriesData[] = smallInputRange.map(
		(val): SeriesData =>
			<SeriesData>{
				input: val,
				activation: +activate(ActivationFunction.Sigmoid, val).toFixed(4),
				derivative: +derive(ActivationFunction.Sigmoid, val).toFixed(4)
			}
	);

	let tanhData: SeriesData[] = smallInputRange.map(
		(val): SeriesData =>
			<SeriesData>{
				input: val,
				activation: +activate(ActivationFunction.Tanh, val).toFixed(4),
				derivative: +derive(ActivationFunction.Tanh, val).toFixed(4)
			}
	);

	let reluData: SeriesData[] = inputRange.map(
		(val): SeriesData =>
			<SeriesData>{
				input: val,
				activation: +activate(ActivationFunction.ReLU, val).toFixed(4),
				derivative: +derive(ActivationFunction.ReLU, val).toFixed(4)
			}
	);
</script>

<svelte:head>
	<title>Derivatives of Activation Functions | Interactive NN</title>
</svelte:head>

<article class="math-lesson">
	<header id="derivative-of-activation-functions">
		<h1>Derivatives of Activation Functions</h1>
		<p class="lesson-lead">
			At any point where an activation function is differentiable, its
			<strong>derivative</strong> is the <strong>slope of the tangent line</strong>
			to its graph at that point.
		</p>
		<p>
			In the graphs below, <strong>x</strong> is the weighted sum plus the bias.
			Choose a value of x and look at the green curve, <strong>f(x)</strong>.
			Imagine drawing a straight line through that point that follows the curve’s direction.
			This is the tangent line. Its slope is the change in height divided by the change in x
			along the line.
		</p>
		<p>
			The height of the blue curve, <strong>f′(x)</strong>, gives that slope at the same x.
			Where the green curve rises steeply, the blue curve has a large positive value.
			Where the green curve flattens out, the blue curve approaches zero.
			At a sharp corner, such as ReLU at x = 0, the two sides have different slopes,
			so there is no single derivative.
		</p>
		<p>
			For the sigmoid function at x = 0, the green curve has height 0.5 and the blue curve
			has height 0.25. The tangent slope of 0.25 means that increasing x by 0.01 raises
			the output by approximately <strong>0.25 × 0.01 = 0.0025</strong>.
			During backpropagation, this same slope multiplies the gradient arriving from the next layer.
		</p>
	</header>

	<div class="prose max-w-none lg:prose-xl">
		<div id="sigmoid">
			<h3>Sigmoid</h3>
			<div class="grid grid-cols-1 gap-y-2">
				<div class="grid grid-cols-1 gap-2 @min-[42rem]/lesson:grid-cols-2">
					<Card.Root class="min-w-0 items-center-safe overflow-x-auto">
						<Math latex={sigmoid} displayMode />
					</Card.Root>
					<Card.Root class="min-w-0 items-center-safe overflow-x-auto">
						<Math latex={dx_sigmoid} displayMode />
					</Card.Root>
				</div>

				<ActivationChart data={sigmoidData} showDx={true} {keys} />
			</div>
		</div>

		<div id="tanh">
			<h3>Tanh</h3>
			<div class="grid grid-cols-1 gap-y-2">
				<div class="grid grid-cols-1 gap-2 @min-[42rem]/lesson:grid-cols-2">
					<Card.Root class="min-w-0 items-center-safe overflow-x-auto">
						<Math latex={tanh} displayMode />
					</Card.Root>
					<Card.Root class="min-w-0 items-center-safe overflow-x-auto">
						<Math latex={dx_tanh} displayMode />
					</Card.Root>
				</div>

				<ActivationChart data={tanhData} showDx={true} {keys} />
			</div>
		</div>

		<div id="relu">
			<h3>ReLU</h3>
			<div class="grid grid-cols-1 gap-y-2">
				<div class="grid grid-cols-1 gap-2 @min-[42rem]/lesson:grid-cols-2">
					<Card.Root class="min-w-0 items-center-safe overflow-x-auto">
						<Math latex={relu} displayMode />
					</Card.Root>
					<Card.Root class="min-w-0 items-center-safe overflow-x-auto">
						<Math latex={dx_relu} displayMode />
					</Card.Root>
				</div>

				<ActivationChart data={reluData} slopeUndefinedAtZero showDx={true} {keys} />
			</div>
		</div>
	</div>
</article>
