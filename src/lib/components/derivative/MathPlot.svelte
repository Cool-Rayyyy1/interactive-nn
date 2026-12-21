<script lang="ts">
  import { evaluateFunction, type Point } from '$lib/math/derivative-math';

  interface Props {
    expression: string;
    currentX: number;
    learningRate: number;
    gradient: number;
    history: Point[];
    minima: Point[];
    xRange: [number, number];
  }

  let { expression, currentX, learningRate, gradient, history, minima, xRange }: Props = $props();
  const id = $props.id();
  let width = $state(640);
  let height = $state(360);

  // Resizing or moving the slider only changes the projection of the sampled curve.
  const samples = $derived.by(() => {
    const [start, end] = xRange;
    return Array.from({ length: 201 }, (_, i) => {
      const x = start + ((end - start) * i) / 200;
      return { x, y: evaluateFunction(expression, x) };
    });
  });
  const losses = $derived(samples.map(p => p.y));
  const minimum = $derived(Math.min(...losses, 0));
  const maximum = $derived(Math.max(...losses, 0));
  const minimumLoss = $derived(minima.length ? Math.min(...minima.map(p => p.y)) : null);
  const loss = $derived(evaluateFunction(expression, currentX));
  const nextX = $derived(currentX - learningRate * gradient);
  // On the tangent the vertical change is the derivative times the actual parameter step.
  const nextTangentY = $derived(loss + gradient * (nextX - currentX));

  const left = 40;
  const right = $derived(Math.max(left + 1, width - 26));
  const top = 29;
  const bottom = $derived(Math.max(top + 1, height - 33));
  const xMin = $derived(Math.min(xRange[0], currentX, nextX));
  const xMax = $derived(Math.max(xRange[1], currentX, nextX));
  const yPadding = $derived(Math.max(0.1, (maximum - minimum) * 0.12));
  const yMin = $derived(Math.min(minimum, nextTangentY) - yPadding);
  const yMax = $derived(Math.max(maximum, loss) + yPadding);
  const scaleX = $derived((right - left) / (xMax - xMin));
  const scaleY = $derived((bottom - top) / (yMax - yMin));
  const x = (value: number) => left + (value - xMin) * scaleX;
  const y = (value: number) => bottom - (value - yMin) * scaleY;
  const curve = $derived(samples.map(p => `${x(p.x)},${y(p.y)}`).join(' '));

  function ticks(min: number, max: number, pixels: number, spacing: number) {
    const step = (max - min) / Math.max(2, Math.floor(pixels / spacing));
    const decade = 10 ** Math.floor(Math.log10(step));
    const interval = ([1, 2, 2.5, 5, 10].find(k => k * decade >= step) ?? 10) * decade;
    const values: number[] = [];
    for (let i = Math.ceil(min / interval); i <= Math.floor(max / interval); i++) {
      values.push(Number((i * interval).toFixed(5)));
    }
    return values;
  }
  const horizontalTicks = $derived(ticks(xMin, xMax, right - left, 53));
  const verticalTicks = $derived(ticks(yMin, yMax, bottom - top, 40));

  const tangent = (value: number) => loss + gradient * (value - currentX);
  const px = $derived(x(currentX));
  const py = $derived(y(loss));
  const stepX = $derived(x(nextX));
  const stepY = $derived(y(nextTangentY));
  const stepLength = $derived(Math.hypot(stepX - px, stepY - py));
  // The orange arrow encodes direction only. Keep its head inside the visible plot.
  const uphill = $derived.by(() => {
    if (gradient === 0) return { x: px, y: py };
    const dx = Math.sign(gradient) * scaleX;
    const dy = -Math.abs(gradient) * scaleY;
    const factor = Math.min(
      47 / Math.hypot(dx, dy),
      (dx > 0 ? right + 16 - px : px - left + 16) / Math.abs(dx),
      (py - top + 6) / Math.abs(dy)
    );
    return { x: px + factor * dx, y: py + factor * dy };
  });
</script>

<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
  <svg width="100%" height="100%" role="img"
    aria-label="Loss curve at θ = {currentX.toFixed(3)}. Loss {loss.toFixed(3)}, tangent slope {gradient.toFixed(3)}, next θ = {nextX.toFixed(3)}.">
    <defs>
      <clipPath id="{id}-bounds">
        <rect x={left} y={top} width={right - left} height={bottom - top} />
      </clipPath>
      {#each ['#d96311', '#087d71'] as color, i}
        <marker id="{id}-arrow-{i}" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="10"
          refX="9" refY="5" orient="auto">
          <path d="M0 0 L9 5 L0 10 L2 5 Z" fill={color} />
        </marker>
      {/each}
    </defs>
    <g class="ticks">
      {#each horizontalTicks as tick}
        <line x1={x(tick)} y1={top} x2={x(tick)} y2={bottom} class:axis={tick === 0} />
        <text x={x(tick)} y={bottom + 19} text-anchor="middle">{tick}</text>
      {/each}
      {#each verticalTicks as tick}
        <line x1={left} y1={y(tick)} x2={right} y2={y(tick)} class:axis={tick === 0} />
        <text x={left - 7} y={y(tick)} text-anchor="end" dominant-baseline="central">{tick}</text>
      {/each}
    </g>
    <g class="axis-names">
      <text x={left} y={18} text-anchor="middle">L(θ)</text>
      <text x={width - 5} y={bottom + 19} text-anchor="end">θ</text>
    </g>
    <g clip-path="url(#{id}-bounds)">
      {#if minimumLoss !== null}
        <line x1={left} x2={right} y1={y(minimumLoss)} y2={y(minimumLoss)}
          stroke="#087d71" stroke-opacity=".5" stroke-dasharray="4 5" />
      {/if}
      <polyline points={curve} fill="none" stroke="#20252b" stroke-width="2.6" stroke-linejoin="round" />
      <line x1={left} x2={right} y1={y(tangent(xMin))} y2={y(tangent(xMax))}
        stroke="#64748b" stroke-width="2" stroke-dasharray="6 4" />
    </g>
    {#each history as point}
      <circle cx={x(point.x)} cy={y(point.y)} r="3.5" fill="white" stroke="#64748b" stroke-width="1.5" />
    {/each}
    {#each minima as point}
      <circle cx={x(point.x)} cy={y(point.y)} r="6" fill="white" stroke="#087d71" stroke-width="2.5" />
    {/each}
    {#if Math.abs(gradient) > 0.0001}
      <line x1={px} y1={py} x2={uphill.x} y2={uphill.y} stroke="#d96311" stroke-width="3"
        marker-end="url(#{id}-arrow-0)" />
      {#if stepLength > 8}
        <line x1={px} y1={py} x2={stepX} y2={stepY} stroke="#087d71" stroke-width="3"
          marker-end="url(#{id}-arrow-1)" />
      {/if}
    {/if}
    <circle cx={px} cy={py} r="7" fill="#f27d26" stroke="#20252b" stroke-width="2" />
  </svg>
</div>

<style>
  .plot { position: absolute; inset: 0; }
  svg { display: block; }
  .ticks { font-size: 13px; font-variant-numeric: tabular-nums; fill: #475569; }
  .ticks line { stroke: #e3e6e9; }
  .ticks .axis { stroke: #89919b; stroke-width: 1.35; }
  .axis-names { fill: #20252b; font-size: 15px; font-weight: 650; }
</style>
