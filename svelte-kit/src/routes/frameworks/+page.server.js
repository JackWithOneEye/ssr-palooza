import { deleteFramework, parseId } from '#lib/server/db.js';
import { error, redirect } from '@sveltejs/kit';

/** @satisfies {import('./$types').Actions} */
export const actions = {
	delete: async ({ request, url }) => {
		const id = parseId((await request.formData()).get('id')?.toString());
		if (!id) {
			error(404, 'Framework not found');
		}
		await deleteFramework(id);
		const search = new URLSearchParams(url.search);
		search.delete('/delete');
		redirect(303, search.size ? `/frameworks?${search}` : '/frameworks');
	}
};
