<script setup lang="ts">
const { framework, selected } = defineProps<{ framework: Framework; selected: boolean }>();
const filter = useFilter();
const deleting = useDeleting();
</script>

<template>
  <li
    class="flex items-center gap-2 pr-4 border-b border-emerald-300 transition-colors dark:border-white"
    :class="selected ? 'bg-emerald-200 dark:bg-emerald-900' : 'hover:bg-emerald-100 dark:hover:bg-emerald-900/40'"
    :data-framework-id="framework.id"
  >
    <NuxtLink
      class="flex flex-1 flex-col p-4"
      :to="{ path: selected ? '/frameworks' : `/frameworks/${framework.id}`, query: filter }"
      :aria-current="selected ? 'true' : undefined"
    >
      <span class="flex gap-1">
        <span class="font-bold">{{ framework.name }}</span>
        <span v-if="framework.isPoop">&#x1F4A9;</span>
      </span>
      <span class="pt-1 text-xs text-stone-600 dark:text-stone-300">{{ framework.description }}</span>
    </NuxtLink>
    <UButton
      variant="primary"
      small
      :to="{ path: `/frameworks/${framework.id}/edit`, query: filter }"
    >
      EDIT
    </UButton>
    <UButton
      variant="warning"
      small
      type="button"
      @click="deleting = framework"
    >
      DELETE
    </UButton>
  </li>
</template>
