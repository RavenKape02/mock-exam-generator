<script lang="ts">
	// Switches the level the dashboard and Progress show (college or high school entrance).
	import Segmented from '#lib/components/common/Segmented.svelte';
	import { LEVELS, LEVEL_ORDER } from '#lib/data/levels.js';
	import { studyLevel } from '#lib/state/level.svelte.js';
	import type { ExamLevel } from '#lib/types.js';

	let { class: className }: { class?: string } = $props();

	const options = LEVEL_ORDER.map((level) => ({ value: level, label: LEVELS[level].short }));
</script>

<!-- With large text the row scrolls sideways, never the page. -->
<div class="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1">
	<Segmented
		label="Exam level"
		bind:value={() => studyLevel.current, (level: ExamLevel) => (studyLevel.current = level)}
		{options}
		class={className}
	/>
</div>
