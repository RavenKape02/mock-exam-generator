<script lang="ts">
	// A2 Question bank: hand-checked questions, filterable; rows open A4.
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import QuestionList from '#lib/components/admin/QuestionList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Question bank · Oplan Aral admin</title></svelte:head>

<PageHeader title={data.head.title} description={data.head.description} />

<QuestionList source="bank" />
