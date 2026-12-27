<script setup lang="ts">
defineProps<{ frameworks: Framework[]; selectedId?: number }>();
</script>

<template>
  <div class="flex flex-col h-full">
    <ul class="static flex-1 overflow-auto border-t border-solid border-emerald-800 dark:border-emerald-50">
      <FrameworkListItem
        v-for="framework in frameworks"
        :key="framework.id"
        :selected="selectedId === framework.id"
        :framework="framework"
      />
    </ul>
  </div>
</template>
