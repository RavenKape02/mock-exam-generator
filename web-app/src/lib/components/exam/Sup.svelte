<script lang="ts">
	// A raised number or letter. A screen reader runs it into what stands before it ("10x6"), so a power
	// is also said in words. A charge (2+), a degree sign or "th" is no power and stays as it is.
	interface Props {
		text: string;
	}

	let { text }: Props = $props();

	const isPower = $derived(/^(?!(st|nd|rd|th|tm|\d*[-+−–])$).*\w/i.test(text));
</script>

<!-- The spaces do not break: plain ones at the edges would be dropped. -->
<sup
	>{#if isPower}<span class="sr-only select-none">&nbsp;to the power&nbsp;</span>{/if}{text}</sup
>
