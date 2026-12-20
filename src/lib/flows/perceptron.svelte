<script lang="ts">
	import { RotateCcw } from 'lucide-svelte';
	import NetworkFigure from './network-figure.svelte';

	const weights = [1.5, 0, 3];
	const subscripts = ['₁', '₂', '₃'];
	const initialInputs = [0, 1, 1];
	let inputs = $state([...initialInputs]);
	let bias = $state(0);
	const products = $derived(inputs.map((value, i) => value * weights[i]));
	const sum = $derived(products.reduce((total, term) => total + term, 0));
	const z = $derived(sum + bias);
	const output = $derived(z > 0 ? 1 : 0);

	function reset() {
		inputs = [...initialInputs];
		bias = 0;
	}
</script>

<NetworkFigure id="perceptron-diagram" title="Inside a three-input perceptron"
	instruction="Switch an input on or off, then adjust the bias. Can you change the output without changing the inputs?">
	<div class="controls">
		<label for="perceptron-bias">
			<strong>Bias b = {bias}</strong>
			<span>x₀ = 1, w₀ = b</span>
		</label>
		<div class="slider">
			<span>−5</span>
			<input id="perceptron-bias" type="range" min="-5" max="5" step="0.5" bind:value={bias}
				aria-label="Bias b" />
			<span>+5</span>
		</div>
		<button class="reset" type="button" onclick={reset} aria-label="Reset perceptron">
			<RotateCcw size={15} aria-hidden="true" /> Reset
		</button>
	</div>
	<div class="circuit">
		<div class="input-bank">
			<span class="bank-title label">Inputs × weights</span>
			{#each weights as weight, i}
				<div class="input-row">
					<button type="button" aria-label={'Input x' + subscripts[i]} aria-pressed={inputs[i] === 1}
						onclick={() => (inputs[i] = 1 - inputs[i])}>
						<span>x{subscripts[i]}</span><b>{inputs[i]}</b>
					</button>
					<span class="weight">w{subscripts[i]} = {weight}</span>
				</div>
			{/each}
		</div>

		<span class="wire bus" aria-hidden="true"></span>

		<div class="sum node">
			<span class="label">Weighted sum</span>
			<span class="terms">{products.join(' + ')} = {sum}</span>
			<span class="label bias">Add the bias</span>
			<span class="terms">{sum} {bias < 0 ? '−' : '+'} {Math.abs(bias)}</span>
			<strong>z = {z}</strong>
		</div>

		<span class="wire" aria-hidden="true"></span>

		<div class="activation node">
			<span class="label">Activation function</span>
			<strong>Binary step</strong>
			<div class="plot" aria-hidden="true">
				<div class="plot-inner">
					<span class="vertical-axis"></span><span class="horizontal-axis"></span>
					<span class="branch low"></span><span class="branch high"></span>
					<span class="moving-point" style:left={(50 + z * 4.7) + '%'} class:upper={output === 1}></span>
					<span class="axis-y high-label">1</span><span class="axis-y low-label">0</span>
					<span class="axis-origin">0</span><span class="axis-x">z</span>
				</div>
			</div>
			<span class="rule">1 if z &gt; 0, else 0</span>
		</div>

		<span class="wire" aria-hidden="true"></span>

		<div class="result node">
			<span class="label">Output</span>
			<strong>{output}</strong>
			<span>y = f(z)</span>
		</div>
	</div>
	{#snippet reading()}
		{#if z > 0}
			The weighted sum plus the bias gives <b>z = {z}</b>. This is above zero, so the output is <b>1</b>.
		{:else if z === 0}
			<b>z = 0</b> is exactly at the threshold. The output stays at <b>0</b> until z is strictly positive.
		{:else}
			The negative bias brings <b>z</b> below zero to <b>{z}</b>, so the output is <b>0</b>.
		{/if}
	{/snippet}
</NetworkFigure>

<style>
	.controls {
		display: grid; grid-template-columns: 7rem 1fr auto; align-items: center; gap: 1.25rem;
		padding: .8rem 1.2rem; background: white; border-bottom: 1px solid #dbe5ea;
		font: .9rem/1.35 var(--font-sans); font-variant-numeric: tabular-nums;
	}
	.controls label { display: grid; gap: .12rem; }
	.controls label span, .slider span { color: #465b69; font-size: .8rem; }
	.slider { display: flex; align-items: center; gap: .8rem; min-width: 0; }
	.slider input {
		min-width: 0; border: 0; height: 2rem; border-radius: .35rem;
		background: linear-gradient(#9cb7c4, #9cb7c4) center / 100% .28rem no-repeat;
	}
	.slider input::-webkit-slider-thumb { background: #0f766e; border: 2px solid white; border-radius: 50%; width: 1.25rem; height: 1.25rem; box-shadow: 0 0 0 1px #0f766e; }
	.slider input::-moz-range-thumb { background: #0f766e; border: 2px solid white; border-radius: 50%; width: 1rem; height: 1rem; box-shadow: 0 0 0 1px #0f766e; }
	.reset {
		display: inline-flex; align-items: center; gap: .4rem; padding: .5rem .7rem;
		border-radius: .5rem; border: 1px solid #b3c8d7; background: white;
		color: #195e58; font: 600 .83rem/1.2 var(--font-sans); cursor: pointer;
	}
	.reset:hover { background: #eaf7f2; }
	.controls :focus-visible { outline: 3px solid #1e62a3; outline-offset: 2px; }
	.circuit {
		display: grid;
		grid-template-columns: minmax(8.5rem, 1.25fr) 2rem minmax(7.25rem, 1.05fr) 1.6rem minmax(10rem, 1.45fr) 1.6rem minmax(4.7rem, .65fr);
		align-items: center;
		padding: 2.5rem 1.2rem 1.6rem;
	}
	.input-bank { display: grid; gap: .5rem; position: relative; }
	.bank-title { position: absolute; bottom: calc(100% + .35rem); left: 0; color: #415e6c; }
	.input-row {
		position: relative; height: 2.5rem; display: flex; align-items: stretch;
		border: 1px solid #c5d5dd; border-radius: .6rem; background: white;
	}
	.input-row button {
		display: flex; align-items: center; justify-content: space-evenly; gap: .3rem; flex: 1;
		border-radius: .5rem 0 0 .5rem; color: #354e60; background: #e9eff3;
		font: 600 1rem/1 var(--font-sans); cursor: pointer;
	}
	.input-row button[aria-pressed='true'] { color: #143f71; background: #dceafe; }
	.input-row button b { border-radius: .2rem; padding: .23rem .33rem; color: white; background: #536775; }
	.input-row button[aria-pressed='true'] b { background: #245b91; }
	.input-row button:hover { box-shadow: inset 0 0 0 1px #35638b; }
	.input-row button:focus-visible { outline: 3px solid #1e62a3; outline-offset: 2px; z-index: 1; }
	.weight { display: grid; min-width: 4.2rem; place-items: center; padding: 0 .25rem; font: 600 .8rem/1 var(--font-sans); }
	.wire { position: relative; height: 2px; background: var(--wire); }
	.wire::after {
		content: ''; position: absolute; right: 0; top: 50%; transform: translateY(-50%);
		border: 4px solid transparent; border-right: 0; border-left: 6px solid var(--wire);
	}
	.bus::before {
		content: ''; position: absolute; top: 50%; right: 50%; width: 50%; height: 6rem;
		transform: translateY(-50%); border: 2px solid var(--wire); border-left: 0; border-radius: 0 .4rem .4rem 0;
	}
	.node { display: grid; justify-items: center; align-content: center; text-align: center; border-radius: .8rem; }
	.label { font: 650 .78rem/1.2 var(--font-sans); }
	.sum { gap: .35rem; padding: .85rem .25rem; border: 1px solid #b3c8d7; background: #fff; }
	.sum .bias { width: 85%; padding-top: .45rem; border-top: 1px solid #dbe5ea; color: var(--teal); }
	.sum strong { font: 600 1.5rem/1.2 var(--font-sans); }
	.terms, .rule, .result > span:last-child { font: .75rem/1.3 var(--font-sans); }
	.terms { color: #506372; }
	.activation { gap: .25rem; padding: .75rem .6rem; border: 1.5px solid #6fac9e; background: #eaf7f2; color: #0c514b; }
	.activation strong { font-size: 1.15rem; line-height: 1.2; letter-spacing: -.02em; }
	.plot { box-sizing: border-box; width: min(100%, 8rem); padding: 0 .35rem 0 .8rem; }
	.plot-inner { position: relative; height: 3rem; }
	.vertical-axis, .horizontal-axis, .branch, .branch::after, .moving-point, .axis-y, .axis-x, .axis-origin { position: absolute; }
	.vertical-axis { left: 50%; top: 4%; bottom: 12%; border-left: 1px solid #9cb7af; }
	.horizontal-axis { left: 0; right: 0; top: 72%; border-top: 1px solid #91aea5; }
	.branch { width: 50%; height: 2px; background: var(--teal); }
	.branch::after { content: ''; top: 1px; width: 7px; height: 7px; border: 2px solid var(--teal); border-radius: 50%; }
	.low { left: 0; top: 72%; }
	.high { left: 50%; top: 20%; }
	.low::after { right: 0; transform: translate(50%,-50%); background: var(--teal); }
	.high::after { left: 0; transform: translate(-50%,-50%); background: #eaf7f2; }
	.moving-point { top: calc(72% + 1px); transform: translate(-50%,-50%); width: 9px; height: 9px; border: 1.5px solid white; border-radius: 50%; background: #b45309; box-shadow: 0 0 0 1px #92400e; }
	.moving-point.upper { top: calc(20% + 1px); }
	.axis-y, .axis-x, .axis-origin { color: #2f5e54; font: .65rem/1 var(--font-sans); }
	.axis-y { left: -.7rem; transform: translateY(-50%); }
	.high-label { top: 20%; } .low-label { top: 72%; }
	.axis-origin { left: 50%; bottom: 0; transform: translateX(-50%); }
	.axis-x { right: 0; bottom: 0; font-style: italic; }
	.result { gap: .25rem; padding: .75rem .25rem; color: white; background: #173849; }
	.result strong { font: 650 2rem/1 var(--font-sans); color: #a8e8cf; }
	.result > span:last-child { color: #cfdee3; }
	@container (max-width: 40rem) {
		.circuit { display: flex; flex-direction: column; padding: 1.1rem; }
		.input-bank { width: min(100%, 22rem); margin-top: 1.25rem; grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.input-row { height: auto; flex-direction: column; }
		.input-row button { min-height: 2.5rem; border-radius: .5rem .5rem 0 0; }
		.weight { min-height: 1.7rem; }
		.wire { width: 2px; height: 1.5rem; }
		.wire::after { top: auto; right: auto; bottom: 0; left: 50%; transform: translateX(-50%); border: 4px solid transparent; border-bottom: 0; border-top: 6px solid var(--wire); }
		.bus { height: 1.8rem; }
		.bus::before { display: none; }
		.bank-title + .input-row::after, .input-row:last-child::after {
			content: ''; position: absolute; width: calc(100% + .5rem + 2px); height: .9rem; top: calc(100% + 1px);
			border-bottom: 2px solid var(--wire);
		}
		.bank-title + .input-row::after { left: 50%; border-left: 2px solid var(--wire); border-bottom-left-radius: .35rem; }
		.input-row:last-child::after { right: 50%; border-right: 2px solid var(--wire); border-bottom-right-radius: .35rem; }
		.node { width: min(100%, 16rem); }
		.sum { grid-template-columns: 1fr 1fr; gap: .35rem 0; align-items: center; }
		.sum .bias { width: auto; border: 0; padding: 0; }
		.sum strong { grid-column: 1 / -1; }
		.result { display: flex; justify-content: center; align-items: center; gap: .7rem; }
	}
	@container (max-width: 28rem) {
		.controls { grid-template-columns: 1fr auto; gap: .4rem; }
		.slider { grid-column: 1 / -1; grid-row: 2; }
	}
	@container (max-width: 18rem) {
		.circuit { padding-inline: .45rem; }
		.weight { min-width: 0; font-size: .72rem; }
		.controls { padding-inline: .65rem; }
	}
</style>
