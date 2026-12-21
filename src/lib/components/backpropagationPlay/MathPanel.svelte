<script lang="ts">
  import { Calculator } from 'lucide-svelte';
  import type { TrainingStep } from '$lib/types';
  import Latex from './Latex.svelte';

  let { symbolicMath, numericMath, step, epoch, lastLoss, detail }: {
    symbolicMath: string | null;
    numericMath: string | null;
    step: TrainingStep;
    epoch: number;
    lastLoss?: number;
    detail: string | null;
  } = $props();

  const headings = {
    idle: 'Step by step',
    forward: 'Forward pass',
    backward: 'Backward pass',
    update: 'Parameter update'
  };
</script>

<section class="pg-card" id="math-panel">
  <div class="pg-heading"><h2 class="pg-title"><Calculator size={19} /> {headings[step]}</h2></div>
  {#if step === 'idle'}
    <div class="idle">
      {#if epoch && lastLoss !== undefined}
        <p>Epoch {epoch} complete. The squared error before the update was <strong>{lastLoss.toFixed(6)}</strong>.
          The next forward pass uses the updated weights and biases.</p>
      {:else}
        <p>Choose <strong>Step</strong> to follow a single calculation or <strong>Train</strong> to run automatically.</p>
        <p>First, each neuron combines its inputs and applies the activation function.
          The backward pass finds the gradients, then the update subtracts each gradient times the learning rate.</p>
      {/if}
    </div>
  {:else}
    {#if step !== 'forward' && detail}<p class="note">{detail}</p>{/if}
    {#each [{ title: 'Equation', math: symbolicMath }, { title: 'Calculation', math: numericMath }] as row}
      {#if row.math}
        <div class="formula">
          <h3>{row.title}</h3>
          <div class="math"><Latex math={row.math} /></div>
        </div>
      {/if}
    {/each}
  {/if}
</section>

<style>
  .idle, .note { padding: var(--gutter); line-height: 1.6; color: var(--muted); }
  .idle strong { color: var(--ink); }
  .idle p + p { margin-top: .55rem; }
  .note { padding-bottom: 0; }
  .formula { padding: .8rem var(--gutter); }
  .formula + .formula { border-top: 1px solid #e2e4e7; }
  h3 { font-size: .9rem; font-weight: 650; color: var(--muted); }
  .math { font-size: 1.04rem; padding: .55rem 0 .25rem; line-height: 1.95; overflow-x: auto; }
  .math :global(.katex) { white-space: normal; }
</style>
