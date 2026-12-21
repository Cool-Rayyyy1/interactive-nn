<script lang="ts">
  import '$lib/components/playground.css';
  import { Calculator, BookOpen, ChartSpline, ChevronLeft, ChevronRight, Play, SlidersHorizontal, Square, RotateCcw, TrendingDown } from 'lucide-svelte';
  import katex from 'katex';
  import 'katex/dist/katex.min.css';
  import MathPlot from '$lib/components/derivative/MathPlot.svelte';
  import { evaluateFunction, getDerivativeExpr, findLocalMinima } from '$lib/math/derivative-math';

  const PRESETS = [
    { name: 'Quadratic', expr: 'x^2', startX: -1.5, range: [-1.8, 1.8] as [number, number] },
    { name: 'Cubic', expr: '0.2x^3 - x', startX: -2.5, range: [-3, 3] as [number, number] },
    { name: 'Cosine', expr: '2 * cos(x)', startX: -1.5, range: [-4.5, 4.5] as [number, number] },
    { name: 'Valley', expr: '0.1x^4 - x^2 + 2', startX: -2.8, range: [-3.3, 3.3] as [number, number] },
  ];

  // Helper inside Svelte to render KaTeX securely
  function renderMath(math: string, displayMode = false) {
    try {
      return katex.renderToString(math, { displayMode, throwOnError: false });
    } catch (e) {
      return math;
    }
  }

  // State
  let expression = $state(PRESETS[0].expr);
  let currentX = $state(PRESETS[0].startX);
  let learningRate = $state(0.1);
  let decayRate = $state(0.9);
  let useDecay = $state(false);
  let history = $state<{ x: number; y: number; iteration: number; loss: number; rate: number }[]>([]);
  let iteration = $state(0);
  let isOptimizing = $state(false);

  // Derived Values
  let activePreset = $derived(
    PRESETS.find(p => p.expr === expression) || PRESETS[0]
  );

  let derivativeExpr = $derived(getDerivativeExpr(expression));

  let xRange = $derived(activePreset.range);

  let localMinima = $derived(findLocalMinima(expression, xRange[0], xRange[1]));

  let targetY = $derived.by(() => {
    if (localMinima.length === 0) return 0;
    return Math.min(...localMinima.map(m => m.y));
  });

  let yAtX = $derived(evaluateFunction(expression, currentX));
  let currentLoss = $derived(yAtX);
  let lossGradient = $derived(evaluateFunction(derivativeExpr, currentX));
  let nextX = $derived(currentX - learningRate * lossGradient);

  const outside = $derived(nextX < xRange[0] || nextX > xRange[1]);
  const formatRate = (rate: number) => rate < .001 ? rate.toPrecision(2) : rate.toFixed(3);
  const notation = [
    ['\\theta', 'The parameter we adjust'],
    ['L(\\theta)', 'Loss at the current parameter'],
    ['\\eta', 'Learning rate, which sets the step size'],
    ['dL', 'A small change in loss'],
    ['d\\theta', 'A small change in the parameter'],
    ['dL/d\\theta', 'Slope of the loss curve at θ']
  ];

  // Standard substitutions for Parameter (θ) representations in LaTeX
  let latexExpression = $derived.by(() => {
    return expression
      .replace(/x/g, '\\theta')
      .replace(/\*/g, ' \\cdot ')
      .replace(/sin/g, '\\sin')
      .replace(/cos/g, '\\cos')
      .replace(/tan/g, '\\tan')
      .replace(/e\^/g, 'e^{')
      .replace(/(\^)(\w+)/g, '^{$2}')
      .replace(/(\^)\(([^)]+)\)/g, '^{$2}');
  });

  let latexDerivative = $derived.by(() => {
    if (!derivativeExpr) return '';
    return derivativeExpr
      .replace(/x/g, '\\theta')
      .replace(/\*/g, ' \\cdot ')
      .replace(/sin/g, '\\sin')
      .replace(/cos/g, '\\cos')
      .replace(/tan/g, '\\tan')
      .replace(/e\^/g, 'e^{')
      .replace(/(\^)(\w+)/g, '^{$2}')
      .replace(/(\^)\(([^)]+)\)/g, '^{$2}');
  });

  // Actions
  function resetOptimization() {
    learningRate = 0.1;
    iteration = 0;
    history = [];
    isOptimizing = false;
  }

  function stepBack() {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    history = history.slice(0, -1);
    currentX = last.x;
    iteration = last.iteration;
    learningRate = last.rate;
    isOptimizing = false;
  }

  function handlePreset(preset: typeof PRESETS[0]) {
    expression = preset.expr;
    currentX = preset.startX;
    resetOptimization();
  }

  function takeStep() {
    if (outside) {
      isOptimizing = false;
      return;
    }
    const stepX = nextX;

    // Save previous state to history
    history = [...history, { x: currentX, y: yAtX, iteration, loss: currentLoss, rate: learningRate }];
    currentX = stepX;
    iteration += 1;

    if (useDecay) {
      learningRate = learningRate * decayRate;
    }

    // Stop when another step would leave the plot or have a negligible effect.
    if (Math.abs(lossGradient) < 0.0001 || Math.abs(nextX - currentX) < 1e-8 || outside) {
      isOptimizing = false;
    }
  }

  // Interval timer for Svelte Auto Stepping
  $effect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isOptimizing) {
      timer = setInterval(takeStep, 200);
    }
    return () => clearInterval(timer);
  });

  // Calculate coordinates for historical line graph
  let lossHistoryData = $derived.by(() => {
    const data = history.map(h => ({ name: h.iteration, loss: h.loss }));
    if (iteration > 0 || data.length === 0) {
      data.push({ name: iteration, loss: currentLoss });
    }
    return data;
  });

  let historyPoints = $derived.by(() => {
    if (lossHistoryData.length === 0) return '';
    const losses = lossHistoryData.map(d => d.loss);
    const minLoss = Math.min(...losses);
    const maxLoss = Math.max(...losses);
    const lossRange = Math.max(0.001, maxLoss - minLoss);

    const chartW = 270;
    const chartH = 80;

    return lossHistoryData.map((d, i) => {
      const x = lossHistoryData.length > 1 ? (i / (lossHistoryData.length - 1)) * chartW : chartW / 2;
      const y = chartH - ((d.loss - minLoss) / lossRange) * (chartH - 20) - 10;
      return `${x},${y}`;
    }).join(' ');
  });
