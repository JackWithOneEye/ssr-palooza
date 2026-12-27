export default defineEventHandler(async (event) => {
    const framework = await getFramework(requireId(event));
    if (!framework) throw createError({ statusCode: 404, statusMessage: 'Framework not found' });
    return framework;
});
