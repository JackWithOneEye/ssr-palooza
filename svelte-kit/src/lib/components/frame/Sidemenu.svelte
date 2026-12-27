<script>
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { fade, fly } from 'svelte/transition';

	let opened = $state(false);

	export function close() {
		opened = false;
	}

	export function open() {
		opened = true;
	}

	afterNavigate(close);

	/** @type {import('svelte/attachments').Attachment<HTMLElement>} */
	const focus = (node) => node.focus();

	const links = [
		{ href: '/dashboard', title: 'Dashboard' },
		{ href: '/frameworks', title: 'Frameworks' }
	];
</script>

<svelte:window onkeydown={(e) => opened && e.key === 'Escape' && close()} />

{#if opened}
	<div
		class="bg-zinc-900/60 dark:bg-zinc-900/80 fixed inset-0"
		onclick={close}
		role="none"
		transition:fade={{ duration: 300 }}
	></div>
	<div
		class="fixed flex flex-col inset-0 w-64 h-screen p-4 overflow-y-auto bg-white dark:bg-zinc-800 outline-hidden"
		role="dialog"
		aria-modal="true"
		aria-labelledby="sidemenu-title"
		tabindex="-1"
		{@attach focus}
		transition:fly={{ x: -300, opacity: 1, duration: 400 }}
	>
		<div class="flex items-center pt-2 pb-4 pl-1">
			<button
				class="flex items-center justify-center p-2 mr-4 h-8 w-8 hover:bg-zinc-200 dark:hover:bg-zinc-700"
				aria-label="Close menu"
				onclick={close}
			>
				<span class="font-mono" aria-hidden="true">x</span>
			</button>
			<span id="sidemenu-title">Menu</span>
		</div>
		<ul class="list-none list-inside flex-1">
			{#each links as { href, title } (href)}
				{const current = $derived(page.url.pathname.startsWith(href))}
				<li class={['menu-item', { active: current }]}>
					<a {href} aria-current={current ? 'page' : undefined}>{title}</a>
				</li>
			{/each}
			<li class="menu-item">
				<span>Movies</span>
			</li>
			<li class="menu-item">
				<span>People</span>
			</li>
		</ul>
	</div>
{/if}

<style lang="postcss">
	@reference "../../../app.css";

	.menu-item {
		@apply border-l-4 border-transparent hover:bg-zinc-200 dark:hover:bg-zinc-700;
	}
	.menu-item.active {
		@apply border-sky-500;
	}
	.menu-item > * {
		@apply block ml-1 w-full;
	}
	.menu-item > a {
		@apply cursor-pointer;
	}
</style>
