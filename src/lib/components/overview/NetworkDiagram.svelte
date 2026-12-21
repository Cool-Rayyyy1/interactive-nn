<script lang="ts">
  import type { ONeuron, Layer2Neuron } from '$lib/types';

  interface Props {
    neurons: ONeuron[];
    bias: number;
    outputActivation: string;
    layerCount?: number;
    layer2Neurons?: Layer2Neuron[];
    bias2?: number;
  }

  let {
    neurons = [],
    bias = 0,
    outputActivation = "tanh",
    layerCount = 1,
    layer2Neurons = [],
    bias2 = 0
  }: Props = $props();

  let neuronCount = $derived(neurons.length);
  let layer2NeuronCount = $derived(layer2Neurons.length);
  const twoLayers = $derived(layerCount === 2);
  const inputX = $derived(twoLayers ? 60 : 80);
  const hiddenX = $derived(twoLayers ? 210 : 260);
  const inputY = $derived(twoLayers ? [65, 135, 200] : [60, 130, 200]);
  const wireEnd = $derived(hiddenX - 24);

  // Calculate corresponding relative Y positions for hidden layer neurons
  const getNeuronY = (idx: number, total: number) => {
    if (total === 1) return 130;
    if (total === 2) return idx === 0 ? 80 : 180;
    return 50 + idx * 80;
  };
</script>

