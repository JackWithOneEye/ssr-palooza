<script>
	import { page } from '$app/state';
	import PanelHeader from '#lib/components/PanelHeader.svelte';
	import Card from '#lib/components/ui/Card.svelte';

	let title = $derived(page.status === 404 ? 'Not found' : 'Error');
</script>

<Card label={title}>
	{#snippet header()}
		<PanelHeader>{title}</PanelHeader>
	{/snippet}
	{#snippet body()}
		<p class="px-4">{page.error?.message}</p>
	{/snippet}
	{#snippet footer()}
		<div class="flex justify-end">
			<a class="btn-secondary" href="/frameworks{page.url.search}">BACK</a>
		</div>
	{/snippet}
</Card>
