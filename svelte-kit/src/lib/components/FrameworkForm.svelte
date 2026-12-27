<script>
	import { enhance } from '$app/forms';

	/**
	 * @typedef {Object} Props
	 * @property {Omit<import('#lib/server/db.js').Framework, 'id'>} [framework]
	 * @property {{ error: string; values: Omit<import('#lib/server/db.js').Framework, 'id'> } | null} [form]
	 * @property {string} cancelHref
	 * @property {import('svelte').Snippet<[boolean]>} [extraActions]
	 */

	/** @type {Props} */
	let {
		framework = { name: '', description: '', isPoop: false },
		form,
		cancelHref,
		extraActions
	} = $props();

	let values = $derived(form?.values ?? framework);
	let submitting = $state(false);
	const id = $props.id();
</script>

<form
	class="flex flex-col h-full"
	method="POST"
	{@attach enhance(() => {
		submitting = true;
		return async ({ update }) => {
			await update();
			submitting = false;
		};
	})}
>
	<div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
		<div class="flex flex-col justify-between gap-2">
			<label for="{id}-name" class="font-semibold">Name</label>
			<input
				id="{id}-name"
				class="field"
				name="name"
				type="text"
				autocomplete="off"
				required
				value={values.name}
			/>
		</div>
		<div class="flex flex-col justify-between gap-2">
			<label for="{id}-description" class="font-semibold">Description</label>
			<textarea
				id="{id}-description"
				name="description"
				class="field resize-none"
				required
				rows="4"
				value={values.description}></textarea>
		</div>
		<div class="flex flex-row items-center gap-4 text-xl">
			<input
				id="{id}-is-poop"
				name="isPoop"
				class="w-8 h-8 cursor-pointer accent-sky-600"
				type="checkbox"
				checked={values.isPoop}
			/>
			<label for="{id}-is-poop" class="font-semibold">&#x1F4A9;?</label>
		</div>
		{#if form?.error}
			<p role="alert" class="text-red-700 dark:text-red-400">{form.error}</p>
		{/if}
	</div>
	<div class="flex justify-end gap-4 p-4">
		{#if extraActions}
			<div class="flex-1">{@render extraActions(submitting)}</div>
		{/if}
		<a class="btn-secondary" href={cancelHref}>CANCEL</a>
		<button class="btn-primary" disabled={submitting}>SAVE</button>
	</div>
</form>
