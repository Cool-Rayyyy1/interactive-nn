<script lang="ts">
  import { Network } from 'lucide-svelte';

  let {
    networkState,
    mode,
    selectedElement,
    onselectElement
  }: {
    networkState: any;
    mode: 'auto' | 'manual';
    selectedElement: {
      type: 'weight' | 'bias';
      layer: number;
      from?: number;
      to?: number;
      index?: number;
    } | null;
    onselectElement: (element: any | null) => void;
  } = $props();

  const rows = $derived(Math.max(1, ...(networkState?.layers ?? [])));
</script>

<div class="flex flex-1 flex-col border border-[#141414] bg-white rounded-2xl">
  <h2 class="flex flex-wrap items-center gap-2 px-4 pt-4 text-base font-bold tracking-wide text-[#141414]/85">
    <Network class="size-[1.125rem]" /> Network Architecture
  </h2>
  <svg class="w-full flex-1" style:min-height={Math.max(280, rows * 58) + 'px'} aria-label="Neural Network Diagram">
    {#if networkState}
      <!-- Pass 1: Connection Lines -->
      {#each networkState.layers as layerSize, lIdx}
        {#if lIdx < networkState.layers.length - 1}
          {#each Array.from({ length: layerSize }) as _, fromIdx}
            {#each Array.from({ length: networkState.layers[lIdx + 1] }) as _, toIdx}
              {@const weight = networkState.weights[lIdx][toIdx][fromIdx]}
              {@const absWeight = Math.min(1, Math.abs(weight))}

              <!-- Saturate/Lighten paths to increase contrast -->
              {@const color = weight > 0
                ? `hsl(25, ${30 + absWeight * 65}%, ${85 - absWeight * 35}%)`
                : `hsl(0, 0%, ${85 - absWeight * 77}%)`}

              {@const x1 = (lIdx / (networkState.layers.length - 1)) * 80 + 10}
              {@const y1 = ((fromIdx + 0.5) / layerSize) * 80 + 10}
              {@const x2 = ((lIdx + 1) / (networkState.layers.length - 1)) * 80 + 10}
              {@const y2 = ((toIdx + 0.5) / networkState.layers[lIdx + 1]) * 80 + 10}

              {@const isSelected = selectedElement?.type === 'weight' &&
                selectedElement.layer === lIdx &&
                selectedElement.from === fromIdx &&
                selectedElement.to === toIdx}

              <g>
                {#if isSelected}
                  <line
                    x1="{x1}%"
                    y1="{y1}%"
                    x2="{x2}%"
                    y2="{y2}%"
                    stroke="#F27D26"
                    stroke-width="5"
                    stroke-dasharray="3 2"
                    class="opacity-70"
                  />
                {/if}
                <line
                  x1="{x1}%"
                  y1="{y1}%"
                  x2="{x2}%"
                  y2="{y2}%"
                  stroke={isSelected ? '#F27D26' : color}
                  stroke-width={isSelected ? 2.5 : 1.5}
                  class="transition-all duration-150"
                />
              </g>
            {/each}
          {/each}
        {/if}
      {/each}

      <!-- Pass 2: Weight labels and connection hit areas. -->
      {#each networkState.layers as layerSize, lIdx}
        <g>
          <!-- Weight Labels (Hover and Selection Targets) -->
          {#if lIdx < networkState.layers.length - 1}
            {#each Array.from({ length: layerSize }) as _, fromIdx}
              {#each Array.from({ length: networkState.layers[lIdx + 1] }) as _, toIdx}
                {@const weight = networkState.weights[lIdx][toIdx][fromIdx]}
                {@const x1 = (lIdx / (networkState.layers.length - 1)) * 80 + 10}
                {@const y1 = ((fromIdx + 0.5) / layerSize) * 80 + 10}
                {@const x2 = ((lIdx + 1) / (networkState.layers.length - 1)) * 80 + 10}
                {@const y2 = ((toIdx + 0.5) / networkState.layers[lIdx + 1]) * 80 + 10}

                {@const isWeightSelected = selectedElement?.type === 'weight' &&
                  selectedElement.layer === lIdx &&
                  selectedElement.from === fromIdx &&
                  selectedElement.to === toIdx}

                <!-- svelte-ignore a11y_click_events_have_key_events -->
                <!-- svelte-ignore a11y_no_static_element_interactions -->
                <g
                  class="weight-target"
                  onclick={() => {
                    if (mode === 'manual') {
                      onselectElement({
                        type: 'weight',
                        layer: lIdx,
                        from: fromIdx,
                        to: toIdx
                      });
                    }
                  }}
                >
                  <!-- Thick element helper for user hover trigger -->
                  <line
                    x1="{x1}%"
                    y1="{y1}%"
                    x2="{x2}%"
                    y2="{y2}%"
                    stroke="rgba(0,0,0,0)"
                    stroke-width="16"
                    class={mode === 'manual' ? 'cursor-pointer' : 'cursor-crosshair'}
                    pointer-events="stroke"
                  />
                  <g class="weight-value pointer-events-none" class:selected={isWeightSelected}>
                    <rect
                      x="{(x1 + x2) / 2}%"
                      y="{(y1 + y2) / 2}%"
                      width="52"
                      height="22"
                      fill={isWeightSelected ? '#F27D26' : 'white'}
                      fill-opacity="0.95"
                      stroke={isWeightSelected ? '#F27D26' : (mode === 'manual' ? '#F27D26' : '#141414')}
                      stroke-width={isWeightSelected ? "2" : (mode === 'manual' ? "1" : "0.75")}
                      stroke-dasharray={mode === 'manual' && !isWeightSelected ? '3 1' : 'none'}
                      rx="3.5"
                      transform="translate(-26, -11)"
                    />
                    <text
                      x="{(x1 + x2) / 2}%"
                      y="{(y1 + y2) / 2}%"
                      dy="0"
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="text-[13px] font-bold tabular-nums fill-[#141414]"
                    >
                      {weight.toFixed(2)}
                    </text>
                  </g>
                </g>
              {/each}
            {/each}
          {/if}
        </g>
      {/each}

      <!-- Pass 3: Keep neurons above the line hit areas for manual bias selection. -->
      {#each networkState.layers as layerSize, lIdx}
        {#each Array.from({ length: layerSize }) as _, nIdx}
          {@const x = (lIdx / (networkState.layers.length - 1)) * 80 + 10}
          {@const y = ((nIdx + 0.5) / layerSize) * 80 + 10}
          {@const bias = lIdx > 0 ? networkState.biases[lIdx - 1][nIdx] : 0}
          {@const isOutput = lIdx === networkState.layers.length - 1}
          {@const biasColor = bias > 0 ? '#F27D26' : '#141414'}
          {@const biasOpacity = Math.min(1, Math.abs(bias) * 2)}

          {@const isBiasSelected = selectedElement?.type === 'bias' &&
            selectedElement.layer === lIdx - 1 &&
            selectedElement.index === nIdx}

          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <g
            onclick={() => {
              if (mode === 'manual' && lIdx > 0) {
                onselectElement({
                  type: 'bias',
                  layer: lIdx - 1,
                  index: nIdx
                });
              }
            }}
            class={mode === 'manual' && lIdx > 0 ? 'cursor-pointer' : ''}
          >
            <!-- Pulse glowing highlight for selected bias -->
            {#if isBiasSelected}
              <circle
                cx="{x}%"
                cy="{y}%"
                r="16"
                fill="none"
                stroke="#F27D26"
                stroke-width="2"
                class="animate-ping [animation-duration:1.5s]"
              />
            {/if}
            <circle
              cx="{x}%"
              cy="{y}%"
              r="13"
              fill="white"
              stroke={isBiasSelected ? '#F27D26' : '#141414'}
              stroke-width={isBiasSelected ? '2.5' : '2'}
            />
            {#if lIdx > 0}
              <circle
                cx="{x}%"
                cy="{y}%"
                r={isOutput ? 11 : 6}
                fill={biasColor}
                fill-opacity={isOutput ? 0.25 * biasOpacity : biasOpacity}
              />
            {/if}
            <text
              x="{x}%"
              y="{y}%"
              dominant-baseline="central"
              text-anchor="middle"
              class="text-sm pointer-events-none font-bold fill-[#141414]"
            >
              {lIdx === 0 ? (nIdx === 0 ? 'X' : 'Y') : isOutput ? (nIdx === 0 ? 'A' : 'B') : ''}
            </text>
          </g>
        {/each}
      {/each}

      {#each networkState.layers as layerSize, lIdx}
        <g>
          <!-- Bias Labels -->
          {#if lIdx > 0}
            {#each Array.from({ length: layerSize }) as _, nIdx}
              {@const x = (lIdx / (networkState.layers.length - 1)) * 80 + 10}
              {@const y = ((nIdx + 0.5) / layerSize) * 80 + 10}
              {@const bias = networkState.biases[lIdx - 1][nIdx]}

              {@const isBiasSelected = selectedElement?.type === 'bias' &&
                selectedElement.layer === lIdx - 1 &&
                selectedElement.index === nIdx}

              <text
                x="{x}%"
                y="{y}%"
                dy="-19"
                text-anchor="middle"
                class="pointer-events-none text-[13px] font-bold tabular-nums {
                  isBiasSelected ? 'fill-[#141414]' : 'fill-[#ae4e0a]'
                }"
                paint-order="stroke" stroke="white" stroke-width="3"
              >
                {bias.toFixed(2)}
              </text>
            {/each}
          {/if}
        </g>
      {/each}
    {/if}
  </svg>
</div>

<style>
  /* Several connections can share a midpoint. Keep only one value visible there. */
  .weight-value { opacity: 0; }
  .weight-target:hover .weight-value,
  svg:not(:has(.weight-target:hover)) .weight-value.selected { opacity: 1; }
</style>
