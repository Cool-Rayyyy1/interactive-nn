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
			A neural network learns from training data to map inputs to predictions, even when the relationship is complex.
		</p>
		<p>
			For example, a weather model might use readings from the past few weeks to predict
			tomorrow’s temperature. Each reading enters the model as a number. As the numbers pass
			through successive layers of connected neurons, each layer transforms them until the
			network produces a prediction.
		</p>
		<p>
			A neural network consists of interconnected neurons.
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
			for the bias. The weight on x₀ is <strong>w₀ = b</strong>, so the product w₀x₀ adds exactly
			<i>b</i> to the sum. The neuron outputs 1 when <strong>z &gt; 0</strong> and 0 otherwise.
		</p>

		<Perceptron />

		<details id="perceptron-example">
			<summary>Work through the three-input example</summary>
			<p>
				Click <strong>Reset</strong> in the <a href="#perceptron-diagram">three-input perceptron above</a>.
				This sets the inputs to (x₁, x₂, x₃) = (0, 1, 1) and the bias to b = 0.
				Each input is either 0 or 1. Weights can be any real numbers, but in this example
				they stay fixed at (w₁, w₂, w₃) = (1.5, 0, 3).
			</p>
			<p>
				Follow the three rows under <strong>Inputs × weights</strong>.
				The first row contributes 0 because x₁ is off. The second also contributes 0
				because w₂ = 0, even though x₂ is on. Only x₃ contributes to the weighted sum,
				adding 1 × 3 = 3. Add the bias to get z.
			</p>
			<div class="equation calculation"><Equation latex={weighted_sum_example} displayMode /></div>
			<p>The <strong>Step</strong> function uses z to determine the output.</p>
			<div class="equation"><Equation latex={binary_step} displayMode /></div>
			<p>
				Since z = 3 is positive, the output is 1. Click <strong>x₃</strong> to turn it off.
				The weighted sum drops to 0, so the output becomes 0.
				Click <strong>x₃</strong> again to turn it back on and restore the output to 1.
			</p>
			<p>
				Now leave the inputs unchanged and drag the <strong>Bias b</strong> slider from 0 to −3.
				The weighted sum stays at 3, but z = 3 − 3 = 0, so the output switches from 1 to 0.
			</p>
		</details>

		<details>
			<summary>A simple model for rain forecast</summary>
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
				In the rain model above, click <strong>Thu</strong> to mark Thursday as rainy.
				Thursday’s weight of 0.4 brings the weighted sum to exactly 1, so z = 0.
				Now click <strong>Fri</strong>. Why does the forecast change only when you add Friday?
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
		<h2 id="loss-function">How Does a Neural Network Learn?</h2>
		<p>
			A neural network learns from training data by adjusting its <strong>weights</strong>,
			the numerical values that determine how it processes information and makes predictions.
			A training algorithm guides these adjustments. But how does the network know whether
			its predictions are good or how its weights should change?
		</p>
		<p>
			First, we need a way to measure the network’s performance. A <strong>loss function</strong>
			measures the difference between the network’s predictions and the correct answers,
			called <em>target values</em>, in the training data. A larger loss generally means
			less accurate predictions. The goal of training is to find weights that minimize this loss.
		</p>
		<p>
			Training is an iterative process. In each iteration, the network makes predictions
			on training examples, measures the errors using the loss function, and adjusts its
			weights to reduce the average loss. Repeating these three steps helps the network
			learn patterns and relationships in the data.
		</p>
		<p>How does the network determine which weights to change and by how much? Two techniques work together.</p>
		<ul class="lesson-points">
			<li>
				<a href="/calculus/backpropagation">Backpropagation</a> calculates how sensitive
				the loss is to each weight. This tells us whether increasing or decreasing
				that weight a little would reduce the error.
			</li>
			<li>
				<a href="/calculus/gradient-descent">Gradient descent</a> uses this information
				to update each weight in the direction expected to reduce the loss. The
				<strong>learning rate</strong> controls the size of each adjustment.
				For the same gradient, a larger learning rate gives a bigger step and a smaller
				one gives a more gradual change.
			</li>
		</ul>
		<p>
			After each update, the network makes new predictions and calculates the loss again.
			Over many iterations, it can find weights that produce more accurate predictions.
		</p>
		<p class="takeaway">
			<strong>The key idea</strong>
			Memorizing the training answers alone won’t tell the network what to predict for a new input.
			By repeatedly measuring its errors and adjusting its weights, the network can learn
			patterns that help it make accurate predictions on new examples.
		</p>

		<h3>Try measuring a prediction error</h3>
		<p>
			Suppose the network predicts 23 °C and the actual temperature is 20 °C.
			The forecast is 3 °C too high, so the <strong>squared error</strong> is 3 × 3 = 9 °C².
			Drag the orange point or move the slider. Which prediction brings the loss to zero?
		</p>
		<LossExplorer />
		<p>
			Here you changed one prediction by hand. During training, the network adjusts its
			weights to reduce the average squared error across many forecasts. This average is
			the <strong>mean squared error (MSE)</strong>. Watch the loss change as you adjust
			weights in <a href={interactiveVisualization.training.url}>{interactiveVisualization.training.title}</a>.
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
