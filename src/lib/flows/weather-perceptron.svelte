<script lang="ts">
	import { CloudRain, RotateCcw, Sun } from 'lucide-svelte';
	import NetworkFigure from './network-figure.svelte';

	const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
	const subscripts = ['₁', '₂', '₃', '₄', '₅', '₆', '₇'];
	const initialRain = [true, true, true, false, false, false, false];
	let rain = $state([...initialRain]);

	// Keep the comparison exact even when several decimal weights add up to 1.
	const weightsInTenths = [1, 2, 3, 4, 5, 6, 7];
	const thresholdInTenths = 10;
	const maxSum = weightsInTenths.reduce((sum, weight) => sum + weight, 0);
	const sum = $derived(weightsInTenths.reduce((total, weight, i) => total + (rain[i] ? weight : 0), 0));
	const z = $derived(sum - thresholdInTenths);
	const predictsRain = $derived(z > 0);

	function decimal(tenths: number) {
		return (tenths / 10).toFixed(1).replace('-', '−');
	}
</script>

<NetworkFigure id="rain-forecast" title="Will it rain tomorrow?"
	instruction="Select a day to switch between rain (1) and no rain (0). Each rainy day adds its weight to the sum.">
	<div class="experiment">
		<div class="week">
			{#each days as day, i}
				<button type="button" class="day" aria-label={day + ' rain'} aria-pressed={rain[i]}
					aria-describedby={'rain-weight-' + i} onclick={() => (rain[i] = !rain[i])}>
					<strong>{day.slice(0, 3)}</strong>
					{#if rain[i]}
						<CloudRain size={22} aria-hidden="true" />
					{:else}
						<Sun size={22} aria-hidden="true" />
					{/if}
					<span>x{subscripts[i]} = {rain[i] ? 1 : 0}</span>
					<span class="weight" id={'rain-weight-' + i}>w{subscripts[i]} = {decimal(weightsInTenths[i])}</span>
				</button>
			{/each}
		</div>

		<div class="calculation">
			<div class="sum">
				<div class="total">Weighted sum <strong>{decimal(sum)}</strong></div>
				<div class="track" aria-hidden="true">
					<div class="fill" style:width={100 * sum / maxSum + '%'}></div>
					<div class="threshold" style:left={100 * thresholdInTenths / maxSum + '%'}>
						<span>Threshold 1</span>
					</div>
				</div>
			</div>
			<div class="result">
				<span>Output {predictsRain ? 1 : 0}</span>
				<strong>{predictsRain ? 'Rain' : 'No rain'}</strong>
			</div>
		</div>

		<div class="controls">
			<div>
				<span>Bias input x₀ = 1, weight w₀ = b = −1</span>
				<strong>z = {decimal(sum)} − 1 = {decimal(z)}</strong>
			</div>
			<button type="button" class="reset" aria-label="Reset forecast" onclick={() => (rain = [...initialRain])}>
				<RotateCcw size={15} aria-hidden="true" /> Reset
			</button>
		</div>
	</div>
	{#snippet reading()}
		{#if predictsRain}
			The sum of <b>{decimal(sum)}</b> exceeds 1. With the bias added, <b>z = {decimal(z)}</b> is positive, so the model predicts rain.
		{:else if z === 0}
			The sum is exactly <b>1</b>. Adding the bias gives <b>z = 0</b>. The model predicts rain only when z is greater than zero.
		{:else}
			The sum of <b>{decimal(sum)}</b> falls below 1. With the bias added, <b>z = {decimal(z)}</b> is negative, so the model predicts no rain.
		{/if}
	{/snippet}
</NetworkFigure>

<style>
	.experiment { padding: 1.2rem; font-variant-numeric: tabular-nums; }
	.week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: .42rem; }
	button {
		border: 1px solid #b3c8d7; border-radius: .65rem;
		background: white; color: #354e60; cursor: pointer;
	}
	button:hover { box-shadow: inset 0 0 0 1px #35638b; }
	button:focus-visible { outline: 3px solid #1e62a3; outline-offset: 2px; }
	.day {
		display: grid; justify-items: center; align-items: center; gap: .45rem;
		padding: .6rem 0; font: 600 .85rem/1.25 var(--font-sans);
	}
	.day :global(svg) { color: #ad6809; }
	.day[aria-pressed='true'] { color: #143f71; background: #dceafe; border-color: #6093c6; }
	.day[aria-pressed='true'] :global(svg) { color: #245b91; }
	.weight {
		color: #3a5467; font: .77rem/1.2 var(--font-sans);
		padding-top: .45rem; border-top: 1px solid #b3c8d7; white-space: nowrap;
	}
	.calculation {
		display: grid; grid-template-columns: 1fr 7rem; gap: .8rem;
		margin-block: .9rem;
	}
	.sum { background: white; border: 1px solid #c5d5dd; border-radius: .8rem; padding: .75rem 1rem; }
	.total { display: flex; justify-content: space-between; gap: .3rem; font: 600 .85rem/1.3 var(--font-sans); }
	.total strong { color: var(--teal); font-size: 1rem; }
	.track { position: relative; height: .6rem; border-radius: .3rem; background: #e2ecef; margin: .55rem 0 1.4rem; }
	.fill { border-radius: inherit; background: var(--teal); height: 100%; }
	.threshold { position: absolute; top: -.25rem; bottom: -.25rem; width: 2px; background: #9d4808; }
	.threshold span {
		position: absolute; left: 50%; top: calc(100% + .15rem);
		transform: translateX(-50%); white-space: nowrap; color: #914509; font: 600 .78rem/1.2 var(--font-sans);
	}
	.result {
		display: grid; place-content: center; gap: .2rem; text-align: center;
		border-radius: .8rem; color: #cfdee3; background: #173849; font: 600 .8rem/1.2 var(--font-sans);
	}
	.result strong { color: #a8e8cf; font-size: 1.2rem; }
	.controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .55rem; }
	.controls div { display: grid; gap: .2rem; font: .84rem/1.4 var(--font-sans); color: #425d69; }
	.controls strong { color: #142e40; font-size: 1rem; }
	.reset {
		display: inline-flex; align-items: center; gap: .4rem; padding: .5rem .7rem;
		border-radius: .5rem; color: #195e58; font: 600 .83rem/1.2 var(--font-sans);
	}
	.reset:hover { background: #eaf7f2; box-shadow: none; }
	@container (max-width: 33rem) {
		.experiment { padding: .8rem; }
		.week { grid-template-columns: 1fr; gap: .3rem; }
		.day { grid-template-columns: 1fr .7fr 1fr 1.25fr; gap: .25rem; min-height: 2.75rem; padding: .3rem; }
		.weight { padding: 0; border: 0; }
	}
	@container (max-width: 25rem) {
		.calculation { grid-template-columns: 1fr; gap: .45rem; }
		.result { display: flex; align-items: center; gap: .8rem; padding: .65rem; }
	}
</style>
