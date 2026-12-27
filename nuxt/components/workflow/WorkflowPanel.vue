<script setup lang="ts">
const { name, last } = defineProps<{ name: string; last?: boolean }>();
</script>

<template>
  <section
    class="flex w-full max-w-3xl flex-1"
    :aria-label="name"
    :data-panel-depth="last ? 0 : 1"
  >
    <slot />
  </section>
</template>
