<script setup lang="ts">
const { label, name, required } = defineProps<{ label: string; name: string; required?: boolean }>();

const model = defineModel<string>({ default: '' });
const id = useId();
</script>

<template>
  <div class="flex flex-col justify-between gap-2">
    <label
      :for="id"
      class="font-semibold"
    >
      {{ label }}
    </label>
    <input
      :id="id"
      v-model="model"
      class="p-1 outline-hidden border-solid border rounded-md border-emerald-800 bg-white hover:bg-emerald-100 focus:bg-emerald-100 dark:border-white dark:bg-emerald-900 dark:hover:bg-emerald-800 dark:focus:bg-emerald-800"
      :name="name"
      type="text"
      autocomplete="off"
      :required="required"
    >
  </div>
</template>
