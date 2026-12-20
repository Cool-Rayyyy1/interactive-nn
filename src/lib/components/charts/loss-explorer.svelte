<script lang="ts">
	import { Axis, Chart, Spline, Svg } from 'layerchart';
	import { Thermometer } from 'lucide-svelte';

	const plotPadding = { left: 27, right: 16, top: 10, bottom: 24 };
	const target = 20;
	const min = 15;
	const max = 25;
	let prediction = $state(23);

	function squaredError(value: number) {
		return (value - target) ** 2;
	}

	let compare = $state(false);
	const loss = $derived(squaredError(prediction));
	const miss = $derived(Math.abs(prediction - target));
	const matchingForecast = $derived(2 * target - prediction);

	function selectForecast(value: number) {
		prediction = Math.max(min, Math.min(max, Math.round(value)));
	}

	type PlotPointerEvent = PointerEvent & { currentTarget: HTMLDivElement };

	function selectAtPointer(event: PlotPointerEvent) {
		const bounds = event.currentTarget.getBoundingClientRect();
		if (bounds.width > 0) {
			const fraction = (event.clientX - bounds.left) / bounds.width;
			selectForecast(min + fraction * (max - min));
		}
	}

	function startDrag(event: PlotPointerEvent) {
		if (!event.isPrimary || event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		selectAtPointer(event);
	}

	function drag(event: PlotPointerEvent) {
		if (event.currentTarget.hasPointerCapture(event.pointerId)) selectAtPointer(event);
	}

	function handlePlotKey(event: KeyboardEvent) {
		switch (event.key) {
			case 'ArrowLeft':
			case 'ArrowDown':
				selectForecast(prediction - 1);
				break;
			case 'ArrowRight':
			case 'ArrowUp':
				selectForecast(prediction + 1);
				break;
			case 'Home':
				selectForecast(min);
				break;
			case 'End':
				selectForecast(max);
				break;
			default:
				return;
		}
		event.preventDefault();
	}

	const curve = Array.from({ length: 101 }, (_, index) => {
		const forecast = min + (max - min) * index / 100;
		return { forecast, loss: squaredError(forecast) };
	});
</script>

<figure class="not-prose @container my-7 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm">
	<figcaption class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
		<span class="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
			<Thermometer size={20} class="text-teal-700" aria-hidden="true" />
			Temperature forecast
		</span>
		<span class="text-sm text-slate-600">Measured temperature <strong class="text-teal-800">{target} °C</strong></span>
	</figcaption>

	<div class="grid @min-[600px]:grid-cols-[minmax(0,1fr)_15rem]">
		<div class="min-w-0 bg-slate-50/60 px-4 pt-4 pb-3">
			<p class="mb-1 text-xs font-medium text-slate-600">Squared error (°C²)</p>
			<div class="relative h-48 touch-pan-y">
				<Chart data={curve} x="forecast" y="loss" xDomain={[min, max]} yDomain={[0, 25]}
					padding={plotPadding}>
					{#snippet children({ context })}
						<Svg>
							<Axis placement="left" ticks={[0, 5, 10, 15, 20, 25]} grid tickMarks={false} />
							<Axis placement="bottom" ticks={[15, 17, 20, 23, 25]} rule tickMarks={false} />
							<Spline class="stroke-teal-700 stroke-[3]" />
							<line x1={context.xScale(prediction)} x2={context.xScale(prediction)}
								y1={context.yScale(0)} y2={context.yScale(loss)}
								stroke="#b45309" stroke-dasharray="3 4" />
							<circle cx={context.xScale(target)} cy={context.yScale(0)} r="7"
								fill="white" stroke="#0f766e" stroke-width="2" />
							{#if compare && miss > 0}
								<line x1={context.xScale(matchingForecast)} x2={context.xScale(matchingForecast)}
									y1={context.yScale(0)} y2={context.yScale(loss)}
									stroke="#7c3aed" stroke-dasharray="3 4" />
								<line x1={context.xScale(prediction)} x2={context.xScale(matchingForecast)}
									y1={context.yScale(loss)} y2={context.yScale(loss)}
									stroke="#7c3aed" stroke-dasharray="3 4" />
								<circle cx={context.xScale(matchingForecast)} cy={context.yScale(loss)} r="5.5"
									fill="white" stroke="#7c3aed" stroke-width="2.5" />
							{/if}
							<circle cx={context.xScale(prediction)} cy={context.yScale(loss)} r="10"
								fill="#fb923c" fill-opacity="0.22" />
							<circle cx={context.xScale(prediction)} cy={context.yScale(loss)} r="5.5"
								fill="#c2410c" stroke="white" stroke-width="2" />
						</Svg>
					{/snippet}
				</Chart>
				<div class="plot-control absolute"
					style:left={plotPadding.left + 'px'} style:right={plotPadding.right + 'px'}
					style:top={plotPadding.top + 'px'} style:bottom={plotPadding.bottom + 'px'}
					role="slider" tabindex="0" aria-label="Forecast on the loss curve"
					aria-valuemin={min} aria-valuemax={max} aria-valuenow={prediction}
					aria-valuetext={prediction + ' degrees Celsius, squared error ' + loss}
					onpointerdown={startDrag} onpointermove={drag} onkeydown={handlePlotKey}></div>
			</div>
			<p class="text-center text-xs text-slate-600">Predicted temperature (°C)</p>
		</div>

		<div class="flex flex-col justify-center gap-5 bg-slate-900 px-5 py-6 text-white">
			<div>
				<div class="flex items-baseline justify-between gap-3">
					<label for="loss-prediction" class="text-sm font-medium">Your prediction</label>
					<span class="font-mono text-sm text-orange-300">{prediction} °C</span>
				</div>
				<input id="loss-prediction" type="range" {min} {max} step="1" bind:value={prediction}
					aria-valuetext={prediction + ' degrees Celsius'}
					class="mt-2 block w-full" />
				<div class="flex justify-between text-xs text-slate-300"><span>{min} °C</span><span>{max} °C</span></div>
			</div>
			<div class="border-t border-slate-600 pt-4">
				<p class="text-xs font-medium text-slate-300">Squared error</p>
				<output for="loss-prediction" aria-label="Squared error" class="mt-1 block font-mono text-4xl font-semibold tabular-nums">
					{loss}<span class="ml-1.5 text-sm font-normal text-slate-300">°C²</span>
				</output>
				<p class="mt-1.5 font-mono text-sm text-slate-300">({prediction} − {target})² = {loss}</p>
			</div>
		</div>
	</div>
	<div class="border-t border-slate-200 bg-white px-5 py-4 text-sm leading-relaxed text-slate-700">
		<label class="inline-flex min-h-9 cursor-pointer items-center gap-2.5 font-semibold text-violet-800">
			<input type="checkbox" bind:checked={compare} aria-controls="loss-explanation"
				class="size-4 shrink-0 accent-violet-700" />
			Compare equal overestimates and underestimates
		</label>
		<div id="loss-explanation" class="mt-2">
			{#if miss === 0}
				<p><strong>Right on target.</strong> At {target} °C, the loss is zero.
					{#if compare}
						The two points meet here. Move one degree in either direction to compare
						{target - 1} °C and {target + 1} °C.
					{:else}
						Move one degree in either direction and the loss rises to 1 °C².
					{/if}
				</p>
			{:else if compare}
				<dl class="grid gap-3 border-y border-slate-200 py-3 @min-[530px]:grid-cols-2">
					{#each [target - miss, target + miss] as forecast}
						<div>
							<dt class="flex flex-wrap items-center gap-x-2 font-semibold text-slate-900">
								<span aria-hidden="true" class="size-3 rounded-full {forecast === prediction
									? 'bg-orange-700' : 'border-2 border-violet-600'}"></span>
								{forecast} °C is {miss} °C too {forecast < target ? 'low' : 'high'}
							</dt>
							<dd class="mt-1 font-mono tabular-nums">
								({forecast} − {target})² = ({forecast < target ? '−' : '+'}{miss})² =
								<strong class="whitespace-nowrap text-teal-800">{squaredError(forecast)} °C²</strong>
							</dd>
						</div>
					{/each}
				</dl>
				<p class="mt-3">
					Both forecasts miss by {miss} °C. Squaring removes the sign of the error,
					so the two points have the same height on the curve.
				</p>
				<p class="mt-1">
					Doubling the error from 2 °C to 4 °C <strong>quadruples the loss</strong>
					from 4 °C² to 16 °C².
				</p>
			{:else}
				<p>
					<strong>{miss} °C too {prediction > target ? 'warm' : 'cold'}.</strong>
					Move one degree {prediction > target ? 'cooler' : 'warmer'} to reduce the loss
					from {loss} to {(miss - 1) ** 2} °C².
				</p>
			{/if}
		</div>
	</div>
</figure>

<style>
	.plot-control {
		cursor: crosshair;
		touch-action: pan-y;
		user-select: none;
	}

	.plot-control:focus-visible {
		outline: 2px dashed #0f766e;
		outline-offset: 2px;
	}

	#loss-prediction {
		height: 28px;
		border: 0;
		background: linear-gradient(#94a3b8, #94a3b8) center / 100% 4px no-repeat;
	}

	#loss-prediction:focus-visible {
		outline: 2px solid #fdba74;
		outline-offset: 3px;
	}
</style>
