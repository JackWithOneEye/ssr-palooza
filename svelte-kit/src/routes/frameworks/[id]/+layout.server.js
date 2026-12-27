import { getFramework, parseId } from '#lib/server/db.js';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ params }) {
	const id = parseId(params.id);
	const framework = id && (await getFramework(id));
	if (!framework) {
		error(404, 'Framework not found');
	}
	return { framework };
}
