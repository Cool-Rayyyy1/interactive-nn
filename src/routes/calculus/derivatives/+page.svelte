<script lang="ts">
	import CalculusComposed from '$lib/components/charts/calculus-composed.svelte';
	import CalculusVelocity from '$lib/components/charts/calculus-velocity.svelte';
	import { Math } from 'svelte-math';

	let layers: number = $state(10);
</script>

<div class="flex justify-center">
	<article class="prose lg:prose-xl max-w-4xl space-y-10">
		<!-- INTRO -->
		<section class="space-y-4">
			<h1>Derivatives</h1>

			<h2>Why Do We Need Derivatives?</h2>
			<p>
				A <strong>derivative</strong> tells us how quickly an output changes at a particular
				input. When we train a neural network, we want to know how the loss responds to a
				small change in one weight while the other weights stay fixed.
			</p>
			<p>
				If the loss derivative is positive, a small decrease in that weight lowers the loss.
				If the derivative is negative, a small increase lowers it. Gradient descent uses
				these derivatives to decide which way to adjust the weights.
			</p>
			<p>
				Let's build that intuition with the circle from Motivation. Here the radius is the input
				and the area is the output. The chart shows how the area grows as we add rings.
			</p>
		</section>

		<!-- GRAPH -->
		<section class="space-y-4">
			<div class="m-2">
				<CalculusComposed {layers} value={1} />
			</div>

			<div class="rounded-xl border bg-slate-50 p-4">
				<p class="mb-0">
					Each additional layer slightly increases the radius
					of the circle.
				</p>
			</div>
		</section>

		<!-- SMALL CHANGES -->
		<section class="space-y-4">
			<h2>Understanding Small Changes</h2>

			<p>
				Each ring in the chart adds one unit to the radius, so the change in radius is
				<Math latex={'\\Delta r = 1'} />. The area of the added ring is the change in area,
				<Math latex={'\\Delta A'} />.
			</p>
			<div class="rounded-2xl border bg-slate-50 p-6">
				<div class="flex justify-center text-2xl">
					<Math latex={'\\frac{\\Delta A}{\\Delta r}'} />
				</div>
			</div>

			<p>
				This ratio gives the average rate of change over one step. If we keep the starting radius
				fixed and make the added ring thinner and thinner, the ratio approaches the derivative
				<Math latex={'\\frac{dA}{dr}'} />. It tells us how quickly the area is growing at that radius.
			</p>
		</section>

		<!-- CAR EXAMPLE -->
		<section class="space-y-4">
			<h2>A Practical Example</h2>

			<p>
				Let's look at a more practical example: cars.
			</p>

			<p>
				The chart below shows a car accelerating from a stop.
			</p>

			<div class="rounded-xl border bg-slate-50 p-4">
				<p>
					As the velocity increases,
					the car covers more distance over time.
				</p>

				<p class="mb-0">
					This is shown by the
					<span class="text-blue-500 font-medium">distance</span>
					line becoming steeper.
				</p>
			</div>

			<CalculusVelocity />
		</section>

		<!-- CONNECTION -->
		<section class="space-y-4">
			<h2>Connecting Velocity and Distance</h2>

			<p>
				If the car moves faster,
				it travels more distance.
			</p>

			<p>
				This means there is a relationship between
				speed and distance.
			</p>

			<div class="rounded-2xl border bg-slate-50 p-6">
				<p class="mb-0">
					Derivatives help us measure how quickly one quantity
					changes compared to another.
				</p>
			</div>
		</section>
	</article>
</div>