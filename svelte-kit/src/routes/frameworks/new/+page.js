import { makeActiveRoute } from '#lib/active-route.js';

const activeRoute = Object.freeze(
	makeActiveRoute('/frameworks/new', '/frameworks/new', 'New Framework')
);

/** @type {import('./$types').PageLoad} */
export async function load({ parent }) {
	const parentData = await parent();
	return { activeRoutes: [...parentData.activeRoutes, activeRoute] };
}
