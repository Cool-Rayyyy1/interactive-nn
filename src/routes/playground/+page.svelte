<script>
  import { interactiveVisualization } from '$lib/course-navigation';
  import NeuralPlayground from '$lib/components/perceptrons/neural-playground.svelte';
</script>

<svelte:head>
  <title>{interactiveVisualization.training.title} | Interactive NN</title>
</svelte:head>

<main class="min-h-screen bg-background p-4">
  <NeuralPlayground />
</main>