<script lang="ts">
	// A still picture above the words of a step: a drawing, or a scene stopped at one value.
	import type { Picture } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';
	import { loadScene, type SceneComponent } from '../scenes/load.js';
	import Board from './Board.svelte';
	import Drawing from './Drawing.svelte';

	interface Props {
		picture: Picture;
		class?: string;
	}

	let { picture, class: className }: Props = $props();

	let Scene = $state.raw<SceneComponent | null>(null);
	let failed = $state(false);

	// Not {#await}: its code would be in the file every page loads, for this one use.
	$effect(() => {
		if (!('scene' in picture)) return;
		let gone = false;
		loadScene(picture.scene).then(
			(scene) => {
				if (!gone) Scene = scene;
			},
			() => {
				if (!gone) failed = true;
			}
		);
		return () => {
			gone = true;
			Scene = null;
			failed = false;
		};
	});
</script>

{#if failed}
	<Board class={cn('text-lg font-normal', className)}><p>{picture.alt}</p></Board>
{:else}
	<Board class={cn('py-4 short:py-3', className)}>
		<!-- Wide enough for the labels to stay readable. It keeps its room while a scene loads. -->
		<div role="img" aria-label={picture.alt} class="aspect-square w-52 max-w-full short:w-44">
			{#if 'draw' in picture}
				<Drawing parts={picture.draw} />
			{:else if Scene}
				<Scene value={picture.value} params={picture.params ?? {}} />
			{/if}
		</div>
	</Board>
{/if}
