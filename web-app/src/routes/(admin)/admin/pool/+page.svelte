<script lang="ts">
	// A3 Ready pool: generated questions with their check outcome; rows open A4.
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import QuestionList from '#lib/components/admin/QuestionList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Ready pool · Oplan Aral admin</title></svelte:head>

<PageHeader title={data.head.title} description={data.head.description} />

<QuestionList source="pool" />