</script>

<svelte:head>
  <title>Derivative Playground | Interactive NN</title>
</svelte:head>

<article class="nn-playground">
  <header class="pg-header">
    <div class="pg-intro">
      <h1>Derivative Playground</h1>
      <p>Choose a loss curve and move θ to see how the slope guides the next step.</p>
    </div>
    <div class="pg-status">
      <dl>
        <div><dt>Iteration</dt><dd>{iteration}</dd></div>
        <div><dt>Loss L(θ)</dt><dd class="pg-accent">{currentLoss.toFixed(4)}</dd></div>
      </dl>
      <button class="pg-btn" onclick={() => handlePreset(activePreset)}><RotateCcw size={16} /> Reset</button>
    </div>
  </header>

  <div class="pg-workspace">
    <section class="pg-card controls">
      <div class="pg-heading"><h2 class="pg-title"><SlidersHorizontal size={18} /> Optimization controls</h2></div>
      <div class="settings">
        <div class="pg-actions">
          <button class="pg-btn primary" disabled={outside && !isOptimizing} onclick={() => isOptimizing = !isOptimizing}>
            {#if isOptimizing}<Square size={15} /> Stop{:else}<Play size={16} /> Auto Step{/if}
          </button>
          <button class="pg-btn" onclick={stepBack} disabled={isOptimizing || !history.length} aria-label="Step Back" title="Step Back">
            <ChevronLeft size={19} />
          </button>
          <button class="pg-btn" onclick={takeStep} disabled={isOptimizing || outside} aria-label="Step Forward" title="Step Forward">
            Step <ChevronRight size={17} />
          </button>
        </div>
        <div class="presets" role="group" aria-label="Loss function">
          {#each PRESETS as preset}
            <button class="pg-btn" aria-pressed={activePreset === preset} onclick={() => handlePreset(preset)}>{preset.name}</button>
          {/each}
        </div>
        <div class="pg-field">
          <div class="pg-label">
            <label for="loss-parameter">Input parameter θ</label>
            <output for="loss-parameter">{currentX.toFixed(3)}</output>
          </div>
          <input id="loss-parameter" type="range" min={xRange[0]} max={xRange[1]} step="0.01"
            bind:value={currentX} oninput={resetOptimization} aria-describedby="parameter-reading" />
          <p id="parameter-reading">
            {#if outside}
              The next step would move θ outside the slider range. Move θ or step back to explore another slope.
            {:else if Math.abs(lossGradient) < .0001}
              The tangent is nearly horizontal. The gradient is close to zero.
            {:else}
              The slope is <strong>{lossGradient.toFixed(3)}</strong>.
              A small {lossGradient < 0 ? 'increase' : 'decrease'} in θ lowers the loss here.
            {/if}
          </p>
        </div>
        <div class="rate">
          <div class="pg-label">Learning rate (η) <strong class="pg-accent">{formatRate(learningRate)}</strong></div>
          <label class="decay"><input type="checkbox" bind:checked={useDecay} /> Learning rate decay</label>
          {#if useDecay}
            <div class="pg-field">
              <div class="pg-label"><label for="decay">Decay factor (γ)</label><output for="decay">{decayRate.toFixed(2)}</output></div>
              <input id="decay" type="range" min="0.5" max="0.99" step="0.01" bind:value={decayRate} />
            </div>
          {/if}
        </div>
      </div>
    </section>

    <section class="pg-card graph">
      <div class="pg-heading">
        <h2 class="pg-title"><ChartSpline size={19} /> Loss curve</h2>
        <span class="minimum">Local minimum ≈ {targetY.toFixed(3)}</span>
      </div>
      <div class="plot-area">
        <MathPlot {expression} {currentX} {learningRate} gradient={lossGradient} {history} minima={localMinima} {xRange} />
      </div>
      <div class="legend" class:negative={lossGradient < 0}>
        <span><i class="tangent"></i> Tangent</span>
        <span><i class="arrow gradient"></i> Gradient</span>
        <span><i class="arrow update"></i> Update</span>
        <span><i class="ring"></i> Local minimum</span>
      </div>
    </section>
  </div>

  <section class="pg-card calculations">
    <div class="pg-heading"><h2 class="pg-title"><Calculator size={19} /> One step of gradient descent</h2></div>
    <div class="metrics">
      <div>
        <h3>Loss function</h3>
        <div class="equation">{@html renderMath(`L(\\theta) = ${latexExpression}`)}</div>
        <strong>L(θ) ≈ {currentLoss.toFixed(4)}</strong>
      </div>
      <div>
        <h3>Derivative</h3>
        <div class="equation">{@html renderMath(`L'(\\theta) = ${latexDerivative}`)}</div>
        <strong>L′(θ) ≈ {lossGradient.toFixed(4)}</strong>
      </div>
      <div>
        <h3>Update rule</h3>
        <div class="equation">{@html renderMath('\\theta_{\\text{next}} = \\theta - \\eta \\cdot \\frac{dL}{d\\theta}')}</div>
        <strong>{currentX.toFixed(3)} − {formatRate(learningRate)} × ({lossGradient.toFixed(3)}) ≈ {nextX.toFixed(3)}</strong>
      </div>
    </div>
  </section>

  <div class="lower">
    <section class="pg-card guide">
      <div class="pg-heading"><h2 class="pg-title"><BookOpen size={18} /> Notation guide</h2></div>
      <dl>
        {#each notation as [symbol, meaning]}
          <div><dt>{@html renderMath(symbol)}</dt><dd>{meaning}</dd></div>
        {/each}
      </dl>
    </section>
    <section class="pg-card">
      <div class="pg-heading"><h2 class="pg-title"><TrendingDown size={19} /> Loss history</h2></div>
      <div class="history">
        {#if history.length}
          <svg viewBox="-3 0 276 80" role="img" aria-label="Loss over {iteration} steps">
            <polyline points={historyPoints} stroke="#a64409" fill="none" stroke-width="2.5" vector-effect="non-scaling-stroke" />
          </svg>
          <div><span>Start {history[0].loss.toFixed(4)}</span><span>Now {currentLoss.toFixed(4)}</span></div>
        {:else}
          <p>Choose <strong>Step</strong> or <strong>Auto Step</strong> to see how the loss changes over time.</p>
        {/if}
      </div>
    </section>
  </div>
</article>

<style>
  .pg-status dl, .legend, .legend span, .decay { display: flex; align-items: center; gap: .5rem; }
  .pg-status dl { gap: 1rem; }
  .pg-status div:last-child { min-width: 5.3rem; }
  .settings, .rate, .presets, .guide dl { display: grid; gap: 1.05rem; }
  .settings, .guide dl, .history { padding: var(--gutter); }
  .pg-actions .pg-btn { padding-inline: .48rem; gap: .22rem; }
  .presets { grid-template-columns: repeat(2, minmax(0,1fr)); gap: .5rem; }
  .presets .pg-btn { padding: .4rem; min-height: 2.35rem; }
  .controls, .graph { display: flex; flex-direction: column; }
  .settings { flex: 1; align-content: space-between; }
  .rate { gap: .7rem; border-top: 1px solid #dddfe3; padding-top: .8rem; }
  .decay { cursor: pointer; font-weight: 500; }
  .decay input { accent-color: var(--ink); width: 1.05rem; height: 1.05rem; }
  .minimum, .legend, p, dd, .history { font-size: .9rem; color: var(--muted); }
  p strong { color: var(--ink); }
  #parameter-reading { min-height: 4.35em; }
  .plot-area { position: relative; flex: 1; min-height: clamp(19rem, 32cqw, 27rem); }
  .legend { justify-content: center; flex-wrap: wrap; gap: .5rem 1.15rem; padding: .65rem var(--gutter) 1rem; }
  .legend span { white-space: nowrap; }
  .tangent, .arrow { width: 1.35rem; border-top: 2px dashed #64748b; }
  .arrow { position: relative; border-top: 3px solid; }
  .arrow::after { content: ''; position: absolute; right: 0; top: -5.5px; border: 4px solid transparent; border-right: 0; border-left: 6px solid currentColor; }
  .gradient { color: #d96311; transform: rotate(-25deg); }
  .update { color: #087d71; transform: rotate(155deg); }
  .negative .gradient { transform: rotate(205deg); }
  .negative .update { transform: rotate(25deg); }
  .ring { width: .75rem; height: .75rem; border: 2px solid #087d71; border-radius: 50%; }
  .calculations, .lower { margin-top: var(--gutter); }
  .metrics, .lower { display: grid; grid-template-columns: minmax(0,1fr); }
  .metrics > div { padding: var(--gutter); min-width: 0; }
  .metrics > div + div { border-top: 1px solid #dddfe3; }
  .metrics h3 { font-weight: 650; }
  .equation { display: flex; align-items: center; font-size: 1rem; min-height: 3.6rem; overflow-x: auto; padding-block: .45rem; }
  .equation :global(.katex) { white-space: normal; }
  .metrics strong { color: var(--accent); font-size: 1rem; font-weight: 650; }
  .lower { gap: var(--gutter); }
  .guide { container-type: inline-size; }
  .guide dl { gap: .6rem 1rem; }
  .guide dl div { display: flex; gap: .65rem; align-items: center; }
  dt { font-size: .97rem; }
  .guide dt { min-width: 3.5rem; padding: .35rem; background: var(--tint); border-radius: .4rem; text-align: center; }
  .history svg { max-height: 8.5rem; width: 100%; }
  .history div { display: flex; gap: .6rem; flex-wrap: wrap; justify-content: space-between; margin-top: .6rem; }
  @container (min-width: 31rem) {
    .guide dl { grid-template-columns: repeat(2,minmax(0,1fr)); }
  }
  @container (min-width: 46rem) {
    .metrics { grid-template-columns: 1fr 1fr 1.35fr; }
    .metrics > div + div { border-left: 1px solid #dddfe3; border-top: 0; }
    .lower { grid-template-columns: minmax(0,1.8fr) minmax(0,1fr); }
  }
</style>
