import { parseId, updateFramework } from '#lib/server/db.js';
import { readFramework } from '#lib/server/form.js';
import { error, redirect } from '@sveltejs/kit';

/** @satisfies {import('./$types').Actions} */
export const actions = {
	default: async ({ params, request, url }) => {
		const { framework, failure } = await readFramework(request);
		if (failure) {
			return failure;
		}
		const id = parseId(params.id);
		const updated = id && (await updateFramework(id, framework));
		if (!updated) {
			error(404, 'Framework not found');
		}
		redirect(303, `/frameworks/${updated.id}${url.search}`);
	}
};
