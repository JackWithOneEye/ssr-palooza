<script setup lang="ts">
const { framework: saved } = defineProps<{ framework: Framework }>();
const { framework, error, pending, submit, formAction } = useFrameworkForm(
    `/frameworks/${saved.id}/edit`,
    `/api/frameworks/${saved.id}`,
    saved,
);
const filter = useFilter();
const deleting = useDeleting();
</script>

<template>
  <UCard>
    <template #header>
      <WorkflowPanelHeader>{{ saved.name }}</WorkflowPanelHeader>
    </template>
    <template #default>
      <FrameworkForm
        v-model="framework"
        :action="formAction"
        :error="error"
        :pending="pending"
        @submit="submit"
      >
        <template #footerActions>
          <div class="flex-1">
            <UButton
              variant="warning"
              type="button"
              :disabled="pending"
              @click="deleting = saved"
            >
              DELETE
            </UButton>
          </div>
          <div class="flex gap-4">
            <UButton
              variant="secondary"
              :to="{ path: `/frameworks/${saved.id}`, query: filter }"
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
    </template>
  </UCard>
</template>
