<script setup lang="ts">
definePageMeta({ name: 'New Framework' });
const { framework, error, pending, submit, formAction } = useFrameworkForm(
    '/frameworks/new',
    '/api/frameworks',
    { name: '', description: '', isPoop: false },
);
const filter = useFilter();
</script>

<template>
  <WorkflowPanel
    name="New Framework"
    last
  >
    <UCard>
      <template #header>
        <WorkflowPanelHeader>New Framework</WorkflowPanelHeader>
      </template>
      <FrameworkForm
        v-model="framework"
        :action="formAction"
        :error="error"
        :pending="pending"
        @submit="submit"
      >
        <template #footerActions>
          <div class="flex gap-4">
            <UButton
              variant="secondary"
              :to="{ path: '/frameworks', query: filter }"
            >
              CANCEL
            </UButton>
            <UButton
              variant="primary"
              type="submit"
              :disabled="pending"
            >
              SAVE
            </UButton>
          </div>
        </template>
      </FrameworkForm>
    </UCard>
  </WorkflowPanel>
</template>
