<script setup lang="ts">
const route = useRoute();
const filter = useFilter();
const deleting = useDeleting();
const dialog = useTemplateRef<HTMLDialogElement>('dialog');
const pending = ref(false);

watch(deleting, (framework) => (framework ? dialog.value?.showModal() : dialog.value?.close()));

async function confirm(id: number) {
    pending.value = true;
    try {
        await $fetch(`/api/frameworks/${id}`, { method: 'DELETE' });
        if (parseId(route.params.id) === id) await navigateTo({ path: '/frameworks', query: filter.value });
        await refreshNuxtData('frameworks');
        deleting.value = null;
    } finally {
        pending.value = false;
    }
}
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="delete-framework-title"
    class="m-auto p-0 bg-transparent text-emerald-950 backdrop:bg-black/40 dark:text-white"
    @close="deleting = null"
    @click="$event.target === dialog && dialog?.close()"
  >
    <div class="flex flex-col p-4 min-h-[250px] min-w-[500px] rounded-lg bg-emerald-50 dark:bg-emerald-950">
      <h2
        id="delete-framework-title"
        class="w-fit mb-2 pb-1 border-b-4 border-slate-400 text-2xl font-bold tracking-tight"
      >
        Delete framework?
      </h2>
      <p class="flex-1 py-4">
        Delete <strong>{{ deleting?.name }}</strong>?
      </p>
      <div class="flex justify-end gap-4">
        <UButton
          variant="warning"
          type="button"
          :disabled="pending"
          @click="deleting && confirm(deleting.id)"
        >
          Delete
        </UButton>
        <UButton
          variant="primary"
          type="button"
          autofocus
          @click="dialog?.close()"
        >
          Cancel
        </UButton>
      </div>
    </div>
  </dialog>
</template>
