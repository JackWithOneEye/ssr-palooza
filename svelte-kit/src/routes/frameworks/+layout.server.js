import { getFrameworks } from '#lib/server/db.js';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ url }) {
	const params = url.searchParams;
	const isPoop = params.get('isPoop');
	/** @type {import('#lib/server/db.js').FrameworksQuery} */
	const query = {
		orderBy: params.get('orderBy') === 'id' ? 'id' : 'name',
		name: params.get('name') ?? '',
		description: params.get('description') ?? '',
		isPoop: isPoop === 'true' ? true : isPoop === 'false' ? false : undefined
	};
	return { query, frameworks: await getFrameworks(query) };
}
