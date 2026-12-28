<script lang="ts">
	import '$lib/underlying-math.css';
	import Equation from '$lib/components/Equation.svelte';
	import { Axis, Chart, Spline, Svg, Tooltip } from 'layerchart';

	const rates = [0.1, 0.5, 0.8];
	const start = 1;
	const maxSteps = 6;
	let rate = $state(rates[0]);
	let step = $state(0);
	const loss = (weight: number) => (weight - 5) ** 2 + 1;
	const slope = (weight: number) => 2 * (weight - 5);
	const update = (weight: number, eta: number) => weight - eta * slope(weight);
	const fmt = (value: number) => String(Number(value.toFixed(3))).replace('-', '−');
	const curve = Array.from({ length: 101 }, (_, i) => ({ w: i / 10, loss: loss(i / 10) }));

	const run = $derived.by(() => {
		const weights = [start];
		for (let i = 0; i < maxSteps; i++) {
			const w = weights[i];
			if (slope(w) === 0) break;
			weights.push(update(w, rate));
		}
		return weights;
	});
	const current = $derived(run[step]);
	const next = $derived(run[step + 1]);

	function chooseRate(value: number) {
		step = 0;
		rate = value;
	}
</script>

<svelte:head><title>Gradient Descent | Interactive NN</title></svelte:head>

