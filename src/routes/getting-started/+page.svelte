<script>
	import Perceptron from '$lib/flows/perceptron.svelte';
	import { Math } from 'svelte-math';
	import ActivationComparison from '$lib/components/charts/activation-comparison.svelte';
	import { binary_step } from '$lib/math/latex';
	import WeatherPerceptron from '$lib/flows/weather-perceptron.svelte';
	import Mlp from '$lib/flows/mlp.svelte';
	import LossExplorer from '$lib/components/charts/loss-explorer.svelte';

	let showWeather = $state(false);
</script>

<div class="mt-4 flex justify-center">
	<article class="prose lg:prose-xl">
		<header class="lesson-intro">
			<h2>Getting Started with Neural Networks</h2>
			<p>
				Neural Networks, sometimes abbreviated "NN," are an important tool in Machine Learning that
				are used in a variety of applications. These include: automatically recognizing handwritten
				letters and digits on letters, generating recommendations on social media, playing chess, and
				even predicting the stock market!
			</p>

			<p>
				Different variations of Neural Networks exist, and they can also be used as a component in
				larger, more complex Machine Learning systems, such as in the <a
					href="https://en.wikipedia.org/wiki/Transformer_(deep_learning_architecture)"
					target="_blank">Transformer</a
				>
				architecture that is used in popular applications such as OpenAI's
				<a href="https://en.wikipedia.org/wiki/ChatGPT" target="_blank">ChatGPT</a>! In fact, GPT is
				an acronym for
				<a href="https://en.wikipedia.org/wiki/Generative_pre-trained_transformer" target="_blank"
					>generative pre-trained transformer</a
				>, a specific type of
				<a href="https://en.wikipedia.org/wiki/Large_language_model" target="_blank"
					>large language model</a
				>
				that uses Neural Networks as part of the overall model architecture. Other types of Neural Networks
				include
				<a href="https://en.wikipedia.org/wiki/Convolutional_neural_network" target="_blank"
					>convolutional neural networks</a
				>
				and
				<a href="https://en.wikipedia.org/wiki/Recurrent_neural_network" target="_blank"
					>recurrent neural networks</a
				>.
			</p>

			<p>
				Start with one neuron's decision. Then explore how its activation changes that decision,
				how layers of neurons work together, and how a network measures its prediction error.
			</p>
		</header>

		<h3 id="what-is-a-neural-network">What is a Neural Network?</h3>
		<p>
			A neural network learns to turn inputs into predictions. For example, a weather model
			might take readings from the past week and predict tomorrow's temperature. Each reading
			enters as a number. As those numbers pass through layers of connected neurons, the network
			combines them into a forecast.
		</p>
		<p>
			The connections have adjustable <strong>weights</strong>. To see what a weight does,
			start with a network small enough to follow by hand.
		</p>

		<h3 id="perceptrons">Perceptrons</h3>
		<p>
			A <a href="https://en.wikipedia.org/wiki/Perceptron" target="_blank">perceptron</a>
			makes a yes-or-no decision. It multiplies each input by its weight and adds the products
			to get a <strong>weighted sum</strong>. In the diagram, the neuron outputs 1 when that
			sum is greater than zero and 0 otherwise. Try switching off the third input.
		</p>

		<Perceptron />

		<details class="worked-example" id="perceptron-example">
			<summary>Work through the three-input example</summary>
			<p>
				The diagram starts with inputs <Math latex={'(0, 1, 1)'} /> and weights
				<Math latex={'(1.5, 0, 3)'} />. Each input is either 0 or 1 in this example.
				A weight can be any <a href="https://en.wikipedia.org/wiki/Real_number" target="_blank">real number</a>.
				A weight of zero removes that input's contribution.
			</p>
			<img src="/real-number-line.png" alt="Positive and negative real numbers on a number line" />
			<p>
				Multiply each input by its weight. The three contributions are
				<Math latex={'0 \\times 1.5 = 0'} />, <Math latex={'1 \\times 0 = 0'} />, and
				<Math latex={'1 \\times 3 = 3'} />. Their sum is <Math latex={'0 + 0 + 3 = 3'} />.
			</p>
			<Math latex={binary_step} displayMode />
			<p>
				The function above takes the weighted sum as its input. Since 3 is above the threshold
				of zero, the output is 1. Switching off the third input brings the sum to zero and the output to 0.
			</p>
		</details>

		<details class="worked-example" bind:open={showWeather}>
			<summary>Apply a threshold to a rain forecast</summary>
			<p>
				Here, each input records whether it rained on one of the past seven days. Recent days
				carry larger weights. The model predicts rain if the weighted sum exceeds 1.
			</p>
			{#if showWeather}<WeatherPerceptron />{/if}
			<p>
				Only Monday, Tuesday, and Wednesday had rain. Their weights add up to 0.6,
				which falls below the threshold, so the forecast is no rain.
			</p>
		</details>

		<section aria-labelledby="activation-function">
			<h3 id="activation-function" class="scroll-mt-5">Activation Function</h3>
			<p>
				The perceptron's final decision comes from its <strong>activation function</strong>.
				In general, a neuron applies this function to its weighted sum plus a bias. The binary step
			outputs either 0 or 1. Suppose we want a neuron
				to pass along how strong a signal is. A sigmoid responds gradually, so two positive inputs
				can produce different outputs. Compare how the functions below respond to the same input.
			</p>

			<ActivationComparison />

			<p>
				Why does the shape matter? If each layer only multiplies by weights and adds a bias,
				the whole stack simplifies to a single weighted sum plus a bias. A nonlinear activation
				between layers lets the network learn relationships whose slope changes. For example,
				it can learn a curve where the first few hours of studying improve an exam score more
				than the next few hours.
			</p>
		</section>

		<h3 id="building-on-perceptrons">Neural Network</h3>
		<p>
			Now connect several neurons. Select an input in the diagram, then follow its connections through the hidden layers to the output.
			Each neuron in the first hidden layer combines the inputs using its own weights and
			applies an activation function. Its output becomes an input to the next layer.
			This lets later neurons combine patterns that earlier neurons picked up.
		</p>

		<Mlp />

		<p>
			The final layer turns those signals into a prediction. A weather network could output
			tomorrow's temperature. Once the thermometer gives us the actual reading, how do we
			judge the forecast?
		</p>

		<h3 id="loss-function" class="scroll-mt-5">Loss Function</h3>
		<p>
			A <strong>loss function</strong> compares a prediction with its target and gives the mistake
			a numerical score. During training, we adjust the network's weights to reduce the average
			loss across many examples.
		</p>
		<p>
			Your network forecasts 23 °C, but the thermometer reads 20 °C. The forecast is three
			degrees too warm. With <strong>squared error</strong>, that costs 3 × 3 = 9 °C².
			Can you bring the loss down to zero? Click or tap the graph to set a forecast, or drag
			the orange point left and right. You can also use the arrow keys.
		</p>

		<LossExplorer />

		<p>
			Try a forecast of 22 °C and turn on <strong>Compare both sides of the curve</strong>.
			Which cooler forecast gets the same score? Now move twice as far from 20 °C and watch how
			the loss changes. Each point scores one forecast. Average those scores over many forecasts
			and you get the <strong>mean squared error (MSE)</strong>.
		</p>
	</article>
</div>

<style>
	.worked-example {
		margin-block: .75rem;
		padding: .8rem 1rem;
		border: 1px solid #ccdcd9;
		border-radius: .65rem;
		background: #f7fbfa;
	}

	.worked-example summary {
		color: #195e58;
		cursor: pointer;
		font-weight: 600;
	}

	.worked-example summary:focus-visible {
		outline: 2px solid #14645f;
		outline-offset: 3px;
	}


	.lesson-intro {
		margin-block-start: clamp(.75rem, 2vw, 1.75rem);
		font-family: var(--font-sans);
	}

	.lesson-intro h2 {
		margin: 0 0 .5em;
		color: #172e3d;
		font-family: inherit;
		font-size: clamp(2rem, 1.45rem + 2vw, 2.8rem);
		font-weight: 700;
		line-height: 1.14;
		letter-spacing: -.035em;
		text-wrap: balance;
	}

	.lesson-intro p {
		max-inline-size: 68ch;
		margin: 0;
		color: #374955;
		font-size: clamp(1rem, .93rem + .3vw, 1.125rem);
		line-height: 1.7;
		text-wrap: pretty;
	}

	.lesson-intro p + p {
		margin-block-start: 1em;
	}

	.lesson-intro p:first-of-type {
		max-inline-size: 62ch;
		color: #243c4a;
		font-size: clamp(1.125rem, 1.02rem + .45vw, 1.3125rem);
		line-height: 1.55;
	}

	.lesson-intro a {
		color: #14645f;
		font-weight: 500;
		text-decoration: underline;
		text-decoration-color: #83aaa5;
		text-decoration-thickness: 1px;
		text-underline-offset: .16em;
	}

	.lesson-intro a:hover, .lesson-intro a:focus-visible {
		color: #0d514d;
		text-decoration-color: currentColor;
	}

	@media (max-width: 640px) {
		.lesson-intro { padding-inline: .75rem; }
	}
</style>
