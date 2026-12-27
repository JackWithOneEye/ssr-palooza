<script setup lang="ts">
defineProps<{ count: number }>();
</script>

<template>
  <span>{{ count }} {{ count === 1 ? 'framework' : 'frameworks' }} loaded</span>
</template>
