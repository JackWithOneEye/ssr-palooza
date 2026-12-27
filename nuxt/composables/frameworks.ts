/** The filter values of the current query string, kept by links inside `/frameworks`. */
export function useFilter() {
  const route = useRoute();
  return computed(() => filterQuery(route.query));
}

export const useFrameworkList = () =>
  useFetch('/api/frameworks', { key: 'frameworks', query: useFilter() });

/** The item of the detail or edit path, loaded by the `framework` middleware; `null` when it does not exist. */
export const useOpenFramework = () => useState<Framework | null>('framework', () => null);

/** The item the delete dialog asks about. */
export const useDeleting = () => useState<Framework | null>('deleting', () => null);

export function statusOf(error: unknown) {
  return error && typeof error === 'object' && 'statusCode' in error ? error.statusCode : undefined;
}

/**
 * State of the create or edit form at `path`. With JavaScript it posts JSON; without, the form posts to `action`
 * and the server sends the values and error back in a cookie when it refuses them.
 */
export function useFrameworkForm(path: string, action: string, initial: FrameworkInput) {
  const flashState = useState(`flash:${path}`, () => {
    const cookie = useCookie<FormFlash | null>(FLASH_COOKIE);
    const flash = cookie.value?.path === path ? cookie.value : null;
    if (cookie.value) cookie.value = null;
    return flash;
  });
  const flash = flashState.value;
  onMounted(() => (flashState.value = null));

  const framework = ref<FrameworkInput>(
    flash ? { name: flash.name, description: flash.description, isPoop: flash.isPoop } : { ...initial },
  );
  const error = ref(flash?.message);
  const pending = ref(false);
  const filter = useFilter();
  const open = useOpenFramework();

  async function submit() {
    pending.value = true;
    error.value = undefined;
    try {
      const saved = await $fetch<Framework>(action, { method: 'POST', body: framework.value });
      await refreshNuxtData('frameworks');
      await navigateTo({ path: `/frameworks/${saved.id}`, query: filter.value });
    } catch (e) {
      if (statusOf(e) === 422) error.value = REQUIRED_MESSAGE;
      else if (statusOf(e) === 404) open.value = null;
      else throw e;
    } finally {
      pending.value = false;
    }
  }

  return { framework, error, pending, submit, formAction: computed(() => withFilter(action, filter.value)) };
}
