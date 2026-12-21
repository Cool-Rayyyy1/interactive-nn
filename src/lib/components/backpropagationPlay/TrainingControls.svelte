<script lang="ts">
  import { Play, Pause, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-svelte';
  import type { ActivationType } from '$lib/types';

  interface Props {
    isTraining: boolean;
    setIsTraining: (val: boolean) => void;
    handlePrevStep: () => void;
    handleStep: () => void;
    stepHistoryLen: number;
    learningRate: number;
    setLearningRate: (val: number) => void;
    target: number;
    setTarget: (val: number) => void;
    maxEpoch: number;
    setMaxEpoch: (val: number) => void;
    activationType: ActivationType;
    setActivationType: (val: ActivationType) => void;
    x1: number;
    setX1: (val: number) => void;
    x2: number;
    setX2: (val: number) => void;
  }

  let {
    isTraining,
    setIsTraining,
    handlePrevStep,
    handleStep,
    stepHistoryLen,
    learningRate,
    setLearningRate,
    target,
    setTarget,
    maxEpoch,
    setMaxEpoch,
    activationType,
    setActivationType,
    x1,
    setX1,
    x2,
    setX2
  }: Props = $props();
</script>

{#snippet rangeControl(name: string, id: string, value: number, min: number, max: number, increment: number, update: (v: number) => void)}
  <div class="pg-field">
    <div class="pg-label">
      <label for={id}>{name}</label>
      <output for={id}>{value.toFixed(increment === 1 ? 0 : 2)}</output>
    </div>
    <input {id} type="range" {min} {max} step={increment} {value}
      oninput={(event) => update(event.currentTarget.valueAsNumber)} />
  </div>
{/snippet}

<section class="pg-card" id="training-controls">
  <div class="pg-heading">
    <h2 class="pg-title"><SlidersHorizontal size={18} /> Training controls</h2>
  </div>
  <div class="settings">
    <div class="pg-actions">
      <button onclick={() => setIsTraining(!isTraining)} class="pg-btn primary">
        {#if isTraining}<Pause size={17} /> Pause{:else}<Play size={17} /> Train{/if}
      </button>
      <button class="pg-btn" onclick={handlePrevStep} disabled={isTraining || stepHistoryLen === 0}
        title="Step backward" aria-label="Step backward">
        <ChevronLeft size={19} />
      </button>
      <button class="pg-btn" onclick={handleStep} disabled={isTraining} title="Step forward" aria-label="Step forward">
        Step <ChevronRight size={17} />
      </button>
    </div>
    <div class="inputs">
      {@render rangeControl('Input x₁', 'bp-x1', x1, 0, 1, 0.05, setX1)}
      {@render rangeControl('Input x₂', 'bp-x2', x2, 0, 1, 0.05, setX2)}
    </div>
    {@render rangeControl('Target (y)', 'bp-target', target, 0, 1, 0.05, setTarget)}
    {@render rangeControl('Learning rate (η)', 'bp-rate', learningRate, 0.01, 1, 0.01, setLearningRate)}
    {@render rangeControl('Max epochs', 'bp-limit', maxEpoch, 1, 100, 1, setMaxEpoch)}
    <div class="activation">
      <label for="bp-activation">Activation</label>
      <select id="bp-activation" value={activationType}
        onchange={(event) => setActivationType(event.currentTarget.value as ActivationType)}>
        <option value="sigmoid">Sigmoid</option>
        <option value="tanh">Tanh</option>
        <option value="relu">ReLU</option>
      </select>
    </div>
  </div>
</section>

<style>
  #training-controls { container-type: inline-size; display: flex; flex-direction: column; }
  .settings { display: grid; grid-template-columns: minmax(0,1fr); gap: 1.1rem; padding: var(--gutter); align-content: space-between; flex: 1; }
  .inputs { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 1rem; }
  .inputs .pg-label { font-size: .875rem; }
  .pg-actions .pg-btn { padding-inline: .58rem; gap: .25rem; }
  .activation { display: flex; font-weight: 600; align-items: center; gap: .6rem; justify-content: space-between; }
  select { font: inherit; background: var(--tint); border: 1px solid var(--edge); border-radius: .6rem; padding: .45rem .6rem; }
  @container (min-width: 30rem) {
    .settings { grid-template-columns: repeat(2,minmax(0,1fr)); column-gap: 1.75rem; align-items: center; }
  }
</style>
