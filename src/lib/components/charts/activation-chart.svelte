<script lang="ts">
	import * as ShadChart from '$lib/components/ui/chart/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import type { SeriesData } from '$lib/types';
	import { Axis, Chart, Layer, Spline, Tooltip, Grid, Rule, Frame } from 'layerchart';

	let { data, showDx, keys, stepAtZero = false, slopeUndefinedAtZero = false }: {
		data: SeriesData[];
		showDx: boolean;
		keys: string[];
		stepAtZero?: boolean;
		slopeUndefinedAtZero?: boolean;
	} = $props();

	// These inputs are closer than a pixel apart on narrow plots.
	const samples = $derived(data.filter(point => Math.abs(point.input) <= 0.01));
	let input = $state(0);
	const sample = $derived(samples.find(point => point.input === input));
	const formatInput = (value: number) => String(value).replace('-', '−');

	const chartConfig = {
		desktop: {
			label: 'Desktop',
			color: '#2563eb'
		},
		mobile: {
			label: 'Mobile',
			color: '#60a5fa'
		}
	} satisfies ShadChart.ChartConfig;
</script>

<!--
@component
Generates a 2d plot for the provided range and activation function

- Usage:
  ```svelte
<ActivationChart {data} />
  ```
-->
<Card.Root class="gap-0 border-slate-300 pb-0">
	<div class="curve-key">
		<span><i class="output-line"></i> Output f(x)</span>
		{#if showDx}<span><i class="slope-line"></i> Local slope f′(x)</span>{/if}
	</div>
	<ShadChart.Container config={chartConfig} class="min-h-[300px] w-full p-5">
		<Chart
			{data}
			x="input"
			y={keys}
			yNice
			padding={{ left: 32, bottom: 24 }}
			tooltip={{ mode: 'bisect-x' }}
		>
			{#snippet children({ context })}
				{@const active = context.tooltip?.data ?? sample}
				<Layer type="svg">
					<Frame class="fill-slate-50" />
					<Axis placement="left" format="none" rule />
					<Axis placement="bottom" rule />

					<Spline y="activation" defined={(point: SeriesData) => !stepAtZero || point.input !== 0} class="stroke-green-700 stroke-2" motion="tween" />
					{#if stepAtZero}
						<circle cx={context.xScale(0)} cy={context.yScale(0)} r="3" fill="#17813f" />
					{/if}
					{#if showDx}
						<Spline y="derivative" defined={(point: SeriesData) => !slopeUndefinedAtZero || point.input !== 0} class="stroke-blue-600 stroke-2" motion="tween" />
					{/if}
					<Grid x y />
					<Rule x y />
					{#if active}
						<line x1={context.xScale(active.input)} x2={context.xScale(active.input)}
							y1={0} y2={context.height} stroke="#64748b" stroke-dasharray="3 4" />
						<circle cx={context.xScale(active.input)} cy={context.yScale(active.activation)}
							r="4" fill="#15803d" stroke="white" stroke-width="1.5" />
						{#if showDx && !(slopeUndefinedAtZero && active.input === 0)}
							<circle cx={context.xScale(active.input)} cy={context.yScale(active.derivative)}
								r="4" fill="#2563eb" stroke="white" stroke-width="1.5" />
						{/if}
					{/if}
				</Layer>

				<Tooltip.Root class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm">
					{#snippet children({ data })}
						<Tooltip.Header>Input x = {data.input}</Tooltip.Header>
						<Tooltip.List>
							<Tooltip.Item
								label="Output f(x)"
								value={data.activation}
								color="#15803d"
							/>
							{#if showDx}
								<Tooltip.Item
									label="Slope f′(x)"
									value={slopeUndefinedAtZero && data.input === 0 ? 'undefined' : data.derivative}
									color="#2563eb"
								/>
								{#if slopeUndefinedAtZero && data.input === 0}
									<Tooltip.Item label="Used in training" value={data.derivative} />
								{/if}
							{/if}
						</Tooltip.List>
					{/snippet}
				</Tooltip.Root>
			{/snippet}
		</Chart>
	</ShadChart.Container>
	<div class="input-axis">Activation input x</div>
	{#if sample}
		<div class="comparison">
			<div class="sample-buttons" role="group" aria-label="Compare inputs near zero">
				{#each samples as point}
					<button type="button" aria-pressed={point.input === input} onclick={() => input = point.input}>
						x = {formatInput(point.input)}
					</button>
				{/each}
			</div>
			<output aria-label="Values at selected input">
				<span>f({formatInput(input)}) = <strong>{sample.activation}</strong></span>
				{#if showDx}
					{#if slopeUndefinedAtZero && input === 0}
						<span>f′({formatInput(input)}) is <strong>undefined</strong></span>
						<span>Training uses <strong>{sample.derivative}</strong></span>
					{:else}
						<span>f′({formatInput(input)}) = <strong>{sample.derivative}</strong></span>
					{/if}
				{/if}
			</output>
		</div>
	{/if}
</Card.Root>

<style>
	.curve-key { display: flex; flex-wrap: wrap; justify-content: center; gap: .4rem 1.2rem; padding-inline: .65rem; }
	.curve-key span, .input-axis { color: #314b5a; font: 600 .85rem/1.4 var(--font-sans); }
	.curve-key span { display: inline-flex; align-items: center; gap: .4rem; }
	.curve-key i { width: 1rem; height: 2px; }
	.output-line { background: #15803d; }
	.slope-line { background: #2563eb; }
	.input-axis { margin-top: -.65rem; text-align: center; }
	.comparison, .sample-buttons, output {
		display: flex; align-items: center; justify-content: center; flex-wrap: wrap;
	}
	.comparison {
		margin-top: 1rem; padding: .85rem .6rem; gap: .75rem 1.5rem;
		border-top: 1px solid #d4e2e4; border-radius: 0 0 .75rem .75rem;
		background: #f2f8f7; font: 500 .93rem/1.4 var(--font-sans);
		font-variant-numeric: tabular-nums;
	}
	.sample-buttons { gap: .35rem; }
	button {
		min-height: 2.5rem; padding: .35rem .6rem; border-radius: .5rem;
		border: 1px solid #aac2bd; background: white; color: #23474a;
		cursor: pointer; font: 600 .88rem/1.25 var(--font-sans);
	}
	button[aria-pressed='true'] { background: #145b52; color: white; border-color: #145b52; }
	output { gap: .25rem 1.1rem; color: #374d5b; }
	output strong { color: #17559b; }
	output span:first-child strong { color: #15713b; }
</style>
