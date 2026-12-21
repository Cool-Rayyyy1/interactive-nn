<script lang="ts">
	import '$lib/underlying-math.css';
	import { Axis, Chart, Spline, Svg, Tooltip } from 'layerchart';

	const rates = [0.1, 0.5, 0.8];
	const start = 1;
	const maxSteps = 6;
	let rate = $state(rates[0]);
	let step = $state(0);
	const loss = (weight: number) => (weight - 5) ** 2 + 1;
	const slope = (weight: number) => 2 * (weight - 5);
	const fmt = (value: number) => String(Number(value.toFixed(3))).replace('-', '−');
	const curve = Array.from({ length: 101 }, (_, i) => ({ w: i / 10, loss: loss(i / 10) }));

	const run = $derived.by(() => {
		const weights = [start];
		for (let i = 0; i < maxSteps; i++) {
			const w = weights[i];
			if (slope(w) === 0) break;
			weights.push(w - rate * slope(w));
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
		Gradient descent is a method for reducing loss by adjusting a model’s weights.
		At each step, it moves the weights in the direction opposite to the gradient.
		The learning rate controls the size of the step.
	</p>

	<h2>How the gradient guides an update</h2>
	<p>
		The loss measures the error in the current predictions. To reduce that error, we need
		to know how the loss would change if we adjusted each parameter. The <strong>gradient</strong>
		collects these rates of change, one for each parameter. It points in the direction of
		steepest increase in the loss, so gradient descent takes a small step in the opposite direction.
	</p>
	<p>
		With a single parameter <i>w</i>, the gradient is the <strong>slope of the loss curve</strong>.
		A negative slope means a small increase in <i>w</i> lowers the loss. A positive slope
		means a small decrease lowers it. For a fixed learning rate, a steeper slope gives a larger update.
	</p>
	<h2>Adjusting a delivery time estimate</h2>
	<p>
		A route planner estimates <strong>20 minutes</strong> for each of two deliveries that
		take <strong>24 and 26 minutes</strong>. We want to find a single adjustment, <i>w</i>,
		that reduces the average squared error. Each revised estimate is <strong>20 + w</strong> minutes.
	</p>
	<p>
		At <i>w</i> = 1, both estimates are 21 minutes. The squared errors are 9 and 25, so the
		average loss is 17 minutes². To decide whether to add more time or less, we need the
		slope of the loss curve at <i>w</i> = 1.
	</p>
	<p>Across all offsets, that average is <strong>L(w) = ½[(w − 4)² + (w − 6)²] = (w − 5)² + 1</strong>. The horizontal axis below shows the offset we can change. The vertical axis shows what that choice costs.</p>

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

	<h2>How far should the next step go?</h2>
	<p>For this curve the slope is <strong>dL/dw = 2(w − 5)</strong>. At the starting offset of 1 it is −8. The update rule, <strong>new weight = current weight − η × slope</strong>, therefore increases the offset. The learning rate <i>η</i> sets how far it moves.</p>
	<p>Try each rate once. At <strong>0.1</strong>, the offset inches up to 1.8. At <strong>0.5</strong>, it lands on 5 in one step. At <strong>0.8</strong>, it jumps to 7.4. Take a second step at 0.8 and watch it return to 3.56. The jumps shrink as the loss falls.</p>
	<p>This curve has a single minimum. A neural network can have many valleys. At its current weights, <a href="/calculus/backpropagation">backpropagation</a> computes the gradient of the loss. Gradient descent then uses those values to update the weights together.</p>
</article>

<style>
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
