<script lang="ts">
  import type { ActivationType } from '$lib/types';
  import { BookOpen } from 'lucide-svelte';
  import Latex from './Latex.svelte';

  interface Props {
    activationType: ActivationType;
  }

  let { activationType }: Props = $props();

  let symbols = $derived([
    { symbol: 'a_{ij}', meaning: 'Output of neuron j in layer i' },
    { symbol: 'z_{ij}', meaning: 'Weighted sum plus bias' },
    { symbol: 'N_{ij}', meaning: 'Neuron j in layer i' },
    { symbol: 'X_{j}', meaning: 'Input feature j' },
    { symbol: 'w_{k}', meaning: 'Weight k' },
    { symbol: 'b_{k}', meaning: 'Bias k' },
    { symbol: activationType === 'sigmoid' ? '\\sigma' : activationType === 'tanh' ? '\\tanh' : '\\text{ReLU}', meaning: 'Activation function' },
    { symbol: '\\delta_{ij}', meaning: 'Loss derivative with respect to zᵢⱼ' },
    { symbol: '\\eta', meaning: 'Learning rate' },
    { symbol: 'y', meaning: 'Target value' },
    { symbol: '\\hat{y}', meaning: 'Prediction' },
  ]);
</script>

<section class="pg-card" id="notation-legend">
  <div class="pg-heading">
    <h2 class="pg-title"><BookOpen size={18} /> Notation guide</h2>
  </div>
  <div class="reference">
    <h3>{activationType === 'relu' ? 'ReLU' : activationType === 'sigmoid' ? 'Sigmoid' : 'Tanh'} and its derivative</h3>
    <div class="functions">
      {#if activationType === 'sigmoid'}
        <div><Latex math={`\\sigma(z) = \\frac{1}{1 + e^{-z}}`} /></div>
      {:else if activationType === 'tanh'}
        <div><Latex math={`\\tanh(z) = \\frac{e^z - e^{-z}}{e^z + e^{-z}}`} /></div>
      {:else if activationType === 'relu'}
        <div><Latex math={`\\text{ReLU}(z) = \\max(0, z)`} /></div>
      {/if}

      {#if activationType === 'sigmoid'}
        <div><Latex math={`\\begin{aligned} \\sigma'(z) = \\sigma(z)(1 - \\sigma(z)) \\end{aligned}`} /></div>
      {:else if activationType === 'tanh'}
        <div><Latex math={`\\begin{aligned} \\tanh'(z) = 1 - \\tanh^2(z) \\end{aligned}`} /></div>
      {:else if activationType === 'relu'}
        <div><Latex math={`\\begin{aligned} \\text{ReLU}^{\\prime}(z) = \\begin{cases} 1 & z > 0 \\\\ 0 & z \\le 0 \\end{cases} \\end{aligned}`} /></div>
      {/if}
    </div>
    {#if activationType === 'relu'}<p>At z = 0 the slope is undefined. This playground uses 0 for the backward pass.</p>{/if}
    <dl>
      {#each symbols as item}
        <div><dt><Latex math={item.symbol} /></dt><dd>{item.meaning}</dd></div>
      {/each}
    </dl>
  </div>
</section>

<style>
  #notation-legend { container-type: inline-size; }
  .reference { padding: var(--gutter); }
  h3 { font-weight: 650; }
  .functions { display: flex; align-items: center; flex-wrap: wrap; gap: 1rem 2rem; padding-block: 1rem; }
  .functions div { padding: .5rem .25rem; }
  dl { display: grid; gap: .55rem 1rem; border-top: 1px solid #dddfe3; padding-top: 1rem; }
  dl div { display: flex; gap: .6rem; align-items: center; }
  dt { background: var(--tint); border-radius: .4rem; min-width: 3.4rem; padding: .3rem; text-align: center; }
  p, dd { color: var(--muted); font-size: .9rem; }
  p { margin-bottom: .8rem; }
  @container (min-width: 31rem) { dl { grid-template-columns: repeat(2,minmax(0,1fr)); } }
</style>
