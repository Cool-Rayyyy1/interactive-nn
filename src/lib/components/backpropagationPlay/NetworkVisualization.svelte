<script lang="ts">
  import type { TrainingStep, NeuronValues } from '$lib/types';
  import { WEIGHT_NOTATION, NEURON_NOTATION } from '$lib/hooks/useNeuralNetwork.svelte';

  interface Props {
    weights: Record<string, number>;
    deltas: Record<string, number>;
    neuronValues: Record<string, NeuronValues>;
    activeElement: string | null;
    step: TrainingStep;
    target: number;
  }

  let { weights, deltas, neuronValues, activeElement, step, target }: Props = $props();

  let width = $state(640);
  let vertical = $derived(width < 410);
  const centers: Record<string, [number, number]> = {
    i0: [100, 125], i1: [100, 375],
    h1_0: [300, 125], h1_1: [300, 375],
    h2_0: [500, 125], h2_1: [500, 375],
    o0: [700, 250]
  };

  function position(id: string) {
    const [layer, row] = centers[id];
    return vertical ? { x: row, y: layer } : { x: layer, y: row };
  }

  function label(notation: string) {
    return notation.replace(/[{}]/g, '').split('_');
  }
</script>

<div id="network-visualization" bind:clientWidth={width}>
  <svg viewBox={vertical ? '10 6 480 866' : '32 26 832 448'} role="img"
    aria-label="Two inputs, two hidden layers and one output. Target {target.toFixed(2)}.">
    {#each Object.entries(weights) as [key, weight]}
      {@const [from, to] = key.split('-')}
      {@const a = position(from)}
      {@const b = position(to)}
      {@const forward = step === 'forward' && activeElement === to}
      {@const backward = step === 'backward' && activeElement === from}
      {@const updating = activeElement === key}
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}
        stroke={weight >= 0 ? '#262b31' : '#e77928'}
        stroke-width={Math.min(7, Math.abs(weight) * 4 + 1.8)}
        opacity={updating || forward || backward ? 1 : .32} />
      {#if forward || backward}
        {#key activeElement}
          <circle r="6" fill="#f27d26">
            <animate attributeName="cx" from={String(forward ? a.x : b.x)} to={String(forward ? b.x : a.x)} dur=".75s" fill="freeze" />
            <animate attributeName="cy" from={String(forward ? a.y : b.y)} to={String(forward ? b.y : a.y)} dur=".75s" fill="freeze" />
          </circle>
        {/key}
      {/if}
    {/each}

    {#each Object.keys(weights) as key}
      {@const [from, to] = key.split('-')}
      {@const a = position(from)}
      {@const b = position(to)}
      {@const diagonal = centers[from][1] !== centers[to][1]}
      {@const t = !diagonal || to === 'o0' ? .5 : from.endsWith('0') ? .33 : .67}
      {@const [base, sub] = label(WEIGHT_NOTATION[key])}
      <text class="label" class:highlight={activeElement === key}
        x={a.x + (b.x - a.x) * t + (vertical && !diagonal ? 22 : 0)}
        y={a.y + (b.y - a.y) * t + (vertical || diagonal ? 6 : -13)}>
        {base}<tspan baseline-shift="sub" font-size="75%">{sub}</tspan>
      </text>
    {/each}

    {#each Object.entries(neuronValues) as [id, { val }]}
      {@const { x, y } = position(id)}
      {@const active = activeElement === id}
      {@const [base, sub] = label(NEURON_NOTATION[id])}
      <circle cx={x} cy={y} r="44" fill={active ? '#fff3e8' : 'white'}
        stroke={active ? '#ef7822' : '#24282e'} stroke-width={active ? 4 : 2.3} />
      <text {x} y={y + 7} class:highlight={active}>{val.toFixed(3)}</text>
      <text {x} y={y - 60} class="label neuron">
        {base}<tspan baseline-shift="sub" font-size="75%">{sub}</tspan>
      </text>
      {#if (step === 'backward' || step === 'update') && id in deltas}
        <text {x} y={y + 69} class="delta" class:highlight={active}>δ = {deltas[id].toFixed(5)}</text>
      {/if}
    {/each}

    <g transform={vertical ? 'translate(250,824)' : 'translate(810,250)'}>
      <rect x="-42" y="-28" width="84" height="56" rx="9" fill="white" stroke="#555c64" stroke-width="2" stroke-dasharray="5 4" />
      <text y="7" class="highlight">{target.toFixed(2)}</text>
      <text x={vertical ? -105 : 0} y={vertical ? 6 : -45} class="target">Target (y)</text>
    </g>
  </svg>
</div>

<style>
  #network-visualization { display: grid; place-items: center; flex: 1; min-width: 0; padding: .45rem; }
  svg { display: block; width: 100%; max-width: 62rem; }
  text { text-anchor: middle; font-size: 22px; font-weight: 650; fill: var(--ink); }
  .label, .delta { paint-order: stroke; stroke: white; stroke-width: 7; stroke-linejoin: round; }
  .label { font-family: Georgia, serif; font-style: italic; font-size: 25px; font-weight: 600; }
  .neuron { font-weight: 500; }
  .target, .delta { font-size: 19px; fill: var(--muted); }
  text.highlight { fill: var(--accent); }
  @media (prefers-reduced-motion: reduce) { circle[r="6"] { display: none; } }
</style>
