<script>
	/**
	 * @typedef {Object} Props
	 * @property {import('#lib/active-route.js').ActiveRoute[]} activeRoutes
	 */

	/** @type {Props} */
	let { activeRoutes } = $props();
</script>

<nav aria-label="Breadcrumbs" class="flex-none p-4 overflow-auto">
	<ol class="flex gap-4">
		{#each activeRoutes as { path, routeId, title }, i (routeId)}
			<li class="flex gap-4">
				{#if i < activeRoutes.length - 1}
					<a class="hover:underline" href={path}>{title}</a>
					<span aria-hidden="true">&gt;</span>
				{:else}
					<span class="font-bold" aria-current="page">{title}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
