<!--
	The words of a shared link's preview card (Facebook, Messenger, X). app.html has the parts every
	page shares: the picture, the site name and the card type. Put it on public pages; link previews
	never log in, so the app's own screens have no use for it.
-->
<script lang="ts">
	import { SITE_URL } from '#lib/data/contact.js';

	interface Props {
		title: string;
		description: string;
		/** The page's address from the first slash, like `/terms`. */
		path: `/${string}`;
	}

	let { title, description, path }: Props = $props();
</script>

<svelte:head>
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<!-- Not page.url: these pages are built ahead of time, when that is a placeholder host. -->
	<meta property="og:url" content="{SITE_URL}{path}" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
</svelte:head>
