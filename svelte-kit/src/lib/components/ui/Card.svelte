<script>
	/**
	 * @typedef {Object} Props
	 * @property {string} label
	 * @property {import('svelte').Snippet} [header]
	 * @property {import('svelte').Snippet} body
	 * @property {import('svelte').Snippet} [footer]
	 */

	/** @type {Props} */
	let { label, header, body, footer } = $props();
</script>

<section
	aria-label={label}
	class="w-full border rounded-lg shadow-sm bg-white border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 max-w-(--breakpoint-md) flex-1 flex flex-col"
>
	{#if header}
		<header class="flex items-center gap-4 p-4">
			{@render header()}
		</header>
	{/if}
	<div class="flex flex-col flex-auto overflow-auto">
		{@render body()}
	</div>
	{#if footer}
		<footer class="p-4">
			{@render footer()}
		</footer>
	{/if}
</section>
