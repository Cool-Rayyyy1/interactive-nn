<script lang="ts">
  let { lossHistory }: { lossHistory: { epoch: number; loss: number }[] } = $props();

  let chartWidth = $state(300);
  const chartHeight = 172;

  let maxLoss = $derived.by(() => {
    if (lossHistory.length === 0) return 1;
    const maxVal = Math.max(...lossHistory.map(d => d.loss));
    return maxVal > 0 ? maxVal * 1.1 : 1;
  });

  const scaleX = (idx: number) => {
    if (lossHistory.length <= 1) return 40;
    return 40 + (idx / (lossHistory.length - 1)) * (chartWidth - 55);
  };

  const scaleY = (val: number) => {
    return chartHeight - 28 - (val / maxLoss) * (chartHeight - 43);
  };

  let pathD = $derived.by(() => {
    if (lossHistory.length === 0) return '';
    return lossHistory.map((d, idx) => `${idx === 0 ? 'M' : 'L'} ${scaleX(idx)} ${scaleY(d.loss)}`).join(' ');
  });
</script>

<section id="section-loss-curve">
  <h2 class="text-base font-bold tracking-wide text-[#141414]/80 mb-3">Loss (MSE)</h2>
  <div class="border border-[#141414] bg-white p-2 rounded-2xl">
    {#if lossHistory.length > 0}
      <svg bind:clientWidth={chartWidth} class="w-full" height={chartHeight} aria-label="Mean squared error over training epochs">
        <!-- Y-gridlines and ticks -->
        {#each [0, 0.25, 0.5, 0.75, 1.0] as relativeVal}
          {@const yCoord = scaleY(relativeVal * maxLoss)}
          <line x1="40" y1={yCoord} x2={chartWidth - 15} y2={yCoord} stroke="#efefef" stroke-width="1" />
          <text x="34" y={yCoord + 4} class="text-xs tabular-nums fill-[#141414]/75" text-anchor="end">
            {(relativeVal * maxLoss).toFixed(2)}
          </text>
        {/each}

        <!-- X and Y Axes -->
        <line x1="40" y1="10" x2="40" y2={chartHeight - 28} stroke="#141414" stroke-width="1.25" />
        <line x1="40" y1={chartHeight - 28} x2={chartWidth - 15} y2={chartHeight - 28} stroke="#141414" stroke-width="1.25" />

        <!-- Path line representing loss -->
        {#if pathD}
          <path d={pathD} fill="none" stroke="#141414" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        {/if}

        <text x={chartWidth - 15} y={chartHeight - 6} class="text-xs font-semibold fill-[#141414]/75" text-anchor="end">Epochs</text>
      </svg>
    {:else}
      <div class="flex items-center justify-center h-40 text-sm opacity-75">
        Awaiting first training loop...
      </div>
    {/if}
  </div>
</section>
