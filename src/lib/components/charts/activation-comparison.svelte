<script lang="ts">
	import { Axis, Chart, Spline, Svg } from 'layerchart';
	import { Math as Equation } from 'svelte-math';
	import { ActivationFunction } from '$lib/types';
	import { activate } from '$lib/utils';

	type Example = { formula: string; description: string; domain: [number, number]; ticks: number[] };
	const examples: Record<ActivationFunction, Example> = {
		[ActivationFunction.Step]: {
			formula: String.raw`f(z)=\begin{cases}0 & z\le 0\\1 & z>0\end{cases}`,
			description: 'The perceptron switches on as soon as the weighted sum rises above zero.',
			domain: [-0.2, 1.2], ticks: [0, 0.5, 1]
		},
		[ActivationFunction.Sigmoid]: {
			formula: String.raw`f(z)=\frac{1}{1+e^{-z}}`,
			description: 'The output rises smoothly from near zero to near one. A weighted sum of zero gives 0.5.',
			domain: [-0.2, 1.2], ticks: [0, 0.5, 1]
		},
		[ActivationFunction.Tanh]: {
			formula: String.raw`f(z)=\frac{e^z-e^{-z}}{e^z+e^{-z}}`,
			description: 'Negative sums give negative outputs, and positive sums give positive outputs. The curve levels off near −1 and 1.',
			domain: [-1.2, 1.2], ticks: [-1, 0, 1]
		},
		[ActivationFunction.ReLU]: {
			formula: String.raw`f(z)=\max(0,z)`,
			description: 'Negative sums produce zero. Positive sums pass through unchanged.',
			domain: [-0.3, 3.2], ticks: [0, 1, 2, 3]
		}
	};

	let selected = $state<ActivationFunction>(ActivationFunction.Step);
	let input = $state(1);
	const example = $derived(examples[selected]);
	// The introductory perceptron uses a binary step with its threshold at zero.
	function response(kind: ActivationFunction, z: number) {
		return kind === ActivationFunction.Step ? Number(z > 0) : activate(kind, z);
	}
	const output = $derived(response(selected, input));
	const samples = $derived(Array.from({ length: 121 }, (_, i) => {
		const z = (i - 60) / 20;
		return { z, output: response(selected, z) };
	}));
</script>

<figure class="activation-figure not-prose">
	<figcaption>Choose a function to see how it responds to the same weighted sum.</figcaption>
	<fieldset>
		<legend class="sr-only">Activation function</legend>
		{#each Object.values(ActivationFunction) as kind}
			<label class="choice">
				<input class="sr-only" type="radio" name="intro-activation" value={kind} bind:group={selected} />
				<span>{kind}</span>
			</label>
		{/each}
	</fieldset>

	<div class="comparison">
		<div class="graph">
			<span class="axis-title">Output · f(z)</span>
			<div class="plot" role="img" aria-label={selected + ' activation curve. ' + example.description}>
				<Chart data={samples} x="z" y="output" xDomain={[-3, 3]} yDomain={example.domain}
					padding={{ top: 12, right: 14, bottom: 23, left: 28 }}>
					{#snippet children({ context })}
						<Svg>
							<Axis placement="left" ticks={example.ticks} grid tickMarks={false} />
							<Axis placement="bottom" ticks={[-3, -2, -1, 0, 1, 2, 3]} rule tickMarks={false} />
							<line x1={context.xScale(0)} x2={context.xScale(0)} y1={0} y2={context.height}
								stroke="#a7b9b7" stroke-dasharray="3 4" />
							{#if selected === ActivationFunction.Step}
								<line x1={context.xScale(-3)} x2={context.xScale(0)} y1={context.yScale(0)} y2={context.yScale(0)} stroke="#0f766e" stroke-width="3" />
								<line x1={context.xScale(0)} x2={context.xScale(3)} y1={context.yScale(1)} y2={context.yScale(1)} stroke="#0f766e" stroke-width="3" />
								<circle cx={context.xScale(0)} cy={context.yScale(1)} r="4" fill="white" stroke="#0f766e" stroke-width="2" />
								<circle cx={context.xScale(0)} cy={context.yScale(0)} r="4" fill="#0f766e" />
							{:else}
								<Spline class="stroke-teal-700 stroke-[3]" />
							{/if}
							<circle cx={context.xScale(input)} cy={context.yScale(output)} r="5.5" fill="#b45309" stroke="white" stroke-width="2" />
						</Svg>
					{/snippet}
				</Chart>
			</div>
			<span class="axis-title x-title">Weighted sum · z</span>
		</div>

		<div class="readout">
			<div class="equation"><Equation latex={example.formula} /></div>
			<p>{example.description}</p>
			<label class="input-label" for="activation-input">Weighted sum <b>{input.toFixed(1)}</b></label>
			<input id="activation-input" type="range" min="-3" max="3" step="0.1" bind:value={input} />
			<div class="output">Output <output for="activation-input">{Number(output.toFixed(3))}</output></div>
		</div>
	</div>
</figure>

<style>
	.activation-figure { container-type: inline-size; margin: 1.5rem 0; overflow: hidden; border: 1px solid #cddbdc; border-radius: 1rem; background: #fff; color: #19333d; }
	figcaption { padding: 1rem 1.1rem .6rem; font-size: .95rem; line-height: 1.5; }
	fieldset { display: flex; flex-wrap: wrap; gap: .35rem; padding: 0 1.1rem 1rem; }
	.choice { cursor: pointer; }
	.choice span { display: block; border: 1px solid #bdcecd; border-radius: .5rem; padding: .3rem .7rem; font: 600 .85rem/1.4 var(--font-sans); }
	.choice input:checked + span { border-color: #145e58; background: #145e58; color: white; }
	.choice input:focus-visible + span, #activation-input:focus-visible { outline: 2px solid #b45309; outline-offset: 2px; }
	.comparison { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); border-top: 1px solid #d7e3e2; }
	.graph { min-width: 0; background: #f6faf9; padding: .9rem 1rem .6rem; }
	.plot { height: 10.5rem; }
	.axis-title { display: block; font-size: .75rem; color: #38545b; }
	.x-title { text-align: center; }
	.readout { display: grid; align-content: center; gap: .45rem; padding: 1rem 1.15rem; }
	.equation { color: #145e58; font-size: 1rem; }
	.readout p { margin: .2rem 0 .45rem; font-size: .88rem; line-height: 1.5; }
	.input-label, .output { display: flex; align-items: baseline; justify-content: space-between; gap: .4rem; font-size: .82rem; font-weight: 600; }
	.output output, .input-label b { font: 600 .95rem/1 var(--font-sans); color: #8a430c; }
	#activation-input { height: 1.3rem; border: 0; background: linear-gradient(#9faeac,#9faeac) center / 100% 3px no-repeat; }
	@container (max-width: 560px) { .comparison { grid-template-columns: 1fr; } }
</style>
