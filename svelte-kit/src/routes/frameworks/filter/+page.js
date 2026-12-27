import { makeActiveRoute } from '#lib/active-route.js';

const activeRoute = Object.freeze(
	makeActiveRoute('/frameworks/filter', '/frameworks/filter', 'Filter')
);

/** @type {import('./$types').PageLoad} */
export async function load({ parent }) {
	const parentData = await parent();
	return { activeRoutes: [...parentData.activeRoutes, activeRoute] };
}
