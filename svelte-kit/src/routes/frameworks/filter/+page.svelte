<script>
	import { page } from '$app/state';
	import PanelHeader from '#lib/components/PanelHeader.svelte';
	import Card from '#lib/components/ui/Card.svelte';

	let { data } = $props();

	let query = $derived(data.query);
</script>

<Card label="Filter">
	{#snippet header()}
		<PanelHeader>Filter</PanelHeader>
	{/snippet}
	{#snippet body()}
		{#key page.url.search}
			<form class="flex flex-col h-full" action="/frameworks/filter">
				<div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
					<div class="flex flex-col justify-between gap-2">
						<label for="filter-order-by" class="font-semibold">Order by</label>
						<select id="filter-order-by" name="orderBy" class="field" value={query.orderBy}>
							<option value="id">ID</option>
							<option value="name">Name</option>
						</select>
					</div>
					<div class="flex flex-col justify-between gap-2">
						<label for="filter-name" class="font-semibold">Name</label>
						<input
							id="filter-name"
							class="field"
							name="name"
							type="text"
							autocomplete="off"
							value={query.name}
						/>
					</div>
					<div class="flex flex-col justify-between gap-2">
						<label for="filter-description" class="font-semibold">Description</label>
						<input
							id="filter-description"
							class="field"
							name="description"
							type="text"
							autocomplete="off"
							value={query.description}
						/>
					</div>
					<div class="flex flex-col justify-between gap-2">
						<label for="filter-is-poop" class="font-semibold">&#x1F4A9;?</label>
						<select id="filter-is-poop" name="isPoop" class="field" value={query.isPoop ?? ''}>
							<option value="">-</option>
							<option value="true">yes</option>
							<option value="false">no</option>
						</select>
					</div>
				</div>
				<div class="flex justify-end gap-4 p-4">
					<button class="btn-secondary" form="filter-reset">RESET</button>
					<button class="btn-primary">SUBMIT</button>
				</div>
			</form>
		{/key}
		<form id="filter-reset" action="/frameworks/filter"></form>
	{/snippet}
</Card>
