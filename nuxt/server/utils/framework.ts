import type { H3Event } from 'h3';
import type { FormFlash, FrameworkInput } from '#shared/types/framework';

const notFound = () => createError({ statusCode: 404, statusMessage: 'Framework not found' });

export function requireId(event: H3Event) {
    const id = parseId(getRouterParam(event, 'id', { decode: true }));
    if (id === undefined) throw notFound();
    return id;
}

/**
 * Creates (without `id`) or updates a framework from a JSON body sent by the page's script, or from a plain
 * form post. A form post ends in a redirect: to the saved item, or back to the form with its values and the
 * error in a cookie.
 */
export async function saveFramework(event: H3Event, id?: number) {
    const body = await readBody<Record<string, unknown>>(event);
    const isForm = getRequestHeader(event, 'content-type')?.startsWith('application/x-www-form-urlencoded') === true;
    const filter = filterQuery(getQuery(event));
    const formPath = id === undefined ? '/frameworks/new' : `/frameworks/${id}/edit`;

    const input: FrameworkInput = {
        name: typeof body?.name === 'string' ? body.name.trim() : '',
        description: typeof body?.description === 'string' ? body.description.trim() : '',
        isPoop: body?.isPoop === true || (isForm && body?.isPoop === 'on'),
    };
    if (!input.name || !input.description) {
        if (!isForm) throw createError({ statusCode: 422, statusMessage: REQUIRED_MESSAGE });
        const flash: FormFlash = {
            path: formPath,
            message: REQUIRED_MESSAGE,
            name: typeof body?.name === 'string' ? body.name : '',
            description: typeof body?.description === 'string' ? body.description : '',
            isPoop: input.isPoop,
        };
        setCookie(event, FLASH_COOKIE, JSON.stringify(flash), { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 });
        return sendRedirect(event, withFilter(formPath, filter), 303);
    }

    const saved = id === undefined ? await createFramework(input) : await updateFramework(id, input);
    if (!saved) {
        if (!isForm) throw notFound();
        return sendRedirect(event, withFilter(formPath, filter), 303);
    }
    if (isForm) return sendRedirect(event, withFilter(`/frameworks/${saved.id}`, filter), 303);
    if (id === undefined) setResponseStatus(event, 201);
    return saved;
}
