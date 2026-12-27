import { makeActiveRoute } from '#lib/active-route.js';

/** @type {import('./$types').PageLoad} */
export async function load({ parent, url }) {
	const parentData = await parent();
	return {
		activeRoutes: [
			...parentData.activeRoutes,
			makeActiveRoute(url.pathname, '/frameworks/[id]/edit', 'Edit Framework')
		]
	};
}
