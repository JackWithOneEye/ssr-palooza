<script>
	import { page } from '$app/state';
	import PanelHeader from '#lib/components/PanelHeader.svelte';
	import Card from '#lib/components/ui/Card.svelte';

	let { data } = $props();

	let framework = $derived(data.framework);
</script>

<Card label="Framework">
	{#snippet header()}
		<PanelHeader>{framework.name}</PanelHeader>
		<div class="flex-1 flex justify-end">
			<a class="btn-primary" href="/frameworks/{framework.id}/edit{page.url.search}">EDIT</a>
		</div>
	{/snippet}
	{#snippet body()}
		<div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
			<div class="flex flex-col justify-between gap-2">
				<div class="font-semibold">Name</div>
				<div class="p-1 border-solid border rounded-md border-zinc-400 dark:border-white">
					{framework.name}
				</div>
			</div>
			<div class="flex flex-col justify-between gap-2">
				<div class="font-semibold">Description</div>
				<div
					class="p-1 h-26 overflow-auto whitespace-pre-line border-solid border rounded-md border-zinc-400 dark:border-white"
				>
					{framework.description}
				</div>
			</div>
			<div class="flex flex-row items-center gap-4 text-xl">
				<input
					id="detail-is-poop"
					class="w-8 h-8 accent-sky-600"
					type="checkbox"
					checked={framework.isPoop}
					disabled
				/>
				<label for="detail-is-poop" class="font-semibold">&#x1F4A9;?</label>
			</div>
		</div>
	{/snippet}
	{#snippet footer()}
		<div class="flex justify-end">
			<a class="btn-secondary" href="/frameworks{page.url.search}">BACK</a>
		</div>
	{/snippet}
</Card>
