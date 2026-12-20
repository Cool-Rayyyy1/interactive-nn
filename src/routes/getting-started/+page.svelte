<script lang="ts">
	import '$lib/underlying-math.css';
	import { Math as Equation } from 'svelte-math';
	import { interactiveVisualization } from '$lib/course-navigation';
	import { binary_step, weighted_sum, weighted_sum_example } from '$lib/math/latex';
	import Perceptron from '$lib/flows/perceptron.svelte';
	import WeatherPerceptron from '$lib/flows/weather-perceptron.svelte';
	import ActivationComparison from '$lib/components/charts/activation-comparison.svelte';
	import Mlp from '$lib/flows/mlp.svelte';
	import LossExplorer from '$lib/components/charts/loss-explorer.svelte';
</script>

<svelte:head>
	<title>Getting Started | Interactive NN</title>
</svelte:head>

<article class="math-lesson">
	<h1>Getting Started</h1>

	<section>
		<h2 id="what-is-a-neural-network">What is a Neural Network?</h2>
		<p class="lesson-lead">
			A neural network learns a mapping from inputs to predictions using training data.
			This mapping can approximate a complex function.
		</p>
		<p>
			For example, a weather model might use readings from the past few weeks to predict
			tomorrow’s temperature. Each reading enters the model as a number. As the numbers pass
			through successive layers of connected neurons, each layer transforms them until the
			network produces a prediction.
		</p>
		<p>
			Each connection has an adjustable <strong>weight</strong>. To see what a weight does,
			start with a single neuron you can follow by hand. You can also build a larger
			<a href={interactiveVisualization.network.url}>neural network</a> in Interactive Visualization.
		</p>
	</section>

	<section>
		<h2 id="perceptrons">Perceptrons</h2>
		<p>
			A <strong>perceptron</strong> is a simple neuron that makes a yes-or-no decision.
			It multiplies each input by its weight and adds the products to get a
			<strong>weighted sum</strong>. Adding a <strong>bias</strong> <i>b</i> shifts the
			point at which the decision changes.
		</p>
		<div class="equation"><Equation latex={weighted_sum} displayMode /></div>
		<p>
			The ordinary inputs start at <strong>x₁</strong>. We reserve <strong>x₀ = 1</strong>
			for the bias. Its weight is <strong>w₀ = b</strong>, so the product w₀x₀ adds exactly
			<i>b</i> to the sum. The neuron outputs 1 when <strong>z &gt; 0</strong> and 0 otherwise.
		</p>

		<Perceptron />

		<details id="perceptron-example">
			<summary>Work through the three-input example</summary>
			<p>
				Reset the diagram to start with (x₁, x₂, x₃) = (0, 1, 1), weights
				(w₁, w₂, w₃) = (1.5, 0, 3), and bias b = 0. Each input is either 0 or 1,
				but a weight can be any real number.
			</p>
			<p>
				Multiply each input by its weight, then add the bias. The first input is off.
				The second is on, but its weight is zero. Only the third contributes to the sum.
			</p>
			<div class="equation calculation"><Equation latex={weighted_sum_example} displayMode /></div>
			<div class="equation"><Equation latex={binary_step} displayMode /></div>
			<p>
				Since 3 is positive, the output is 1. Turn x₃ off and the sum drops to zero,
				so the output becomes 0. Turn x₃ back on and move the bias to −3.
				Now z = 3 − 3 = 0. Changing only the bias has flipped the output from 1 to 0.
			</p>
		</details>

		<details>
			<summary>Apply a threshold to a rain forecast</summary>
			<p>
				Each input records whether it rained on one of the past seven days, from Monday (x₁)
				to Sunday (x₇). More recent days carry larger weights. This example predicts rain if
				the weighted sum <strong>exceeds 1</strong>.
			</p>
			<p>
				We can keep the same decision rule, z &gt; 0, by setting the bias to <strong>−1</strong>.
				At first, only Monday through Wednesday are rainy. Their weights add up to
				0.1 + 0.2 + 0.3 = 0.6, so z = 0.6 − 1 = −0.4 and the forecast is no rain.
			</p>
			<WeatherPerceptron />
			<p>
				Turn on Thursday. Its weight of 0.4 brings the sum to exactly 1, so z = 0.
				Now turn on Friday as well. Can you explain why the forecast changes only on the second click?
			</p>
		</details>
	</section>

	<section>
		<h2 id="activation-function">Activation Functions</h2>
		<p>
			An <strong>activation function</strong> converts the weighted sum plus the bias, z,
			into a neuron’s output. The perceptron uses a binary step to make a decision.
			Other functions let a neuron pass along the strength of a signal.
			Set z to zero and compare the step function with the sigmoid.
		</p>

		<ActivationComparison />

		<h3>Why is nonlinearity in activation functions important?</h3>
		<p>
			A weighted sum is a linear operation. Adding a bias shifts the result.
			Without nonlinear activation functions, stacking layers of weighted sums and biases
			still gives a single weighted sum plus a bias. No matter how many layers we add,
			the network can only fit a straight line to a single input.
		</p>
		<p>
			Nonlinear activations between layers let the network learn more complex relationships.
			For example, the temperature might rise slowly just after sunrise, climb quickly
			by midmorning, and level off in the afternoon. One straight line cannot follow all three changes.
		</p>
	</section>

	<section>
		<h2 id="building-on-perceptrons">Neural Networks</h2>
		<p>
			A neural network connects neurons in layers. Select an input below, then follow its
			connections through the hidden layers to the output.
		</p>
		<p>
			Each neuron in the first hidden layer combines the inputs using its own weights and bias,
			then applies an activation function. Its output becomes an input to neurons in the next
			layer. Later layers can combine patterns that earlier layers learned. The final layer
			turns these signals into a prediction, such as tomorrow’s temperature.
		</p>
		<Mlp />
	</section>

	<section>
		<h2 id="loss-function">Loss Function</h2>
		<p>
			A <strong>loss function</strong> measures how well a neural network performs and guides
			the adjustment of its weights. In supervised learning, it compares a prediction with
			the target value for each training example and assigns a number to the error.
		</p>
		<p>
			Training is an iterative process. The network makes predictions on training examples,
			calculates the loss, and adjusts its weights to reduce the average loss. Repeating these
			steps helps the network learn patterns in the data and improve its predictions.
		</p>
		<p>
			Suppose the network predicts 23 °C and the actual temperature is 20 °C.
			The forecast is 3 °C too high, so the <strong>squared error</strong> is 3 × 3 = 9 °C².
			Drag the orange point or move the slider. Which prediction brings the loss to zero?
		</p>

		<LossExplorer />

		<h3>Does it matter which way the prediction is off?</h3>
		<p>
			Set the forecast to 22 °C and turn on the comparison. A forecast of 18 °C is just as
			far from 20 °C, so both have a squared error of 4 °C². Now move from 22 °C to 24 °C.
			What happens to the loss when the error doubles?
		</p>
		<p>
			Each point on the curve scores one forecast. Averaging the squared errors across many
			training examples gives the <strong>mean squared error (MSE)</strong>. This tells us how
			closely the network’s predictions match the observed temperatures overall.
		</p>
		<p>
			Watch the loss change as you adjust weights in
			<a href={interactiveVisualization.training.url}>{interactiveVisualization.training.title}</a>,
			or explore how the network chooses its updates in <a href="/calculus">Underlying Math</a>.
		</p>
	</section>
</article>

<style>
	h2, details { scroll-margin-top: 1rem; }
	#what-is-a-neural-network { margin-top: 1em; }
	h3 {
		margin: 1.25em 0 .4em;
		font-size: 1.18em;
		font-weight: 650;
		line-height: 1.4;
		text-wrap: balance;
	}
	.equation {
		margin: 1rem 0;
		overflow-x: auto;
		padding: .25rem 0;
		font-size: 1.16em;
	}
	.calculation { font-size: clamp(.85rem, 3.5vw, 1.12rem); }
	details {
		margin-block: .75rem;
		border: 1px solid #ccdcd9;
		border-radius: .7rem;
		background: #f7fbfa;
		padding-inline: clamp(.75rem, 2vw, 1.2rem);
	}
	summary {
		padding-block: .85rem;
		color: #145e58;
		cursor: pointer;
		font-weight: 650;
	}
	details[open] { padding-bottom: .5rem; }
	details[open] summary { border-bottom: 1px solid #d3e4df; }
</style>
