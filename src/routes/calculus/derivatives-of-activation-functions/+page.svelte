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
	import { activate, derive } from '$lib/utils';
	import Equation from '$lib/components/Equation.svelte';
	import * as Card from '$lib/components/ui/card/index.js';

	const keys = ['activation', 'derivative'];

	// Include both endpoints and sample the 0.01 change used in the sigmoid example.
	const inputRange = Array.from({ length: 601 }, (_, i) => (i - 300) / 100);

	function series(fn: ActivationFunction): SeriesData[] {
		return inputRange.map(input => ({
			input,
			activation: +activate(fn, input).toFixed(4),
			derivative: +derive(fn, input).toFixed(4)
		}));
	}

	const sigmoidData = series(ActivationFunction.Sigmoid);
	const tanhData = series(ActivationFunction.Tanh);
	const reluData = series(ActivationFunction.ReLU);
</script>

<svelte:head>
	<title>Derivatives of Activation Functions | Interactive NN</title>
</svelte:head>

<article class="math-lesson">
	<header id="derivative-of-activation-functions">
		<h1>Derivatives of Activation Functions</h1>
		<p class="lesson-lead">
			A neuron multiplies its inputs by their weights, adds the results and a bias,
			then applies an <strong>activation function</strong> to decide what signal to pass
			to the next layer. Nonlinear activation functions let a network learn complex patterns.
		</p>
		<p>
			How does a network know how to adjust its weights when an activation function is involved?
			The derivative of the activation function tells us how quickly the neuron’s output
			changes as its input changes. During training, the network uses these derivatives to
			work out how each weight affects the prediction error and how to reduce it.
			Let’s compare how sigmoid, tanh, and ReLU respond to the same small change in input.
		</p>

		<h2>How to read the graphs</h2>
		<p>
			At any point where an activation function is differentiable, its <strong>derivative</strong>
			is the <strong>slope of the tangent line</strong> to its graph at that point.
		</p>
		<p>
			In the graphs below, <var>x</var> is the weighted sum of the inputs plus the bias.
			Move your pointer over a graph to choose a value of <var>x</var>, or use the buttons
			below it to compare values near zero.
			The green curve shows the output <strong>f(x)</strong>. Imagine a straight line
			through that point that follows the curve’s direction. This is the <strong>tangent line</strong>.
			Its slope tells us how quickly the output changes as the input changes.
		</p>
		<p>
			The blue curve, <strong>f′(x)</strong>, shows the value of that slope at the same
			<var>x</var>. Where the green curve rises steeply, the derivative is large and positive.
			Where the green curve is nearly flat, the derivative is close to zero.
		</p>
		<p>
			<strong>Why does this matter for neural networks?</strong>
			During <a href="/calculus/backpropagation">backpropagation</a>, the network multiplies
			the gradient arriving from the next layer by the activation derivative. The result tells
			us how sensitive the loss is to the neuron’s weighted input and helps us adjust its weights.
		</p>
	</header>

	<div class="prose max-w-none lg:prose-xl">
		<div id="sigmoid">
			<h3>Sigmoid</h3>
			<p>
				At <strong>x = 0</strong>, the green curve has an output of 0.5 and the blue curve
				shows a derivative of 0.25. Increasing the input by 0.01 raises the output by
				approximately <strong>0.25 × 0.01 = 0.0025</strong>. Compare the output at
				<var>x</var> = 0 with the output at <var>x</var> = 0.01.
			</p>
			<div class="grid grid-cols-1 gap-y-2">
				<div class="grid grid-cols-1 gap-2 @min-[42rem]/lesson:grid-cols-2">
					<Card.Root class="formula min-w-0 items-center-safe overflow-x-auto">
						<Equation latex={'\\displaystyle ' + sigmoid} />
					</Card.Root>
					<Card.Root class="formula min-w-0 items-center-safe overflow-x-auto">
						<Equation latex={'\\displaystyle ' + dx_sigmoid} />
					</Card.Root>
				</div>

				<ActivationChart data={sigmoidData} showDx={true} {keys} />
			</div>
		</div>

		<div id="tanh">
			<h3>Tanh</h3>
			<p>
				At <strong>x = 0</strong>, tanh has a slope of 1. Compare it with the sigmoid slope
				of 0.25. Which function’s output changes more when you increase the input by 0.01?
			</p>
			<div class="grid grid-cols-1 gap-y-2">
				<div class="grid grid-cols-1 gap-2 @min-[42rem]/lesson:grid-cols-2">
					<Card.Root class="formula min-w-0 items-center-safe overflow-x-auto">
						<Equation latex={'\\displaystyle ' + tanh} />
					</Card.Root>
					<Card.Root class="formula min-w-0 items-center-safe overflow-x-auto">
						<Equation latex={'\\displaystyle ' + dx_tanh} />
					</Card.Root>
				</div>

				<ActivationChart data={tanhData} showDx={true} {keys} />
			</div>
		</div>

		<div id="relu">
			<h3>ReLU</h3>
			<p>
				ReLU has a sharp corner at <strong>x = 0</strong>. The slope is 0 on the left
				and 1 on the right, so the derivative is <strong>undefined at zero</strong>.
				In practice, many neural network implementations use <strong>0</strong> at this
				point during backpropagation. This demo uses the same convention for training.
			</p>
			<div class="grid grid-cols-1 gap-y-2">
				<div class="grid grid-cols-1 gap-2 @min-[42rem]/lesson:grid-cols-2">
					<Card.Root class="formula min-w-0 items-center-safe overflow-x-auto">
						<Equation latex={'\\displaystyle ' + relu} />
					</Card.Root>
					<Card.Root class="formula min-w-0 items-center-safe overflow-x-auto">
						<Equation latex={'\\displaystyle ' + dx_relu} />
					</Card.Root>
				</div>

				<ActivationChart data={reluData} slopeUndefinedAtZero showDx={true} {keys} />
			</div>
		</div>
	</div>
</article>

<style>
	.math-lesson .prose { font-size: inherit; line-height: inherit; }
	.math-lesson :global(.formula) {
		font-size: clamp(.82rem, 4.5cqi, 1.02rem);
		justify-content: center;
		border-color: #cbdade;
	}
</style>
