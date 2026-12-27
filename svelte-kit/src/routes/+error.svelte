<script>
	import { page } from '$app/state';
</script>

<div class="flex flex-col items-center justify-center gap-4 w-full">
	<h1 class="text-2xl font-bold tracking-tight">
		{page.status === 404 ? 'Not found' : page.status}
	</h1>
	{#if page.status !== 404}
		<p>{page.error?.message}</p>
	{/if}
	<a class="btn-secondary" href="/dashboard">Dashboard</a>
</div>
