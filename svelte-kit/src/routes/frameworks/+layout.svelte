<script>
	import { applyAction, enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { setContext } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import PanelHeader from '#lib/components/PanelHeader.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';

	let { data, children } = $props();

	let search = $derived(page.url.search);
	/** @type {number | undefined} */
	let openId = $derived(page.data.framework?.id);
	let filterOpen = $derived(page.route.id === '/frameworks/filter');
	let deleteAction = $derived(`/frameworks?/delete${search.replace('?', '&')}`);

	/** @type {Modal} */
	let modal;
	/** @type {{ id: number; name: string } | undefined} */
	let pending = $state();
	let deleting = $state(false);

	/** @param {{ id: number; name: string }} framework */
	function confirmDelete(framework) {
		pending = framework;
		modal.open();
	}

	setContext('confirmDelete', confirmDelete);

	/** @type {import('$app/forms').SubmitFunction} */
	function submitDelete() {
		deleting = true;
		const leavesOpenItem = pending?.id !== openId;
		return async ({ result }) => {
			modal.close();
			if (result.type === 'redirect' && leavesOpenItem) {
				await invalidateAll();
			} else {
				await applyAction(result);
			}
			deleting = false;
		};
	}
</script>

<Card label="Frameworks">
	{#snippet header()}
		<PanelHeader>Frameworks</PanelHeader>
		<div class="flex-1 flex justify-end gap-4">
			<a
				class="btn-secondary"
				href={filterOpen ? `/frameworks${search}` : `/frameworks/filter${search}`}
				aria-label="Filter"
				title="Filter"
			>
				F
			</a>
			<a class="btn-primary" href="/frameworks/new{search}">ADD</a>
		</div>
	{/snippet}
	{#snippet body()}
		<ul class="flex-1 overflow-auto border-t border-zinc-300 dark:border-slate-50">
			{#each data.frameworks as { id, name, description, isPoop } (id)}
				{const current = $derived(openId === id)}
				<li
					class={[
						'flex items-center gap-2 pr-4 border-b border-zinc-200 dark:border-slate-400 transition-colors',
						{ selected: current }
					]}
					data-framework-id={id}
					transition:fade={{ duration: 100 }}
					animate:flip={{ duration: 100 }}
				>
					<a
						class="flex flex-1 flex-col p-4"
						href={current ? `/frameworks${search}` : `/frameworks/${id}${search}`}
						aria-current={current ? 'true' : undefined}
					>
						<span class="flex gap-1">
							<span class="font-bold">{name}</span>
							{#if isPoop}
								<span>&#x1F4A9;</span>
							{/if}
						</span>
						<span class="description pt-1 text-xs">{description}</span>
					</a>
					<a class="btn-primary btn-small" href="/frameworks/{id}/edit{search}">EDIT</a>
					<button
						type="button"
						class="btn-warning btn-small"
						disabled={deleting}
						onclick={() => confirmDelete({ id, name })}
					>
						DELETE
					</button>
				</li>
			{/each}
		</ul>
	{/snippet}
	{#snippet footer()}
		<span>
			{data.frameworks.length}
			{data.frameworks.length === 1 ? 'framework' : 'frameworks'} loaded
		</span>
	{/snippet}
</Card>
{@render children()}

<Modal bind:this={modal} title="Delete framework?">
	<p>Delete <strong>{pending?.name}</strong>?</p>
	{#snippet footer()}
		<form
			class="flex justify-end gap-4"
			method="POST"
			action={deleteAction}
			{@attach enhance(submitDelete)}
		>
			<input type="hidden" name="id" value={pending?.id} />
			<button class="btn-warning" disabled={deleting}>Delete</button>
			<!-- svelte-ignore a11y_autofocus -->
			<button type="button" class="btn-primary" autofocus onclick={() => modal.close()}>
				Cancel
			</button>
		</form>
	{/snippet}
</Modal>

<style lang="postcss">
	@reference "../../app.css";

	li:hover {
		@apply bg-zinc-50 dark:bg-zinc-700/40;
	}
	li.selected {
		@apply bg-sky-100 dark:bg-slate-700;
	}
	.description {
		@apply text-slate-600 dark:text-slate-400;
	}
	.selected .description {
		@apply dark:text-slate-300;
	}
</style>
