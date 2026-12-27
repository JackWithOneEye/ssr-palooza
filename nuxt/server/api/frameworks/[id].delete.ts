export default defineEventHandler(async (event) => {
    await deleteFramework(requireId(event));
    setResponseStatus(event, 204);
    return null;
});
