<script lang="ts">
	interface Props {
		/** 0 to 1 */
		value: number;
		label: string;
	}

	let { value, label }: Props = $props();

	const part = $derived(Math.min(Math.max(value, 0), 1));
</script>

<div
	role="progressbar"
	aria-label={label}
	aria-valuemin="0"
	aria-valuemax="100"
	aria-valuenow={Math.round(part * 100)}
	class="h-3 w-full overflow-hidden rounded-full bg-track forced-colors:border forced-colors:border-[CanvasText]"
>
	<div
		class="h-full origin-left rounded-full bg-press transition-transform duration-200 ease-out-quick forced-colors:bg-[Highlight]"
		style:transform="scaleX({part})"
	></div>
</div>
