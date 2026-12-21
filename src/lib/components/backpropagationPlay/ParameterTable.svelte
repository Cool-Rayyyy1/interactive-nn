<script lang="ts">
  import { WEIGHT_NOTATION, BIAS_NOTATION } from '$lib/hooks/useNeuralNetwork.svelte';
  import { Table2 } from 'lucide-svelte';
  import Latex from './Latex.svelte';

  interface Props {
    weights: Record<string, number>;
    biases: Record<string, number>;
    activeElement: string | null;
  }

  let { weights, biases, activeElement }: Props = $props();
</script>

<section class="pg-card" id="parameter-table">
  <div class="pg-heading"><h2 class="pg-title"><Table2 size={18} /> Parameters</h2></div>
  <div class="columns">
    {#each [{ name: 'Weights', values: weights, symbols: WEIGHT_NOTATION }, { name: 'Biases', values: biases, symbols: BIAS_NOTATION }] as group}
      <div>
        <h3>{group.name}</h3>
        <dl>
          {#each Object.entries(group.symbols) as [key, notation]}
            <div class:current={activeElement === key}>
              <dt><Latex math={notation} /></dt>
              <dd>{(group.values[key] ?? 0).toFixed(4)}</dd>
            </div>
          {/each}
        </dl>
      </div>
    {/each}
  </div>
</section>

<style>
  .columns { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); }
  .columns > div + div { border-left: 1px solid #dddfe3; }
  h3 { color: var(--muted); font-size: .9rem; font-weight: 650; padding: .65rem .85rem; background: var(--tint); }
  dl { padding: .25rem .35rem .55rem; }
  dl div { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; padding: .38rem .5rem; gap: .18rem; font-size: .9rem; }
  dl div + div { border-top: 1px solid #eceef0; }
  dt { font-size: 1rem; }
  .current { background: #ffebda; color: var(--accent); font-weight: 650; border-radius: .45rem; }
</style>
