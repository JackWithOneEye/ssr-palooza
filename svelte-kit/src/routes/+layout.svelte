<script>
	import '../app.css';
	import { page } from '$app/state';
	import { makeActiveRoute } from '#lib/active-route.js';
	import Breadcrumbs from '#lib/components/frame/Breadcrumbs.svelte';
	import Sidemenu from '#lib/components/frame/Sidemenu.svelte';

	let { children } = $props();

	/** @type {import('#lib/active-route.js').ActiveRoute[]} */
	let activeRoutes = $derived(
		page.error && page.route.id
			? [...page.data.activeRoutes, makeActiveRoute(page.url.pathname, 'error', 'Not found')]
			: page.data.activeRoutes
	);

	/** @type {Sidemenu} */
	let sideMenu;
</script>

<div class="h-screen flex flex-col">
	<header class="flex items-center px-1 py-2 bg-white dark:bg-zinc-800 shadow-sm">
		<div class="basis-1/3">
			<button
				class="rounded-sm px-2 py-2 hover:bg-zinc-200 dark:hover:bg-zinc-700"
				onclick={(e) => {
					e.stopPropagation();
					sideMenu.open();
				}}
			>
				MENU
			</button>
		</div>
		<div class="flex basis-1/3 justify-center">
			<a class="text-2xl font-bold tracking-tight mx-2" href="/">LISTS!</a>
		</div>
	</header>
	{#if activeRoutes.length > 1}
		<Breadcrumbs {activeRoutes} />
	{/if}

	<main class="flex flex-1 gap-x-4 gap-y-4 overflow-auto p-4">{@render children()}</main>

	<Sidemenu bind:this={sideMenu} />
</div>
