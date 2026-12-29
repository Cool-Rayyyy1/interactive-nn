<script lang="ts">
	import '$lib/underlying-math.css';
	import Equation from '$lib/components/Equation.svelte';
	import { Axis, Chart, Spline, Svg } from 'layerchart';

	const input = 2;
	const target = 6;
	const minWeight = 1;
	const maxWeight = 5;
	let weight = $state(2);

	function lossFor(predicted: number) {
		return (predicted - target) ** 2 / 2;
	}

	const prediction = $derived(weight * input);
	const loss = $derived(lossFor(prediction));
	const curve = Array.from({ length: 81 }, (_, i) => {
		const w = minWeight + (maxWeight - minWeight) * i / 80;
		return { w, loss: lossFor(w * input) };
	});
</script>

<svelte:head>
	<title>Motivation | Interactive NN</title>
</svelte:head>

<article class="math-lesson">
	<h1>Motivation</h1>
	<section>
		<h2>Why Learn the Mathematics Behind Neural Networks?</h2>
		<p class="lesson-lead">
			A neural network may look complicated, with thousands or even billions of adjustable
			weights. Yet its basic operations rely on mathematical ideas you may already have
			encountered in school.
		</p>
		<ul class="lesson-points">
			<li><strong>Algebra</strong> shows how a neuron combines inputs with weights to produce an output.</li>
			<li><strong>Functions</strong> describe how information passes from one layer to the next and how simple operations combine to model complex patterns.</li>
			<li><strong>Calculus</strong> helps us work out which weights to change and by how much to improve a prediction.</li>
			<li><strong>Optimization</strong> helps a network gradually reduce its errors through methods such as <a href="/calculus/gradient-descent">gradient descent</a>.</li>
		</ul>
		<p>
			These mathematical ideas make modern AI possible. Understanding them helps you see
			how a network learns, why it sometimes makes mistakes, and what its limitations are.
			You can use that understanding to build and improve AI systems yourself.
		</p>
	</section>

	<section>
		<h2>How one weight affects the prediction</h2>
		<p>
			Consider a single neuron with one input <var>x</var>, one weight <var>w</var>, and zero bias.
			It makes a prediction using the linear function <Equation latex={'\\hat y = wx'} />.
			If <strong>x = 2</strong> and <strong>w = 2</strong>, the neuron predicts
			<Equation latex={'\\hat y = 2 \\times 2 = 4'} />. The target is <strong>y = 6</strong>,
			so the prediction is 2 below the target.
		</p>
		<p>
			To measure how far the prediction is from the target, we use a quantity called the
			<strong>loss</strong>. For this example, we define the loss as half the squared error.
			Substituting the prediction and the target gives
		</p>
		<div class="lesson-equation">
			<Equation latex={'L = \\tfrac{1}{2}(\\hat y - y)^2 = \\tfrac{1}{2}(4 - 6)^2 = 2'} />
		</div>
		<p>
			A smaller loss means a more accurate prediction. <strong>Try the interactive demo below.</strong>
			Adjust the neuron’s weight and watch how the loss changes.
			Can you find the weight that produces the smallest loss?
		</p>

		<figure class="lesson-figure" id="motivation-weight-figure">
			<figcaption>
				<strong>One weight, one loss curve</strong>
				<span>Move the slider to change the weight. The input stays at 2 and the target stays at 6.</span>
			</figcaption>

			<div class="figure-paper experiment">
				<div class="plot">
					<div class="axis-title">Loss <i>L</i></div>
					<div class="chart-area" aria-hidden="true">
						<Chart data={curve} x="w" y="loss" xDomain={[minWeight, maxWeight]} yDomain={[0, 8]}
							padding={{ left: 26, right: 13, top: 12, bottom: 25 }}>
							{#snippet children({ context })}
								<Svg>
									<Axis placement="left" ticks={[0, 2, 4, 6, 8]} grid tickMarks={false} />
									<Axis placement="bottom" ticks={[1, 2, 3, 4, 5]} rule tickMarks={false} />
									<Spline class="stroke-teal-700 stroke-[3]" />
									<line x1={context.xScale(weight)} x2={context.xScale(weight)}
										y1={context.yScale(0)} y2={context.yScale(loss)} stroke="#245b91" stroke-dasharray="4 4" />
									<circle cx={context.xScale(weight)} cy={context.yScale(loss)} r="6"
										fill="#245b91" stroke="#fff" stroke-width="2" />
								</Svg>
							{/snippet}
						</Chart>
					</div>
					<div class="axis-title x-axis">Weight <i>w</i></div>
				</div>

				<div class="controls">
					<div class="weight-label">
						<label for="motivation-weight">Weight <i>w</i></label>
						<strong>{weight}</strong>
					</div>
					<input id="motivation-weight" type="range" min={minWeight} max={maxWeight} step="0.25"
						bind:value={weight} aria-valuetext={'Weight ' + weight + ', prediction ' + prediction + ', loss ' + loss} />
					<div class="limits" aria-hidden="true"><span>{minWeight}</span><span>{maxWeight}</span></div>

					<dl class="readings">
						<div><dt>Prediction <i>ŷ</i></dt><dd>{prediction}</dd></div>
						<div><dt>Target <i>y</i></dt><dd>{target}</dd></div>
						<div class="loss"><dt>Loss <i>L</i></dt><dd>{loss}</dd></div>
					</dl>
				</div>
			</div>
			<p class="interpretation">
				{#if prediction < target}
					The prediction is <strong>{target - prediction} below</strong> the target. Move the weight a little to the right to lower the loss.
				{:else if prediction > target}
					The prediction is <strong>{prediction - target} above</strong> the target. Move the weight a little to the left to lower the loss.
				{:else}
					At <strong>w = {weight}</strong>, the prediction matches the target. The loss is zero. Moving the weight in either direction makes the loss rise.
				{/if}
			</p>
		</figure>
	</section>

	<section>
		<h2>Which Way Should the Weight Move?</h2>
		<p>
			At <strong>w = 2</strong>, the neuron predicts 4. At <strong>w = 4</strong>, it predicts 8.
			Both predictions are 2 away from the target of 6, so both give a loss of 2.
			But look at the curve. At <var>w</var> = 2, moving to the right lowers the loss.
			At <var>w</var> = 4, moving to the left lowers it. The direction that reduces the loss
			depends on where we are on the curve.
		</p>
		<p>
			The steepness of the curve also matters. Increasing the weight from 2 to 2.25 reduces
			the loss from 2 to 1.125. Increasing it from 2.75 to 3 reduces the loss by only 0.125.
			Closer to the minimum, the same change in weight has a smaller effect on the loss.
		</p>
		<p>
			<strong>How can a neural network determine which direction to adjust each weight and by how much?</strong>
			Calculus gives us a tool called the <a href="/calculus/derivatives">derivative</a>.
			It tells us the direction and steepness of the slope at the current weight.
		</p>
	</section>
</article>

<style>
	.lesson-figure { container-type: inline-size; }
	h1 + section h2 { margin-top: 1em; }
	.experiment { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(12rem, 1fr); }
	.plot { min-width: 0; padding: 1.1rem 1.25rem .9rem; }
	.axis-title, .limits { font-size: .8rem; line-height: 1.4; color: #405d69; }
	.axis-title { font-weight: 650; }
	.x-axis { text-align: center; }
	.chart-area { position: relative; height: 12rem; }
	.controls { align-self: stretch; padding: 1.4rem 1.35rem; border-left: 1px solid #cfdfe0; background: #edf6f3; }
	.weight-label, .limits, .readings > div { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
	.weight-label { font-weight: 650; color: #183f41; }
	.weight-label strong, .readings dd { font-variant-numeric: tabular-nums; }
	.weight-label strong { color: #245b91; }
	#motivation-weight {
		display: block; height: 1.8rem; margin: .35rem 0 0; border: 0;
		background: linear-gradient(#88aaa3, #88aaa3) center / 100% 4px no-repeat;
	}
	#motivation-weight:focus-visible { outline: 2px solid #245b91; outline-offset: 2px; }
	#motivation-weight::-webkit-slider-thumb {
		width: 1.125rem; height: 1.125rem; border: 2px solid #fff; border-radius: 50%;
		background: #245b91; box-shadow: 0 0 0 1px #245b91;
	}
	#motivation-weight::-moz-range-thumb {
		width: .9rem; height: .9rem; border: 2px solid #fff; border-radius: 50%;
		background: #245b91; box-shadow: 0 0 0 1px #245b91;
	}
	.readings { margin: 1.1rem 0 0; }
	.readings > div { padding: .14rem 0; font-size: .9rem; color: #334f59; }
	.readings dd { margin: 0; color: #193743; font-weight: 650; }
	.readings .loss { margin-top: .45rem; padding-top: .45rem; border-top: 1px solid #b7cfc8; font-weight: 650; }
	.loss dd { color: #075b50; }
	.lesson-figure .interpretation { max-width: none; margin: 0; padding: .85rem 1.25rem; border-top: 1px solid #d4e2e4; font-size: .92rem; }
	@container (max-width: 570px) {
		.experiment { grid-template-columns: 1fr; }
		.controls { border-left: 0; border-top: 1px solid #cfdfe0; padding: .9rem 1.15rem; }
		.readings { display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem; margin-top: .75rem; }
		.readings > div { display: grid; gap: .1rem; }
		.readings .loss { margin: 0; padding-top: .14rem; border: 0; }
		.plot { padding: .85rem .8rem .6rem; }
		.chart-area { height: 9.75rem; }
	}
</style>
