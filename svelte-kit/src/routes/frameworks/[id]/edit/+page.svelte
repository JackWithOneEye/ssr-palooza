<script>
	import { page } from '$app/state';
	import { getContext } from 'svelte';
	import FrameworkForm from '#lib/components/FrameworkForm.svelte';
	import PanelHeader from '#lib/components/PanelHeader.svelte';
	import Card from '#lib/components/ui/Card.svelte';

	let { data, form } = $props();

	let framework = $derived(data.framework);

	/** @type {(framework: { id: number; name: string }) => void} */
	const confirmDelete = getContext('confirmDelete');
</script>

<Card label="Edit Framework">
	{#snippet header()}
		<PanelHeader>{framework.name}</PanelHeader>
	{/snippet}
	{#snippet body()}
		<FrameworkForm {framework} {form} cancelHref="/frameworks/{framework.id}{page.url.search}">
			{#snippet extraActions(submitting)}
				<button
					type="button"
					class="btn-warning"
					disabled={submitting}
					onclick={() => confirmDelete(framework)}
				>
					DELETE
				</button>
			{/snippet}
		</FrameworkForm>
	{/snippet}
</Card>
