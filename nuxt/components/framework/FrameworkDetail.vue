<script setup lang="ts">
const { framework } = defineProps<{ framework: Framework }>();
const filter = useFilter();
</script>

<template>
  <UCard>
    <template #header>
      <WorkflowPanelHeader>{{ framework.name }}</WorkflowPanelHeader>
      <div class="flex-1 flex justify-end">
        <UButton
          variant="primary"
          :to="{ path: `/frameworks/${framework.id}/edit`, query: filter }"
        >
          EDIT
        </UButton>
      </div>
    </template>
    <template #default>
      <div class="flex flex-col h-full">
        <div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
          <div class="flex flex-col justify-between gap-2">
            <div class="font-semibold">
              Name
            </div>
            <div class="p-1 border-solid border rounded-md border-emerald-800 dark:border-white">
              {{ framework.name }}
            </div>
          </div>
          <div class="flex flex-col justify-between gap-2">
            <div class="font-semibold">
              Description
            </div>
            <div class="p-1 h-26 overflow-auto whitespace-pre-line border-solid border rounded-md border-emerald-800 dark:border-white">
              {{ framework.description }}
            </div>
          </div>
          <div class="flex flex-row items-center gap-4 text-xl pointer-events-none">
            <input
              class="w-8 h-8"
              type="checkbox"
              :checked="framework.isPoop"
              aria-label="&#x1F4A9;?"
              aria-readonly="true"
              tabindex="-1"
              @click.prevent
            >
            <div class="font-semibold">
              &#x1F4A9;?
            </div>
          </div>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="flex justify-end">
        <UButton
          variant="secondary"
          :to="{ path: '/frameworks', query: filter }"
        >
          BACK
        </UButton>
      </div>
    </template>
  </UCard>
</template>
