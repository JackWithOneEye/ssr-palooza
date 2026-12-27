<script setup lang="ts">
defineProps<{ panel?: string }>();
</script>

<template>
  <div class="contents">
    <UBreadcrumbs :panel="panel" />
    <div class="flex flex-1 gap-x-4 gap-y-4 overflow-auto p-4">
      <slot />
    </div>
  </div>
</template>
