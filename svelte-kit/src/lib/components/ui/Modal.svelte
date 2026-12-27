<script>
	/**
	 * @typedef {Object} Props
	 * @property {string} title
	 * @property {import('svelte').Snippet} children
	 * @property {import('svelte').Snippet} footer
	 */

	/** @type {Props} */
	let { title, children, footer } = $props();

	const id = $props.id();

	/** @type {HTMLDialogElement | undefined} */
	let dialog = $state();

	export function open() {
		dialog?.showModal();
	}

	export function close() {
		dialog?.close();
	}
</script>

<dialog
	class="m-auto p-0 bg-transparent text-zinc-900 dark:text-white backdrop:bg-neutral-950/50"
	aria-labelledby={id}
	bind:this={dialog}
	onclick={(e) => e.target === dialog && close()}
>
	<div class="bg-white dark:bg-zinc-800 flex flex-col p-4 min-h-[250px] min-w-[500px] rounded-lg">
		<h2 {id} class="w-fit mb-2 pb-1 border-b-4 border-sky-500 text-2xl font-bold tracking-tight">
			{title}
		</h2>
		<div class="flex-1 py-4">
			{@render children()}
		</div>
		{@render footer()}
	</div>
</dialog>