<article class="math-lesson" id="gradient-descent">
	<h1>Gradient Descent</h1>
	<p class="lesson-lead">
		A neural network learns by adjusting its weights to make better predictions.
		How does it know which direction to move each weight and how far to move it?
	</p>
	<p>
		<strong>Gradient descent</strong> helps the network find better weights by gradually
		reducing the prediction errors measured by a loss function.
	</p>
	<p>
		Imagine standing on a hillside and trying to reach the bottom. You can feel which
		direction slopes downhill beneath your feet, but you can’t see the entire landscape.
		You take a small step downhill, check the slope again, and repeat. Eventually,
		you may reach the bottom.
	</p>
	<p>
		Gradient descent works in a similar way. It uses the slope of the loss function to
		decide which way to adjust the weights. A setting called the <strong>learning rate</strong>
		controls the size of each step.
	</p>

	<h2>How Does the Gradient Guide an Update?</h2>
	<p>
		The loss function tells us how much error the model currently makes. To reduce that
		error, we need to understand how changing each weight affects the loss.
	</p>
	<p>
		The <strong>gradient</strong> tells us how quickly the loss changes as we vary the
		weights. It points in the direction where the loss increases most rapidly.
		Gradient descent takes a step in the opposite direction, where we expect the loss to decrease.
	</p>
	<p>For a model with just one adjustable weight, the gradient is the slope of the loss curve.</p>
	<ul class="lesson-points">
		<li><strong>Negative slope.</strong> Increasing the weight a little lowers the loss.</li>
		<li><strong>Positive slope.</strong> Decreasing the weight a little lowers the loss.</li>
		<li><strong>Zero slope.</strong> The curve is flat at this point. It could be a minimum, a maximum, or neither.</li>
	</ul>
	<p>For a given learning rate, a steeper slope produces a larger adjustment.</p>

	<h2>Improving Delivery Time Estimates</h2>
	<p>
		Imagine a delivery company that estimates <strong>20 minutes</strong> for each delivery.
		Two actual deliveries took <strong>24 and 26 minutes</strong>. We want to find a single
		adjustment, <var>w</var>, that improves both estimates. We add it to the original estimate.
	</p>
	<div class="lesson-equation"><Equation latex={'\\text{New estimate} = (20 + w)\\text{ minutes}'} /></div>
	<p>
		For example, if <var>w</var> = 1, the revised estimate is 21 minutes for each delivery.
		Subtract the actual time from the estimate to find each prediction error.
	</p>
	<ul class="lesson-points">
		<li>First delivery<span class="error-value">21 − 24 = −3 minutes</span></li>
		<li>Second delivery<span class="error-value">21 − 26 = −5 minutes</span></li>
	</ul>
	<p>To measure the overall error, we square each error and take the average.</p>
	<div class="lesson-equation"><Equation latex={'L(1) = \\dfrac{(-3)^2 + (-5)^2}{2} = 17'} /></div>
	<p>
		The result, <strong>17</strong>, is the loss in squared minutes. A smaller loss means
		our estimates are closer to the actual delivery times overall. Our goal is to find
		the value of <var>w</var> that gives the smallest possible loss.
	</p>
	<p>
		For any adjustment <var>w</var>, the two errors are (20 + <var>w</var>) − 24 = <var>w</var> − 4
		and (20 + <var>w</var>) − 26 = <var>w</var> − 6. Their mean squared error is
	</p>
	<div class="lesson-equation"><Equation latex={'L(w) = \\dfrac{(w-4)^2 + (w-6)^2}{2}'} /></div>
	<p>Expanding the squares and completing the square gives</p>
	<div class="lesson-equation">
		<Equation latex={'L(w) = w^2 - 10w + 26'} />
		<Equation latex={'\\boxed{L(w) = (w-5)^2 + 1}'} />
	</div>
	<p>
		This equation describes the loss curve in the <a href="#descent-walk">interactive graph below</a>.
		The horizontal axis shows the adjustment <var>w</var> to the original estimate.
		The vertical axis shows the resulting loss. We want to reach the lowest point on the curve.
	</p>

	<h2>How Far Should We Adjust the Weight?</h2>
	<p>
		We know the loss is 17 when <var>w</var> = 1. Should we increase or decrease the adjustment?
		To decide, we look at the slope of the loss curve at that point.
		The <a href="/calculus/derivatives">derivative</a> gives us this slope.
	</p>
	<p>Here the loss depends on just one variable, <var>w</var>, so we use the ordinary derivative.</p>
	<div class="lesson-equation"><Equation latex={'\\dfrac{\\mathrm{d}L}{\\mathrm{d}w} = 2(w-5)'} /></div>
	<p>At our starting point, <var>w</var> = 1, the slope is</p>
	<div class="lesson-equation"><Equation latex={'\\left.\\dfrac{\\mathrm{d}L}{\\mathrm{d}w}\\right|_{w=1} = 2(1-5) = -8'} /></div>
	<p>
		The negative slope tells us that increasing <var>w</var> a little will reduce the loss.
		In other words, we should increase our delivery time estimates. But by how much?
	</p>
	<p>The gradient descent update rule uses the learning rate, written as the Greek letter η (eta), to set the step size.</p>
	<div class="lesson-equation">
		<Equation latex={'\\boxed{w_{\\text{new}} = w_{\\text{old}} - \\eta \\times \\text{gradient}}'} />
	</div>
	<p>
		Starting from <var>w</var> = 1, we subtract the learning rate times −8.
		For example, with η = 0.1, the new adjustment is 1 − 0.1 × (−8) = 1.8 minutes.
		Compare the first step for three different learning rates.
	</p>
	<table>
		<caption class="sr-only">One update from w = 1 with a gradient of −8</caption>
		<thead>
			<tr>
				<th scope="col">Learning rate</th>
				<th scope="col">New adjustment after one step</th>
				<th scope="col">What happens</th>
			</tr>
		</thead>
		<tbody>
			{#each rates as value}
				<tr>
					<th scope="row">{value}</th>
					<td>{update(start, value).toFixed(1)} min</td>
					<td>
						{#if value === 0.1}
							We move a small step toward the minimum.
						{:else if value === 0.5}
							We reach the minimum in one step.
						{:else}
							We move past the minimum. The next step brings us back toward it.
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
	<p>
		With a very small learning rate, learning can be slow. With a very large one, the model
		may keep jumping past the best solution without settling near it.
		Try 0.8 below and take two steps. Watch how the direction changes as the slope changes sign.
	</p>

	<figure id="descent-walk" class="lesson-figure">
		<figcaption>
			<strong>Walk down the loss curve</strong>
			<span>Choose a learning rate and take a step. Each run starts with a one-minute offset.</span>
		</figcaption>
		<div class="figure-paper board">
			<div class="plot">
				<div class="axis-label">Mean squared error (min²)</div>
				<div class="chart">
					<Chart data={curve} x="w" y="loss" xDomain={[0, 10]} yDomain={[0, 26]}
						padding={{ left: 25, right: 12, top: 12, bottom: 22 }} tooltip={{ mode: 'bisect-x' }}>
						{#snippet children({ context })}
							<Svg>
								<Axis placement="left" ticks={[0, 5, 10, 15, 20, 25]} grid tickMarks={false} />
								<Axis placement="bottom" ticks={[0, 2, 4, 6, 8, 10]} rule tickMarks={false} />
								<Spline class="stroke-teal-700 stroke-[2.5]" />
								{#each run.slice(0, step) as previous, i}
									<line x1={context.xScale(previous)} y1={context.yScale(loss(previous))}
										x2={context.xScale(run[i + 1])} y2={context.yScale(loss(run[i + 1]))}
										stroke="#8099a6" stroke-dasharray="3 4" />
									<circle cx={context.xScale(previous)} cy={context.yScale(loss(previous))} r="3.5" fill="#6b8493" />
								{/each}
								{#if next !== undefined}
									<line x1={context.xScale(current)} y1={context.yScale(loss(current))}
										x2={context.xScale(next)} y2={context.yScale(loss(next))}
										stroke="#a95819" stroke-dasharray="4 3" stroke-width="1.8" />
									<circle cx={context.xScale(next)} cy={context.yScale(loss(next))} r="5" fill="white" stroke="#a95819" stroke-width="2" />
								{/if}
								<circle cx={context.xScale(current)} cy={context.yScale(loss(current))} r="6" fill="#245b91" stroke="white" stroke-width="2" />
							</Svg>
							<Tooltip.Root anchor="top-left" x="data" xOffset={10} y="data" yOffset={10}>
								{#snippet children({ data })}
									<Tooltip.List>
										<Tooltip.Item label="Offset w (min)" value={fmt(data.w)} />
										<Tooltip.Item label="Loss (min²)" value={fmt(data.loss)} />
									</Tooltip.List>
								{/snippet}
							</Tooltip.Root>
						{/snippet}
					</Chart>
				</div>
				<div class="axis-label x-axis">Offset w (min)</div>
				<div class="legend"><span><i class="current-mark"></i>Current weight</span><span><i class="next-mark"></i>Next step</span></div>
			</div>
			<div class="controls">
				<fieldset>
					<legend>Learning rate η</legend>
					<div class="rates">
						{#each rates as value}
							<button type="button" aria-pressed={rate === value} onclick={() => chooseRate(value)}>{value}</button>
						{/each}
					</div>
				</fieldset>
				<dl class="readings">
					<div><dt>Offset <i>w</i></dt><dd>{fmt(current)} min</dd></div>
					<div><dt>Predicted time</dt><dd>{fmt(20 + current)} min</dd></div>
					<div><dt>Loss <i>L</i></dt><dd>{fmt(loss(current))} min²</dd></div>
				</dl>
				<div class="actions">
					<button class="step" type="button" disabled={next === undefined} onclick={() => step += 1}>Take one step</button>
					<button class="reset" type="button" disabled={step === 0} onclick={() => step = 0}>Reset</button>
				</div>
			</div>
		</div>
		<div class="reading" aria-live="polite" aria-atomic="true">
			<strong>Step {step}. </strong>
			{#if slope(current) === 0}
				At w = 5 the slope is zero. Both trips get a 25-minute prediction, each just one minute from its target. The loss is 1 min².
			{:else if next === undefined}
				After {maxSteps} steps, the offset is {fmt(current)} minutes and the loss is {fmt(loss(current))} min². Reset or choose another learning rate to compare paths.
			{:else}
				The slope at w = {fmt(current)} is {fmt(slope(current))}. The next offset is {fmt(current)} − {rate} × ({fmt(slope(current))}) ≈ <strong>{fmt(next)} minutes</strong>.
				{#if next === 5}
					This update lands at the bottom.
				{:else if (next - 5) * (current - 5) < 0}
					This update crosses the bottom. On the other side the slope changes sign, so the following step turns back.
				{:else}
					This update moves partway toward 5, where the slope is gentler.
				{/if}
			{/if}
		</div>
	</figure>

	<h2>How Does This Apply to Neural Networks?</h2>
	<p>
		Our delivery example has only one adjustable parameter, so we can draw the loss as a
		simple curve with one lowest point. At <var>w</var> = 5, both estimates are 25 minutes.
		Each prediction misses by one minute, so even the lowest possible loss is 1 min².
	</p>
	<p>
		Real neural networks can have thousands, millions, or even billions of weights.
		Each weight affects the network’s predictions, and the network must adjust them together.
	</p>
	<p>
		<a href="/calculus/backpropagation">Backpropagation</a> calculates the gradient of
		the loss with respect to all the weights. Gradient descent then uses that gradient
		to update the weights together. Repeating these steps helps the network learn patterns
		in its training data and improve its predictions.
	</p>
	<p class="takeaway">
		<strong>The key idea</strong>
		Gradient descent is like walking downhill. The direction opposite to the gradient
		points downhill, and the learning rate controls how big a step we take.
	</p>
</article>

<style>
	.error-value { display: inline-block; margin-inline-start: 1em; font-variant-numeric: tabular-nums; }
	table {
		width: 100%;
		margin-block: 1.25rem;
		border-collapse: collapse;
		font-size: 1rem;
		line-height: 1.45;
		color: #374d5b;
	}
	th, td {
		padding: .75rem 1rem;
		text-align: left;
		border-bottom: 1px solid #cfdfdf;
	}
	th { color: #164d48; font-weight: 650; }
	thead { background: #edf6f3; }
	thead th { text-wrap: balance; }
	th:first-child, td:first-of-type { text-align: center; font-variant-numeric: tabular-nums; }
	td:first-of-type { color: #172e3d; white-space: nowrap; }
	@container lesson (max-width: 32rem) {
		table { font-size: .88rem; }
		th, td { padding: .6rem .35rem; }
		thead th:nth-child(2) { width: 32%; }
	}
	.lesson-figure { container-type: inline-size; }
	.board { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(14rem, 1fr); }
	.plot { min-width: 0; padding: 1rem 1.2rem .85rem; }
	.chart { position: relative; height: 13rem; }
	.axis-label, .legend { color: #405d69; font-size: .8rem; line-height: 1.4; }
	.axis-label { font-weight: 640; }
	.x-axis { text-align: center; }
	.legend, .legend span, .rates, .actions { display: flex; align-items: center; }
	.legend { justify-content: center; flex-wrap: wrap; gap: .2rem 1rem; padding-top: .65rem; }
	.legend span { gap: .35rem; }
	.legend i { width: .62rem; height: .62rem; border-radius: 50%; }
	.current-mark { background: #245b91; }
	.next-mark { border: 2px solid #a95819; background: white; }
	.controls { display: flex; flex-direction: column; justify-content: center; padding: 1.1rem 1.2rem; background: #edf6f3; border-left: 1px solid #cfdfe0; }
	.controls legend, .readings dd { font-weight: 650; }
	.rates, .actions { flex-wrap: wrap; gap: .4rem; }
	.rates { margin-top: .45rem; }
	button { min-height: 2.45rem; padding: .35rem .72rem; border: 1px solid #aac2bd; border-radius: .52rem; background: white; color: #23474a; cursor: pointer; font: inherit; font-size: .9rem; font-weight: 630; }
	.rates button[aria-pressed='true'], .step { background: #145b52; color: white; border-color: #145b52; }
	button:disabled { opacity: .48; cursor: default; }
	.readings { margin: .85rem 0 1rem; font-size: .92rem; }
	.readings div { display: flex; align-items: baseline; justify-content: space-between; gap: .75rem; padding: .15rem 0; }
	.readings dd { margin: 0; font-variant-numeric: tabular-nums; }
	.reading { padding: .85rem 1.2rem; border-top: 1px solid #d4e2e4; font-size: .94rem; }
	@container (max-width: 590px) {
		.board { grid-template-columns: 1fr; }
		.controls { border-left: 0; border-top: 1px solid #cfdfe0; }
		.chart { height: 10rem; }
		.plot, .controls { padding: .9rem; }
	}
</style>
