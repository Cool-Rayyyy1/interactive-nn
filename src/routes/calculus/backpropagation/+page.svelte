<script lang="ts">
	import '$lib/underlying-math.css';
	import { Bike } from 'lucide-svelte';

	const x = 2;
	const target = 6;
	const w = 1;
	const v = 2;
	const rate = 0.05;

	function forward(hiddenWeight: number, outputWeight: number, observedTarget = target) {
		const z = hiddenWeight * x;
		const h = Math.max(0, z);
		const prediction = outputWeight * h;
		const loss = 0.5 * (prediction - observedTarget) ** 2;
		return { z, h, prediction, loss };
	}

	const start = forward(w, v);
	function gradientsAtStart(observedTarget: number) {
		const dPrediction = start.prediction - observedTarget;
		const dHidden = dPrediction * v;
		const dZ = dHidden * (start.z > 0 ? 1 : 0);
		return { dPrediction, dHidden, dZ, dW: dZ * x, dV: dPrediction * start.h };
	}

	const { dPrediction, dHidden, dZ, dW, dV } = gradientsAtStart(target);
	const mornings = [
		{ label: 'Quiet', count: 2 },
		{ label: 'As forecast', count: 4 },
		{ label: 'Busy', count: 6 }
	];
	// Use the same scale on every morning so bar lengths can be compared directly.
	const gradientLimit = Math.max(...mornings.flatMap(({ count }) => {
		const { dW, dV } = gradientsAtStart(count);
		return [Math.abs(dW), Math.abs(dV)];
	}));
	let observed = $state(target);
	const morningGrad = $derived(gradientsAtStart(observed));
	const morningNext = $derived(forward(w - rate * morningGrad.dW, v - rate * morningGrad.dV, observed));

	let backward = $state(false);
	let updated = $state(false);
	const currentW = $derived(updated ? w - rate * dW : w);
	const currentV = $derived(updated ? v - rate * dV : v);
	const result = $derived(forward(currentW, currentV));

	function fmt(value: number) {
		return String(Number(value.toFixed(4))).replace('-', '−');
	}

	const forwardNodes = [
		{ name: 'Weighted input', rule: 'z = w × x', value: '1 × 2 = ' + fmt(start.z) },
		{ name: 'Hidden activation', rule: 'h = ReLU(z)', value: 'ReLU(2) = ' + fmt(start.h) },
		{ name: 'Prediction', rule: 'ŷ = v × h', value: '2 × 2 = ' + fmt(start.prediction) },
		{ name: 'Loss', rule: 'L = ½(ŷ − y)²', value: '½(4 − 6)² = ' + fmt(start.loss) }
	];
	const backwardNodes = [
		{ name: 'Loss', rule: '∂L/∂L', value: '1' },
		{ name: 'Prediction', rule: '∂L/∂ŷ = ŷ − y', value: '4 − 6 = ' + fmt(dPrediction) },
		{ name: 'Hidden activation', rule: '∂L/∂h = (∂L/∂ŷ) v', value: '−2 × 2 = ' + fmt(dHidden) },
		{ name: 'Weighted input', rule: '∂L/∂z = (∂L/∂h) ReLU′(z)', value: '−4 × 1 = ' + fmt(dZ) }
	];
</script>

<svelte:head>
	<title>Backpropagation | Interactive NN</title>
</svelte:head>

