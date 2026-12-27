<script>
	import { page } from '$app/state';
	import FrameworkForm from '#lib/components/FrameworkForm.svelte';
	import PanelHeader from '#lib/components/PanelHeader.svelte';
	import Card from '#lib/components/ui/Card.svelte';

	let { form } = $props();
</script>

<Card label="New Framework">
	{#snippet header()}
		<PanelHeader>New Framework</PanelHeader>
	{/snippet}
	{#snippet body()}
		<FrameworkForm {form} cancelHref="/frameworks{page.url.search}" />
	{/snippet}
</Card>
