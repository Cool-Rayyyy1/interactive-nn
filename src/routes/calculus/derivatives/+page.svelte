<script lang="ts">
	import '$lib/underlying-math.css';
	import Equation from '$lib/components/Equation.svelte';

	let variable = $state<'x' | 'w'>('x');

	const weight = 2.5;
	const input = 2;
	const step = 0.1;
	const prediction = weight * input;
	const nextPrediction = $derived(variable === 'x' ? weight * (input + step) : (weight + step) * input);
	const slope = $derived(variable === 'x' ? weight : input);
	const fixed = $derived(variable === 'x' ? 'weight w = 2.5' : 'input x = 2');
	const change = $derived(variable === 'x' ? 'x goes from 2 to 2.1' : 'w goes from 2.5 to 2.6');
	const format = (value: number) => Number(value.toFixed(2)).toString();
</script>

<svelte:head>
	<title>Derivatives | Interactive NN</title>
</svelte:head>

<article class="math-lesson">
	<h1>Derivatives</h1>
	<p class="lesson-lead">
		A <strong>derivative</strong> measures how quickly one quantity changes when another
		quantity changes. In a neural network, it tells us how sensitive the prediction or loss
		is to a small change in an input or a weight. In other words, it helps us understand
		how changing one number inside the network affects its output.
	</p>

	<section>
		<h2>Changing the input or the weight</h2>
		<p>
			Consider a neuron that multiplies its input <var>x</var> by a weight <var>w</var>
			to make a prediction, <strong>ŷ = wx</strong>. With <var>x</var> = 2 and
			<var>w</var> = 2.5, the prediction is 5. In the example below, increase one quantity
			by 0.1 while keeping the other fixed.
		</p>

		<figure class="lesson-figure" id="derivative-example">
			<figcaption>
				<strong>Change one quantity by 0.1</strong>
				<span>Both experiments start at x = 2 and w = 2.5. Choose which one to change.</span>
			</figcaption>
			<div class="figure-paper experiment">
				<div class="choices" role="group" aria-label="Quantity to change">
					<button type="button" aria-pressed={variable === 'x'} onclick={() => (variable = 'x')}>Change input x</button>
					<button type="button" aria-pressed={variable === 'w'} onclick={() => (variable = 'w')}>Change weight w</button>
				</div>
				<div class="result" aria-live="polite" aria-atomic="true">
					<p class="setup">Keep the <strong>{fixed}</strong> fixed while {change}.</p>
					<dl>
						<div>
							<dt>Prediction before and after</dt>
							<dd>{prediction} <span aria-label="becomes">→</span> {format(nextPrediction)}</dd>
						</div>
						<div>
							<dt>Change in prediction per unit of {variable}</dt>
							<dd>{format(nextPrediction - prediction)} / {step} = {slope}</dd>
						</div>
					</dl>
					<p class="reading">
						{#if variable === 'x'}
							<Equation latex={'\\frac{\\partial \\hat y}{\\partial x} = w = 2.5'} />. Each extra unit of input adds 2.5 to the prediction when the weight stays fixed.
						{:else}
							<Equation latex={'\\frac{\\partial \\hat y}{\\partial w} = x = 2'} />. Each extra unit of weight adds 2 to the prediction when the input stays fixed.
						{/if}
					</p>
				</div>
			</div>
		</figure>

		<p>
			Read <Equation latex={'\\frac{\\partial \\hat y}{\\partial x}'} /> as “the partial derivative
			of the prediction with respect to the input.” The symbol <Equation latex={'\\partial'} />
			tells us to vary one quantity while holding the others fixed. This example has two
			variables, <var>x</var> and <var>w</var>, so we use partial derivatives throughout.
		</p>
		<p>
			In general, dividing two changes gives the average rate over that step. As the step shrinks
			toward zero, that rate approaches the derivative at the starting point when the derivative
			exists. In the two experiments above, the prediction is linear in the quantity we change,
			so every step already gives the exact derivative.
		</p>
	</section>

	<section>
		<h2>Which derivative helps us train?</h2>
		<p>
			Suppose the target for the input <strong>x = 2</strong> is <strong>y = 6</strong>.
			Now the quantity we vary is the <strong>weight</strong>, and the quantity we want to reduce
			is the <strong>loss</strong>. For this example the loss is <strong>L = ½(ŷ − 6)²</strong>.
		</p>
		<div class="calculation">
			<p>At <var>w</var> = 2.5, the prediction is ŷ = 2.5 × 2 = 5 and the loss is ½(5 − 6)² = 0.5.</p>
			<p>
				Keep the input <var>x</var> and target <var>y</var> fixed. Changing the weight
				<var>w</var> changes the prediction <Equation latex={'\\hat y'} />, which in turn changes
				the loss <var>L</var>. The <strong>chain rule</strong> combines these two rates of change.
			</p>
			<div class="lesson-equation">
				<Equation latex={'\\dfrac{\\partial L}{\\partial w} = \\dfrac{\\partial L}{\\partial \\hat y} \\times \\dfrac{\\partial \\hat y}{\\partial w}'} />
			</div>
			<p>
				<strong>How does the loss depend on the prediction?</strong>
				Differentiating the square in ½(ŷ − 6)² brings down a factor of 2, which cancels
				the ½. The derivative of ŷ − 6 with respect to ŷ is 1.
			</p>
			<div class="lesson-equation">
				<Equation latex={'\\dfrac{\\partial L}{\\partial \\hat y} = \\tfrac12 \\times 2(\\hat y - 6) \\times 1 = \\hat y - 6 = -1'} />
			</div>
			<p>
				<strong>How does the prediction depend on the weight?</strong>
				In ŷ = wx, the input x stays fixed. The partial derivative of wx with respect to w is therefore x.
			</p>
			<div class="lesson-equation">
				<Equation latex={'\\dfrac{\\partial \\hat y}{\\partial w} = x = 2'} />
			</div>
			<p>Multiplying the two partial derivatives gives the slope of the loss curve at w = 2.5.</p>
			<div class="lesson-equation">
				<Equation latex={'\\dfrac{\\partial L}{\\partial w} = (\\hat y - 6) \\times x = (5 - 6) \\times 2 = -2'} />
			</div>
		</div>
		<p>
			The negative sign tells us that a small <strong>increase</strong> in the weight lowers the loss.
			For a step of +0.1, the derivative predicts a loss change of about −2 × 0.1 = <strong>−0.20</strong>.
			At the new weight of 2.6 the prediction is 5.2 and the loss is 0.32, an actual change of
			<strong>−0.18</strong>. The estimate uses the starting rate. Over the step, the squared loss
			curves and its rate changes.
		</p>
	</section>
</article>

<style>
	.experiment { padding: clamp(1rem, 3.5vw, 1.5rem); border-radius: 0 0 1rem 1rem; }
	.choices { display: flex; flex-wrap: wrap; gap: .45rem; }
	.choices button {
		min-height: 2.55rem; padding: .45rem .9rem; border: 1px solid #adbfca;
		border-radius: .55rem; background: white; color: #294853; cursor: pointer;
		font: 650 .91rem/1.3 var(--font-sans);
	}
	.choices button[aria-pressed='true'] { background: #163d4a; color: white; border-color: #163d4a; }
	.choices button:focus-visible { outline: 3px solid #167b76; outline-offset: 2px; }
	.result .setup, .result .reading { margin: 1rem 0 0; font-size: .98rem; line-height: 1.55; }
	.result dl { margin: .85rem 0 0; display: grid; grid-template-columns: 1fr 1.3fr; }
	.result dl div { border-left: 2px solid #a7c9c2; padding: .1rem .8rem; }
	.result dt { color: #395360; font-size: .83rem; font-weight: 600; }
	.result dd { margin: .25rem 0 0; color: #123e4b; font: 650 1.15rem/1.45 var(--font-sans); }
	.result dd span { color: #527675; }
	.calculation { margin: 1.25rem 0; border-left: 3px solid #6fac9e; padding: .25rem 1rem; background: #f3f8f6; }
	.calculation p { margin: .65rem 0; }
	.calculation .lesson-equation {
		justify-content: flex-start;
		font-size: clamp(.88rem, 4cqi, 1.04rem);
	}
	.calculation :global(.katex) { white-space: normal; }
	@container lesson (max-width: 20rem) {
		.calculation { padding-inline: .5rem; }
		.calculation .lesson-equation { font-size: .82rem; }
	}
	@media (max-width: 540px) {
		.result dl { grid-template-columns: 1fr; gap: .85rem; }
	}
</style>