<article class="math-lesson">
	<h1>Backpropagation</h1>
	<p class="lesson-lead">
		Backpropagation calculates how a small change in each weight would affect the loss.
		It starts at the output and works backward through the network, using the chain rule
		to connect the derivatives from one layer to the next.
	</p>

	<h2>Follow one training example</h2>
	<p>
		Consider a network with one hidden neuron and one output neuron.
		For this training example, the input is <strong>x = 2</strong> and the target is <strong>y = 6</strong>.
		The hidden neuron multiplies the input by its weight <strong>w = 1</strong>.
		Its ReLU activation passes positive values through and returns zero for negative values.
		The output neuron multiplies that activation by a second weight, <strong>v = 2</strong>.
		Both biases are fixed at zero.
	</p>

	<figure class="lesson-figure" id="backprop-trace">
		<figcaption>
			<strong>One network, two passes</strong>
			<span>Follow the values forward, then switch passes to trace the loss backward.</span>
		</figcaption>
		<div class="figure-paper trace-paper">
			<div class="pass-controls" role="group" aria-label="Calculation pass">
				<button type="button" aria-pressed={!backward} onclick={() => (backward = false)}>Forward pass</button>
				<button type="button" aria-pressed={backward} onclick={() => (backward = true)}>Backward pass</button>
			</div>
			<ol class="trace" class:backward aria-label={backward ? 'Loss gradients in backward order' : 'Values in forward order'}>
				{#each backward ? backwardNodes : forwardNodes as node}
					<li>
						<span class="node-name">{node.name}</span>
						<span class="node-rule">{node.rule}</span>
						<strong>{node.value}</strong>
					</li>
				{/each}
			</ol>
		</div>
		<div class="trace-reading" aria-live="polite">
			{#if backward}
				<strong>Start at the loss.</strong> Its derivative with respect to itself is 1. At the prediction,
				the gradient becomes −2. Near ŷ = 4, raising the prediction a little would lower the loss.
			{:else}
				<strong>Start at the input.</strong> The prediction falls two units short of the target.
				Half the squared error gives a loss of 2. Save the intermediate values for the backward pass.
			{/if}
		</div>
	</figure>

	<h2>Find each weight’s gradient</h2>
	<p>
		In <strong>∂L/∂w</strong>, the numerator names what we measure (loss) and the denominator
		names what we vary (the hidden weight). The input, target, and other weight stay fixed.
		The <strong>chain rule</strong> multiplies the local slopes along the path from that weight to the loss.
	</p>
	<div class="gradient-list">
		<div>
			<h3>Output weight <i>v</i></h3>
			<p>A small change in <i>v</i> changes the prediction at a rate of <i>h</i> = 2. Multiply by the loss gradient at the prediction.</p>
			<div class="equation">∂L/∂v = (ŷ − y) × h <b>= −2 × 2 = {fmt(dV)}</b></div>
		</div>
		<div>
			<h3>Hidden weight <i>w</i></h3>
			<p>Trace one layer farther. The output weight contributes a factor of 2. ReLU has slope 1 at z = 2, and z changes at a rate of x = 2 as w varies.</p>
			<div class="equation">∂L/∂w = (ŷ − y) × v × ReLU′(z) × x <b>= −2 × 2 × 1 × 2 = {fmt(dW)}</b></div>
		</div>
	</div>
	<p>
		Both paths use the same loss gradient at the prediction. In a larger network,
		backpropagation reuses these intermediate gradients and adds contributions wherever
		a value feeds several paths to the loss.
	</p>

	<h2>Use the gradients for one update</h2>
	<p>
		Both gradients are negative, so a small increase in either weight should lower the
		loss here. Gradient descent subtracts the gradient times the learning rate. With
		<strong>η = 0.05</strong>, the new weights are <strong>w = 1 − 0.05(−8) = 1.4</strong>
		and <strong>v = 2 − 0.05(−4) = 2.2</strong>. Both use gradients from the same backward pass.
	</p>
	<figure class="lesson-figure" id="backprop-update">
		<figcaption>
			<strong>Run the network again</strong>
			<span>Apply both weight changes to the same input, then compare the prediction with the target of 6.</span>
		</figcaption>
		<div class="figure-paper update-paper">
			<dl class="results">
				<div><dt>Hidden weight <i>w</i></dt><dd>{fmt(currentW)}</dd></div>
				<div><dt>Output weight <i>v</i></dt><dd>{fmt(currentV)}</dd></div>
				<div><dt>Prediction ŷ</dt><dd>{fmt(result.prediction)}</dd></div>
				<div><dt>Loss <i>L</i></dt><dd>{fmt(result.loss)}</dd></div>
			</dl>
			<button class="update-button" type="button" onclick={() => (updated = !updated)}>
				{updated ? 'Restore starting weights' : 'Apply one update'}
			</button>
		</div>
		<div class="trace-reading" aria-live="polite">
			{#if updated}
				<strong>After the update.</strong> The hidden activation is {fmt(result.h)}, so the prediction is
				{fmt(currentV)} × {fmt(result.h)} = {fmt(result.prediction)}. The prediction overshoots by
				{fmt(result.prediction - target)}, but the loss drops from {fmt(start.loss)} to {fmt(result.loss)}.
			{:else}
				<strong>Starting weights.</strong> The network predicts {fmt(start.prediction)} and the loss is {fmt(start.loss)}.
			{/if}
		</div>
	</figure>
	<section id="bike-rental-example" aria-labelledby="bike-rental-title">
		<h2 id="bike-rental-title">A morning at the bike station</h2>
		<p>
			A bike-share station uses the number of arriving trains to forecast hourly rentals.
			Put the network we just trained back at its <strong>starting weights</strong>.
			With two trains arriving, it predicts four rentals. What should it learn if only two bikes
			are rented? What if six are rented instead?
		</p>
		<figure class="lesson-figure rental-figure">
			<figcaption>
				<strong>Same forecast, different mornings</strong>
				<span>Choose how many bikes people rented. Watch the gradients switch direction as the observed count passes the forecast.</span>
			</figcaption>
			<div class="morning-options" role="group" aria-label="Observed rentals">
				{#each mornings as morning}
					<button type="button" aria-pressed={observed === morning.count}
						onclick={() => (observed = morning.count)}>{morning.label} · {morning.count} rentals</button>
				{/each}
			</div>
			<div class="figure-paper rental-plots">
				<div class="bike-plot">
					<h3>Forecast and observation</h3>
					{#each [{ name: 'Forecast', count: start.prediction }, { name: 'Observed', count: observed }] as row}
						<div class="bike-row">
							<div class="bike-row-label"><span>{row.name}</span><strong>{row.count}</strong></div>
							<div class="bikes" class:observed-bikes={row.name === 'Observed'} aria-hidden="true">
								{#each Array(row.count) as _}<Bike size={24} strokeWidth={1.8} />{/each}
							</div>
						</div>
					{/each}
				</div>
				<div class="slopes">
					<h3>Loss gradient at each weight</h3>
					<div class="gradient-scale" aria-hidden="true"><span>−{gradientLimit}</span><span>0</span><span>+{gradientLimit}</span></div>
					{#each [{ name: 'Hidden weight w', value: morningGrad.dW }, { name: 'Output weight v', value: morningGrad.dV }] as row}
						<div class="slope-row">
							<div class="slope-track" aria-hidden="true">
								<span class:positive={row.value > 0} class:zero={row.value === 0}
									style:width={(Math.abs(row.value) / gradientLimit * 50) + '%'}></span>
							</div>
							<div class="slope-caption"><span>{row.name}</span><strong>{row.value > 0 ? '+' : ''}{fmt(row.value)}</strong></div>
						</div>
					{/each}
				</div>
			</div>
			<div class="rental-reading" aria-live="polite" aria-atomic="true">
				{#if observed === start.prediction}
					<strong>Four forecast, four rented.</strong> The loss is zero. Both gradients are zero, so this example leaves both weights unchanged.
				{:else}
					<strong>The forecast was {Math.abs(start.prediction - observed)} rentals {observed > start.prediction ? 'too low' : 'too high'}.</strong>
					{#if observed > start.prediction}
						Both gradients are negative, so the next training step increases both weights.
					{:else}
						Both gradients are positive, so the next training step decreases both weights.
					{/if}
					With the same learning rate of {rate}, the new forecast is <strong>{fmt(morningNext.prediction)}</strong> expected rentals
					and the loss falls from <strong>{fmt(0.5 * morningGrad.dPrediction ** 2)}</strong> to <strong>{fmt(morningNext.loss)}</strong>.
				{/if}
			</div>
		</figure>
		<p>
			Compare the quiet and busy mornings. Both forecasts miss by two bikes, so their starting losses are equal.
			The gradients tell the station which way to adjust. The hidden weight has twice the gradient magnitude
			of the output weight here because its change is multiplied by the output weight on the way to the prediction.
		</p>
	</section>

	<p>Follow the same forward pass, backward pass, and weight update in the <a href="/backpropagationPlay">Backpropagation Playground</a>.</p>
</article>

<style>
	.trace-paper, .update-paper { padding: 1.2rem; }
	.pass-controls { display: inline-flex; flex-wrap: wrap; gap: .2rem; padding: .2rem; margin-bottom: 1rem; background: #e7eef0; border: 1px solid #c8d7dc; border-radius: .65rem; }
	.pass-controls button, .update-button { font: 650 .875rem/1.25 var(--font-sans); cursor: pointer; }
	.pass-controls button { padding: .56rem .85rem; color: #385464; border: 0; background: transparent; border-radius: .45rem; }
	.pass-controls button[aria-pressed='true'] { background: #16485a; color: #fff; }
	button:focus-visible { outline: 3px solid #2563a3; outline-offset: 2px; }
	.trace { --flow: #477487; display: flex; gap: 1.6rem; padding: 0; margin: 0; list-style: none; }
	.trace.backward { --flow: #16826d; flex-direction: row-reverse; }
	.trace li { position: relative; display: flex; flex: 1 1 0; min-width: 0; flex-direction: column; justify-content: center; gap: .35rem;
		padding: .95rem .65rem; border: 1px solid #afc7d3; border-radius: .65rem; color: #193f52; background: #f2f8fb; }
	.trace li:last-child { color: white; border-color: #173c4b; background: #173c4b; }
	.trace.backward li { background: #eef8f4; border-color: #91bdaf; color: #12574b; }
	.trace.backward li:first-child { color: white; background: #173c4b; border-color: #173c4b; }
	.trace li:not(:last-child)::after { content: '→'; color: var(--flow); position: absolute; left: 100%; width: calc(1.6rem + 2px); text-align: center;
		top: 50%; transform: translateY(-50%); font: 700 1.2rem/1 var(--font-sans); }
	.trace.backward li:not(:last-child)::after { content: '←'; right: 100%; left: auto; }
	.node-name { font: 650 .78rem/1.25 var(--font-sans); }
	.node-rule, .trace li strong, .equation { font-family: var(--font-sans); }
	.node-rule { font-size: .8rem; line-height: 1.4; }
	.trace li strong { font-size: .93rem; line-height: 1.35; }
	.trace-reading { padding: .85rem 1.2rem; border-top: 1px solid #d6e2e5; color: #334f59; font-size: .94rem; line-height: 1.5; }
	.gradient-list { margin-block: 1rem; padding-left: 1.15rem; border-left: 3px solid #8cbbaa; }
	.gradient-list > div + div { margin-top: 1.4rem; }
	.gradient-list h3 { margin: 0 0 .25rem; font-size: 1.05rem; font-weight: 700; color: #173d4c; }
	.gradient-list p { margin: .25rem 0 .5rem; }
	.equation { display: flex; flex-wrap: wrap; column-gap: .55em; border-radius: .45rem; color: #0c5449; font-size: .95rem; line-height: 1.65; }
	.results { display: grid; grid-template-columns: repeat(4, 1fr); gap: .65rem; padding: 0; margin: 0 0 1rem; }
	.results div { background: white; border: 1px solid #cad9de; border-radius: .65rem; padding: .7rem .85rem; }
	.results div:last-child { background: #eaf7f2; border-color: #8cbbaa; }
	.results dt { color: #345463; font: 600 .8rem/1.4 var(--font-sans); }
	.results dd { margin: .2rem 0 0; color: #173d4c; font: 650 1.25rem/1.3 var(--font-sans); }
	.update-button { padding: .65rem 1rem; border-radius: .5rem; color: #fff; background: #155b50; }
	.update-button:hover { background: #10463d; }
	.lesson-figure { container-type: inline-size; }
	@container (max-width: 650px) {
		.trace, .trace.backward { flex-direction: column; gap: 1.35rem; }
		.trace li { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); align-items: center; column-gap: .5rem; padding: .65rem .8rem; }
		.trace li strong { grid-column: 2; }
		.trace li:not(:last-child)::after, .trace.backward li:not(:last-child)::after { content: '↓'; top: 100%; left: 0; right: 0; width: 100%; height: calc(1.35rem + 2px); line-height: 1.35rem; transform: none; }
		.results { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	.rental-figure { container-type: inline-size; }
	.morning-options { display: flex; flex-wrap: wrap; gap: .45rem; padding: 1rem 1.2rem; }
	.morning-options button {
		border: 1px solid #a9bdc5; border-radius: .55rem; background: white; color: #264654;
		min-height: 2.5rem; padding: .45rem .8rem; font: inherit; font-size: .9rem; font-weight: 600; cursor: pointer;
	}
	.morning-options button[aria-pressed='true'] { background: #174655; border-color: #174655; color: white; }
	.rental-plots { display: grid; grid-template-columns: 1fr 1fr; border-block: 1px solid #d4e2e5; }
	.bike-plot, .slopes { min-width: 0; padding: 1.1rem 1.2rem; }
	.slopes { border-left: 1px solid #d4e2e5; }
	.rental-plots h3 { margin: 0 0 .95rem; color: #193c4b; font-size: 1rem; font-weight: 680; line-height: 1.35; }
	.bike-row + .bike-row { margin-top: .6rem; }
	.bike-row-label, .slope-caption { display: flex; justify-content: space-between; align-items: baseline; font-size: .85rem; color: #365561; }
	.bike-row-label strong, .slope-caption strong { color: #183d4e; font-variant-numeric: tabular-nums; }
	.bikes { display: flex; gap: .35rem; margin-top: .18rem; color: #295c85; }
	.observed-bikes { color: #0c766b; }
	.gradient-scale { display: flex; justify-content: space-between; font-size: .75rem; color: #526872; line-height: 1; }
	.slope-track { position: relative; height: 1.05rem; margin-block: .35rem .15rem; }
	.slope-track::before, .slope-track::after { content: ''; position: absolute; background: #94aab0; }
	.slope-track::before { inset: 50% 0 auto; height: 1px; }
	.slope-track::after { left: 50%; width: 1px; inset-block: 0; }
	.slope-track span { position: absolute; height: .52rem; top: 50%; transform: translateY(-50%); right: 50%; background: #0b766b; border-radius: .35rem; }
	.slope-track .positive { left: 50%; right: auto; background: #9a5021; }
	.slope-track .zero { height: .55rem; min-width: .55rem; transform: translate(50%,-50%); background: #365767; z-index: 1; }
	.slope-row + .slope-row { margin-top: .45rem; }
	.rental-reading { padding: .9rem 1.2rem; color: #334f59; font-size: .94rem; }
	@container (max-width: 560px) {
		.rental-plots { grid-template-columns: 1fr; }
		.slopes { border-left: none; border-top: 1px solid #d4e2e5; }
		.morning-options, .bike-plot, .slopes, .rental-reading { padding: .85rem; }
	}
</style>
