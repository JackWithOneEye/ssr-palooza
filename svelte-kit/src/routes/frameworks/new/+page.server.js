import { createFramework } from '#lib/server/db.js';
import { readFramework } from '#lib/server/form.js';
import { redirect } from '@sveltejs/kit';

/** @satisfies {import('./$types').Actions} */
export const actions = {
	default: async ({ request, url }) => {
		const { framework, failure } = await readFramework(request);
		if (failure) {
			return failure;
		}
		const created = await createFramework(framework);
		redirect(303, `/frameworks/${created.id}${url.search}`);
	}
};
