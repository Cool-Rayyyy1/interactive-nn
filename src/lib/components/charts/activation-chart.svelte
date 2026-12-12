<script lang="ts">
	import * as ShadChart from '$lib/components/ui/chart/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import type { SeriesData } from '$lib/types';
	import { Axis, Chart, Layer, Highlight, Spline, Tooltip, Grid, Rule, Frame } from 'layerchart';

	let { data, showDx, keys, stepAtZero = false, slopeUndefinedAtZero = false }: {
		data: SeriesData[];
		showDx: boolean;
		keys: string[];
		stepAtZero?: boolean;
		slopeUndefinedAtZero?: boolean;
	} = $props();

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
<Card.Root class="gap-0">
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
				<Layer type="svg">
					<Frame class="fill-slate-50" />
					<Axis placement="left" format="none" rule />
					<Axis placement="bottom" rule />

					<Spline y="activation" defined={(point) => !stepAtZero || point.input !== 0} class="stroke-green-700 stroke-2" motion="tween" />
					{#if stepAtZero}
						<circle cx={context.xScale(0)} cy={context.yScale(0)} r="3" fill="#17813f" />
					{/if}
					{#if showDx}
						<Spline y="derivative" defined={(point) => !slopeUndefinedAtZero || point.input !== 0} class="stroke-blue-600 stroke-2" motion="tween" />
					{/if}
					<Grid x y />
					<Rule x y />
					<Highlight lines />
				</Layer>

				<Tooltip.Root>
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
							{/if}
						</Tooltip.List>
					{/snippet}
				</Tooltip.Root>

				<Tooltip.Root
					x="data"
					y={context.height + context.padding.top + 2}
					anchor="top"
					class="border-primary bg-surface-100 text-primary rounded-sm border px-2 py-[2px] text-[10px] font-semibold whitespace-nowrap"
				>
					{#snippet children({ data })}
						{data.input}
					{/snippet}
				</Tooltip.Root>
			{/snippet}
		</Chart>
	</ShadChart.Container>
	<div class="input-axis">Activation input x</div>
</Card.Root>

<style>
	.curve-key { display: flex; flex-wrap: wrap; justify-content: center; gap: .4rem 1.2rem; padding-inline: .65rem; }
	.curve-key span, .input-axis { color: #314b5a; font: 600 .85rem/1.4 var(--font-sans); }
	.curve-key span { display: inline-flex; align-items: center; gap: .4rem; }
	.curve-key i { width: 1rem; height: 2px; }
	.output-line { background: #15803d; }
	.slope-line { background: #2563eb; }
	.input-axis { margin-top: -.65rem; text-align: center; }
</style>
