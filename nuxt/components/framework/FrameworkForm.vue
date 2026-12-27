<script setup lang="ts">
const model = defineModel<FrameworkInput>({ required: true });
const { action, error = undefined, pending } = defineProps<{ action: string; error?: string; pending: boolean }>();
const emit = defineEmits<{ submit: [] }>();
</script>

<template>
  <form
    class="flex flex-col h-full"
    method="post"
    :action="action"
    @submit.prevent="pending || emit('submit')"
  >
    <div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
      <FormInput
        v-model="model.name"
        label="Name"
        name="name"
        required
      />
      <FormTextArea
        v-model="model.description"
        label="Description"
        name="description"
        required
      />
      <FormCheckbox
        v-model="model.isPoop"
        label="&#x1F4A9;?"
        name="isPoop"
      />
      <p
        v-if="error"
        role="alert"
        class="text-red-700 dark:text-red-400"
      >
        {{ error }}
      </p>
    </div>
    <div class="flex justify-end p-4">
      <slot name="footerActions" />
    </div>
  </form>
</template>
