<script lang="ts">
	import NetworkFigure from './network-figure.svelte';

	const layers = [
		{ name: 'Inputs', kind: 'input', nodes: ['x₀', 'x₁', 'x₂', 'x₃', 'x₄'] },
		{ name: 'Hidden layer 1', kind: 'hidden', nodes: ['h₁', 'h₂', 'h₃'] },
		{ name: 'Hidden layer 2', kind: 'hidden', nodes: ['h₄', 'h₅', 'h₆'] },
		{ name: 'Output', kind: 'output', nodes: ['ŷ'] }
	];
	let selected = $state(layers[0].nodes[0]);
	const layerIndex = $derived(layers.findIndex(layer => layer.nodes.includes(selected)));
	let board: HTMLDivElement;
	let canvas: HTMLCanvasElement;

	function drawConnections(active: string) {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const bounds = board.getBoundingClientRect();
		const ratio = window.devicePixelRatio || 1;
		canvas.width = Math.round(bounds.width * ratio);
		canvas.height = Math.round(bounds.height * ratio);
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		const vertical = getComputedStyle(board).flexDirection === 'column';
		const buttons = Array.from(board.querySelectorAll('.nodes'), group =>
			Array.from(group.querySelectorAll('button'), button => ({
				label: button.value,
				box: button.getBoundingClientRect()
			}))
		);

		// Draw the selected node's connections last so they stay legible at crossings.
		for (const highlighted of [false, true]) {
			ctx.strokeStyle = highlighted ? '#0f766e' : '#b8c9d0';
			ctx.lineWidth = highlighted ? 2.25 : 1;
			ctx.beginPath();
			for (let i = 0; i < buttons.length - 1; i++) {
				for (const from of buttons[i]) {
					for (const to of buttons[i + 1]) {
						if ((from.label === active || to.label === active) !== highlighted) continue;
						const a = from.box, b = to.box;
						if (vertical) {
							const x1 = a.left + a.width / 2 - bounds.left, y1 = a.bottom - bounds.top;
							const x2 = b.left + b.width / 2 - bounds.left, y2 = b.top - bounds.top;
							const mid = (y1 + y2) / 2;
							ctx.moveTo(x1, y1);
							ctx.bezierCurveTo(x1, mid, x2, mid, x2, y2);
						} else {
							const x1 = a.right - bounds.left, y1 = a.top + a.height / 2 - bounds.top;
							const x2 = b.left - bounds.left, y2 = b.top + b.height / 2 - bounds.top;
							const mid = (x1 + x2) / 2;
							ctx.moveTo(x1, y1);
							ctx.bezierCurveTo(mid, y1, mid, y2, x2, y2);
						}
					}
				}
			}
			ctx.stroke();
		}
	}

	$effect(() => {
		const active = selected;
		const observer = new ResizeObserver(() => drawConnections(active));
		observer.observe(board);
		drawConnections(active);
		return () => observer.disconnect();
	});
</script>

<NetworkFigure id="network-diagram" title="Inside a multilayer neural network"
	instruction="Select a node to trace its connections. Each line carries a value to the next layer.">
	<div class="board" bind:this={board}>
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		{#each layers as layer}
			<div class="layer" role="group" aria-label={layer.name}>
				<span class="layer-name" aria-hidden="true">{layer.name}</span>
				<div class="nodes">
					{#each layer.nodes as node}
						<button type="button" class={layer.kind} value={node}
							aria-label={layer.name + ', ' + node}
							aria-pressed={selected === node} onclick={() => (selected = node)}>{node}</button>
					{/each}
				</div>
			</div>
		{/each}
	</div>
	{#snippet reading()}
		{#if layerIndex === 0}
			Input <b>{selected}</b> sends its value to all three neurons in the first hidden layer. Each connection has its own weight.
		{:else if layerIndex === 1}
			Neuron <b>{selected}</b> combines the five inputs and applies its activation function. The three neurons in the next layer receive its output.
		{:else if layerIndex === 2}
			Neuron <b>{selected}</b> combines the three outputs from the first hidden layer and applies its activation function. Its output feeds the final neuron.
		{:else}
			The output neuron combines the values from <b>h₄, h₅, and h₆</b> to produce the network’s prediction, <b>ŷ</b>.
		{/if}
	{/snippet}
</NetworkFigure>

<style>
	.board { position: relative; display: flex; padding: 1.1rem 1rem 1.25rem; }
	canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
	.layer { position: relative; display: grid; flex: 1; justify-items: center; gap: .7rem; }
	.layer-name { color: #415e6c; font: 650 .8rem/1.25 var(--font-sans); }
	.nodes { display: flex; flex-direction: column; align-items: center; justify-content: space-around; height: 13.5rem; }
	button {
		display: grid; place-items: center; width: 3.75rem; height: 2.1rem;
		border: 1px solid; border-radius: .65rem;
		font: 650 1.1rem/1 var(--font-sans); cursor: pointer;
	}
	.input { color: #143f71; background: #dceafe; border-color: #a6bfd9; }
	.hidden { color: #0c514b; background: #eaf7f2; border-color: #6fac9e; }
	.output { color: #a8e8cf; background: #173849; border-color: #173849; }
	button:hover { border-color: #245563; }
	button[aria-pressed='true'] { box-shadow: inset 0 0 0 2px #0f766e; }
	button:focus-visible { outline: 2px solid #245b91; outline-offset: 3px; }

	@container (max-width: 530px) {
		.board { flex-direction: column; gap: 2.75rem; padding: 1.2rem .7rem; }
		.layer { grid-template-columns: 3.6rem minmax(0, 1fr); justify-items: stretch; align-items: center; gap: .25rem; }
		.nodes { height: auto; flex-direction: row; }
		button { width: min(2.5rem, 18%); height: 2.2rem; }
	}
</style>
