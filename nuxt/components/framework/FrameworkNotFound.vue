<script setup lang="ts">
const filter = useFilter();
</script>

<template>
  <WorkflowPanel
    name="Not found"
    last
  >
    <UCard>
      <template #header>
        <WorkflowPanelHeader>Not found</WorkflowPanelHeader>
      </template>
      <p class="px-4">
        Framework not found
      </p>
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
  </WorkflowPanel>
</template>