<div class="flex h-full w-full flex-col bg-white select-none">
  <div class="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b-2 border-black/30 pb-2">
    <h4 class="text-base leading-snug font-extrabold text-[#141414] tracking-wide">
      Network Architecture Diagram
    </h4>
    <span class="text-[0.8125rem] font-medium text-[#141414]/70">
      {#if twoLayers}
        L1: {neuronCount} {neuronCount === 1 ? "Node" : "Nodes"} | L2: {layer2NeuronCount} {layer2NeuronCount === 1 ? "Node" : "Nodes"}
      {:else}
        Layer h: {neuronCount} {neuronCount === 1 ? "Node" : "Nodes"} | bias b
      {/if}
    </span>
  </div>

  <div class="relative flex-1 min-h-[clamp(11rem,44cqw,20rem)] border border-dashed border-[#141414]/30 bg-[#E4E3E0]/25">
    <svg
      viewBox={twoLayers ? "24 0 610 286" : "40 0 595 260"}
      class="absolute inset-0 m-auto h-full w-full max-h-[360px]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <!-- Standard Ink Black marker -->
        <marker
          id="arrow-ink"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#141414" />
        </marker>
        <!-- Vibrant safety orange marker -->
        <marker
          id="arrow-accent"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#F27D26" />
        </marker>
      </defs>

      {#snippet weightLabel(x: number, y: number, value: number, width: number, color = "#ae4e0a")}
        <rect x={x - width / 2} y={y - 10.5} {width} height="21" fill="#fff" stroke="#141414" />
        <text {x} {y} fill={color} font-size="14" font-weight="600" text-anchor="middle" dominant-baseline="central">
          {value >= 0 ? "+" + value.toFixed(1) : value.toFixed(1)}
        </text>
      {/snippet}

      {#snippet hiddenNode(x: number, y: number, name: string, activation: string, fill: string)}
        <circle cx={x} cy={y} r="23" {fill} stroke="#141414" stroke-width="2" />
        <text {x} y={y - 2} fill="#141414" font-size="14" font-weight="bold" text-anchor="middle">
          {name}
        </text>
        <text {x} y={y + 11} fill="#ae4e0a" font-size={activation === "sigmoid" ? 9 : 12} font-weight="bold" text-anchor="middle">
          {activation}
        </text>
      {/snippet}

      <!-- Draw connections before the labels so crossing wires never obscure a number. -->
      {#each neurons as _, idx}
        {@const ny = getNeuronY(idx, neuronCount)}
        {#each inputY as y, i}
          <line x1={inputX} y1={y} x2={wireEnd} y2={ny + (i - 1) * 6}
            stroke="#141414" stroke-width={i === 2 ? 1 : 1.5}
            stroke-dasharray={i === 2 ? "3, 1.5" : undefined} marker-end="url(#arrow-ink)" />
        {/each}
      {/each}

      {#if twoLayers}
        {#each layer2Neurons as _, idx2}
          {@const ny2 = getNeuronY(idx2, layer2NeuronCount)}
          {#each neurons as _, idx1}
            <line x1={hiddenX} y1={getNeuronY(idx1, neuronCount)} x2="356" y2={ny2}
              stroke="#141414" stroke-width="1.2" opacity="0.85" marker-end="url(#arrow-ink)" />
          {/each}
          <line x1={hiddenX} y1="255" x2="356" y2={ny2 + 6}
            stroke="#141414" stroke-dasharray="3, 1.5" stroke-width="1" marker-end="url(#arrow-ink)" />
        {/each}
      {/if}

      {#each inputY as y, i}
        <circle cx={inputX} cy={y} r="19" fill={i === 2 ? "#E4E3E0" : "#fff"} stroke="#141414" stroke-width="2" />
        <text x={inputX} {y} fill="#141414" font-size="18" font-weight="bold" text-anchor="middle" dominant-baseline="central">
          {i === 0 ? "x₁" : i === 1 ? "x₂" : twoLayers ? "b₁" : "b"}
        </text>
      {/each}
      {@render weightLabel(inputX + 44, inputY[2], bias, 40)}

      {#each neurons as neu, idx}
        {@const ny = getNeuronY(idx, neuronCount)}
        {#each [neu.w1, neu.w2] as value, i}
          {@const x = i === 0 ? inputX + (twoLayers ? 46 : 56) : hiddenX - (twoLayers ? 55 : 71)}
          {@const t = (x - inputX) / (wireEnd - inputX)}
          {@const y = inputY[i] + (ny + (i - 1) * 6 - inputY[i]) * t}
          {@render weightLabel(x, y, value, 46, i === 0 ? "#141414" : "#ae4e0a")}
        {/each}
        {@render hiddenNode(hiddenX, ny, (twoLayers ? "h₁_" : "h_") + (idx + 1), neu.act, "#E4E3E0")}
      {/each}

      {#if twoLayers}
        <circle cx={hiddenX} cy="255" r="17" fill="#E4E3E0" stroke="#141414" stroke-width="2" />
        <text x={hiddenX} y="255" fill="#141414" font-size="16" font-weight="bold" text-anchor="middle" dominant-baseline="central">b₂</text>
        {@render weightLabel(hiddenX + 42, 255, bias2, 40)}

        {#each layer2Neurons as neu2, idx2}
          {@const ny2 = getNeuronY(idx2, layer2NeuronCount)}
          {#each neurons as _, idx1}
            {@const ny1 = getNeuronY(idx1, neuronCount)}
            {@const weight = [neu2.v1, neu2.v2, neu2.v3][idx1]}
            {@const x = hiddenX + 84 + (idx1 - (neuronCount - 1) / 2) * 40}
            {@const t = (x - hiddenX) / (356 - hiddenX)}
            {@render weightLabel(x, ny1 + (ny2 - ny1) * t, weight, 38)}
          {/each}
          {@render hiddenNode(380, ny2, "h₂_" + (idx2 + 1), neu2.act, "#fff")}
        {/each}

        <!-- LAYER 2 TO FINAL OUTPUT ACTIVATIONS -->
        {#if layer2NeuronCount > 1}
          <!-- Connect layer 2 to Summation -->
          {#each layer2Neurons.slice(0, layer2NeuronCount) as _, idx}
            {@const ny2 = getNeuronY(idx, layer2NeuronCount)}
            <line
              x1="404"
              y1={ny2}
              x2="455"
              y2="130"
              stroke="#F27D26"
              stroke-width="1.5"
              marker-end="url(#arrow-accent)"
            />
          {/each}
          
          <!-- Summation node -->
          <circle cx="470" cy="130" r="15" fill="#FFFFFF" stroke="#141414" stroke-width="2" />
          <text x="470" y="134.5" fill="#141414" font-size="17" font-weight="bold" text-anchor="middle">
            ∑
          </text>

          <!-- Summation to final activation -->
          <line
            x1="485"
            y1="130"
            x2="506"
            y2="130"
            stroke="#F27D26"
            stroke-width="1.5"
            marker-end="url(#arrow-accent)"
          />

          <!-- Combiner activation box -->
          <rect
            x="510"
            y="110"
            width="60"
            height="40"
            fill="#E4E3E0"
            stroke="#141414"
            stroke-width="2"
          />
          <text x="540" y="125" fill="#141414" font-size="10.5" font-weight="bold" text-anchor="middle">
            COMB(G)
          </text>
          <text x="540" y="139" fill="#ae4e0a" font-size="13" font-weight="bold" text-anchor="middle" >
            {outputActivation}
          </text>

          <!-- Activator box to final output -->
          <line
            x1="570"
            y1="130"
            x2="582"
            y2="130"
            stroke="#141414"
            stroke-width="1.5"
            marker-end="url(#arrow-ink)"
          />
        {:else}
          <!-- Single layer 2 node maps directly to output y via activation box -->
          <line
            x1="404"
            y1="130"
            x2="470"
            y2="130"
            stroke="#F27D26"
            stroke-width="1.5"
            marker-end="url(#arrow-accent)"
          />

          <!-- Combiner activation box -->
          <rect
            x="475"
            y="108"
            width="95"
            height="44"
            fill="#E4E3E0"
            stroke="#141414"
            stroke-width="2"
          />
          <text x="522.5" y="124" fill="#141414" font-size="10.5" font-weight="bold" text-anchor="middle">
            OUTPUT ACT(G)
          </text>
          <text x="522.5" y="140" fill="#ae4e0a" font-size="15" font-weight="bold" text-anchor="middle" >
            {outputActivation}
          </text>

          <line
            x1="570"
            y1="130"
            x2="582"
            y2="130"
            stroke="#141414"
            stroke-width="1.5"
            marker-end="url(#arrow-ink)"
          />
        {/if}
      {:else}
        <!-- HIDDEN TO OUTPUT LAYER INTEGRATIONS -->
        {#if neuronCount > 1}
          {#each neurons as _, idx}
            {@const ny = getNeuronY(idx, neuronCount)}
            <line
              x1="284"
              y1={ny}
              x2="400"
              y2="130"
              stroke="#F27D26"
              stroke-width="1.5"
              marker-end="url(#arrow-accent)"
            />
          {/each}

          <circle cx="420" cy="130" r="18" fill="#FFFFFF" stroke="#141414" stroke-width="2" />
          <text x="420" y="135" fill="#141414" font-size="19" font-weight="bold" text-anchor="middle">
            ∑
          </text>

          <line
            x1="438"
            y1="130"
            x2="482"
            y2="130"
            stroke="#F27D26"
            stroke-width="1.5"
            marker-end="url(#arrow-accent)"
          />

          <rect
            x="490"
            y="108"
            width="64"
            height="44"
            fill="#E4E3E0"
            stroke="#141414"
            stroke-width="2"
          />
          <text x="522" y="126" fill="#141414" font-size="12" font-weight="bold" text-anchor="middle">
            ACT (G)
          </text>
          <text x="522" y="140" fill="#ae4e0a" font-size="14" font-weight="bold" text-anchor="middle" >
            {outputActivation}
          </text>

          <line
            x1="554"
            y1="130"
            x2="572"
            y2="130"
            stroke="#141414"
            stroke-width="1.5"
            marker-end="url(#arrow-ink)"
          />
        {:else}
          <line
            x1="284"
            y1="130"
            x2="407"
            y2="130"
            stroke="#F27D26"
            stroke-width="1.5"
            marker-end="url(#arrow-accent)"
          />

          <rect
            x="410"
            y="108"
            width="140"
            height="44"
            fill="#E4E3E0"
            stroke="#141414"
            stroke-width="2"
          />
          <text x="480" y="124" fill="#141414" font-size="12" font-weight="bold" text-anchor="middle">
            PERCEPTRON ACT(F)
          </text>
          <text x="480" y="140" fill="#ae4e0a" font-size="15" font-weight="bold" text-anchor="middle" >
            {neurons[0]?.act || "sign"}
          </text>

          <line
            x1="550"
            y1="130"
            x2="572"
            y2="130"
            stroke="#141414"
            stroke-width="1.5"
            marker-end="url(#arrow-ink)"
          />
        {/if}
      {/if}

      <!-- FINAL OUTPUT NODE -->
      <circle cx="600" cy="130" r="18" fill="#F27D26" stroke="#141414" stroke-width="2.5" />
      <text x="600" y="135" fill="#141414" font-size="17" font-weight="bold" text-anchor="middle">
        y
      </text>
    </svg>
  </div>
</div>
