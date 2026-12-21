<script lang="ts">
  import '$lib/components/playground.css';
  import { onDestroy, untrack } from 'svelte';
  import { Network, RotateCcw } from 'lucide-svelte';
  import { NeuralNetworkModel, phaseLengths } from '$lib/hooks/useNeuralNetwork.svelte';
  import type { ActivationType } from '$lib/types';
  import NetworkVisualization from '$lib/components/backpropagationPlay/NetworkVisualization.svelte';
  import TrainingControls from '$lib/components/backpropagationPlay/TrainingControls.svelte';
  import MathPanel from '$lib/components/backpropagationPlay/MathPanel.svelte';
  import ParameterTable from '$lib/components/backpropagationPlay/ParameterTable.svelte';
  import NotationLegend from '$lib/components/backpropagationPlay/NotationLegend.svelte';

  let learningRate = $state<number>(0.1);
  let target = $state<number>(0.5);
  let maxEpoch = $state<number>(10);
  let x1 = $state<number>(0.5);
  let x2 = $state<number>(0.8);
  let activationType = $state<ActivationType>('sigmoid');

  // Create reactive model instance directly using initial constants to avoid Svelte 5 compiler warning
  const model = new NeuralNetworkModel(0.1, 0.5, 10, 'sigmoid', 0.5, 0.8);

  const phases = [
    { id: 'forward', label: 'Forward pass' },
    { id: 'backward', label: 'Backward pass' },
    { id: 'update', label: 'Update' }
  ] as const;

  $effect(() => {
    const settings = [learningRate, target, maxEpoch, activationType, x1, x2] as const;
    untrack(() => model.updateConfig(...settings));
  });
  onDestroy(() => model.destroy());
</script>

<svelte:head>
  <title>Backpropagation Playground | Interactive NN</title>
</svelte:head>

<article class="nn-playground">
  <header class="pg-header">
    <div class="pg-intro">
      <h1>Backpropagation Playground</h1>
      <p>Follow a prediction through the network, trace the gradients backward, and see how each weight changes.</p>
    </div>
    <div class="pg-status">
      <dl>
        <div><dt>Epoch</dt><dd>{model.epoch} <span class="limit">/ {maxEpoch}</span></dd></div>
      </dl>
      <button class="pg-btn" onclick={() => model.reset()} title="Reset Model Weights">
        <RotateCcw size={16} /> Reset
      </button>
    </div>
  </header>

  <div class="pg-workspace">
    <TrainingControls
      isTraining={model.isTraining}
      setIsTraining={(val) => {
        if (val) model.startTrainingLoop();
        else model.stopTrainingLoop();
      }}
      handlePrevStep={() => model.handlePrevStep()}
      handleStep={() => model.handleStep()}
      stepHistoryLen={model.stepHistory.length}
      learningRate={learningRate}
      setLearningRate={(val) => { learningRate = val; }}
      target={target}
      setTarget={(val) => { target = val; }}
      maxEpoch={maxEpoch}
      setMaxEpoch={(val) => { maxEpoch = val; }}
      activationType={activationType}
      setActivationType={(val) => { activationType = val; }}
      x1={x1}
      setX1={(val) => { x1 = val; }}
      x2={x2}
      setX2={(val) => { x2 = val; }}
    />
    <section class="pg-card network">
      <div class="pg-heading">
        <h2 class="pg-title"><Network size={19} /> Network</h2>
        <span class="progress">
          {#if model.step === 'idle'}
            {model.epoch ? 'Epoch complete' : 'Ready to train'}
          {:else}
            Step {model.subStep + 1} of {phaseLengths[model.step]}
          {/if}
        </span>
      </div>
      <ol class="phases" aria-label="Training phases">
        {#each phases as phase, index}
          <li aria-current={model.step === phase.id ? 'step' : undefined}>
            <span>{index + 1}</span> {phase.label}
          </li>
        {/each}
      </ol>
      <NetworkVisualization
        weights={model.weights}
        deltas={model.gradients.biases}
        neuronValues={model.neuronValues}
        activeElement={model.activeElement}
        step={model.step}
        {target}
      />
    </section>
  </div>

  <div class="lower">
    <div class="explanation">
      <MathPanel
        symbolicMath={model.symbolicMath}
        numericMath={model.numericMath}
        step={model.step}
        epoch={model.epoch}
        lastLoss={model.history.at(-1)?.loss}
        detail={model.mathDetails}
      />
      <NotationLegend {activationType} />
    </div>
    <ParameterTable weights={model.weights} biases={model.biases} activeElement={model.activeElement} />
  </div>
</article>

<style>
  .limit { font-size: .9375rem; color: var(--muted); font-weight: 550; }
  .network { display: flex; flex-direction: column; }
  .progress { color: var(--muted); font-size: .875rem; font-weight: 600; }
  .phases { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); }
  .phases li {
    display: flex; align-items: center; justify-content: center; gap: .45rem;
    color: var(--muted); background: var(--tint); font-size: .875rem;
    font-weight: 600; padding: .7rem .2rem; border-bottom: 2px solid transparent;
    text-align: center; text-wrap: balance;
  }
  .phases span {
    display: grid; place-items: center; width: 1.45rem; height: 1.45rem; flex-shrink: 0;
    border: 1px solid var(--edge); background: white; border-radius: 50%; font-size: .8125rem;
  }
  .phases li[aria-current] { border-color: var(--orange); color: var(--ink); background: #fff3e8; }
  .phases li[aria-current] span { background: var(--ink); color: white; border-color: var(--ink); }
  .lower { display: grid; grid-template-columns: minmax(0,1fr); align-items: start; gap: var(--gutter); margin-top: var(--gutter); }
  .explanation { display: grid; grid-template-columns: minmax(0,1fr); gap: var(--gutter); }
  @container (min-width: 48rem) {
    .lower { grid-template-columns: minmax(0,1fr) clamp(18rem,32cqw,22rem); }
  }
  @container (max-width: 28rem) {
    .phases li { font-size: .8125rem; flex-direction: column; justify-content: start; gap: .2rem; }
  }
</style>
