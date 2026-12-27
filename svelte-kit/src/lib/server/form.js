import { fail } from '@sveltejs/kit';

/**
 * Reads the fields of the create and edit form. Blank values give a failure that shows
 * the error next to the values as they were sent.
 * @param {Request} request
 */
export async function readFramework(request) {
	const body = await request.formData();
	const values = {
		name: body.get('name')?.toString() ?? '',
		description: body.get('description')?.toString() ?? '',
		isPoop: body.has('isPoop')
	};
	const name = values.name.trim();
	const description = values.description.trim();
	if (!name || !description) {
		return { failure: fail(422, { error: 'Name and description are required.', values }) };
	}
	return { framework: { name, description, isPoop: values.isPoop } };
}
