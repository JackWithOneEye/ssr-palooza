import { makeActiveRoute } from '#lib/active-route.js';

/** @type {import('./$types').LayoutLoad} */
export async function load({ data, parent, url }) {
	const parentData = await parent();
	return {
		...data,
		activeRoutes: [
			...parentData.activeRoutes,
			makeActiveRoute(`/frameworks${url.search}`, '/frameworks', 'Frameworks')
		]
	};
}
