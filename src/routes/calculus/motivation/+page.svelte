<script lang="ts">
	import '$lib/underlying-math.css';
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
	<header>
		<h1>Motivation</h1>
		<p class="lesson-lead">
			The loss tells us how far a prediction is from its target. The slope of the loss
			curve tells us whether to increase or decrease a weight to improve the prediction.
		</p>
	</header>

	<section>
		<h2>How one weight affects the prediction</h2>
		<p>
			Consider a single neuron with one input, <strong>x = 2</strong>, and a target value of
			<strong>y = 6</strong>. With a linear output and zero bias, the prediction is
			<strong>ŷ = wx</strong>. When the weight is 2, the neuron predicts 2 × 2 = 4,
			which is 2 below the target.
		</p>
		<p>
			For this example, we define the <strong>loss</strong> as half the squared error,
			<span class="math-expression">L = ½(ŷ − 6)²</span>. The initial loss is ½(4 − 6)² = 2.
			As the prediction approaches 6, the loss approaches zero.
		</p>

		<figure class="lesson-figure" id="motivation-weight-figure">
			<figcaption>
				<strong>One weight, one loss curve</strong>
				<span>Move the weight from 2 to 4. Follow the point as the prediction passes the target.</span>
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
					The prediction is <strong>{target - prediction} below</strong> the target. Increasing the weight toward 3 brings the prediction closer and lowers the loss.
				{:else if prediction > target}
					The prediction is <strong>{prediction - target} above</strong> the target. Decreasing the weight toward 3 brings the prediction closer and lowers the loss.
				{:else}
					The prediction <strong>matches the target</strong>. Moving the weight in either direction makes the loss rise.
				{/if}
			</p>
		</figure>
	</section>

	<section>
		<h2>Which way should the weight move?</h2>
		<p>At <strong>w = 2</strong>, the prediction is 4. At <strong>w = 4</strong>, it is 8. Both predictions miss by two and get the same loss. The curve slopes downhill to the right at the first weight and to the left at the second.</p>
		<p>Its steepness matters, too. Moving the weight from 2 to 2.25 drops the loss from 2 to 1.125. The same quarter-step from 2.75 to 3 drops it by only 0.125. Near the bottom, the same change in weight has a smaller effect on the loss.</p>
		<p>A larger network has many weights, each with its own effect on the loss. Calculus tells us the direction and steepness for each weight while the others stay fixed. A training algorithm uses this information to choose its next update.</p>
		<p><a href="/calculus/derivatives">Measure a small change in the input →</a></p>
	</section>
</article>

<style>
	.lesson-figure { container-type: inline-size; }
	.math-expression { white-space: nowrap; }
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
