/** Loads the item of a detail or edit path before the page opens, so that every panel and the breadcrumbs agree. */
export default defineNuxtRouteMiddleware(async (to) => {
    const nuxtApp = useNuxtApp();
    if (import.meta.client && nuxtApp.isHydrating && nuxtApp.payload.serverRendered) return;

    const id = parseId(to.params.id);
    let framework: Framework | null = null;
    if (id !== undefined) {
        try {
            framework = await $fetch<Framework>(`/api/frameworks/${id}`);
        } catch (error) {
            if (statusOf(error) !== 404) throw error;
        }
    }
    useOpenFramework().value = framework;
    if (import.meta.server && !framework) setResponseStatus(useRequestEvent()!, 404);
});
