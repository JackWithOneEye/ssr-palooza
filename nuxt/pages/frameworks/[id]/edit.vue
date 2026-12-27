<script setup lang="ts">
definePageMeta({ name: 'Edit Framework', middleware: 'framework' });
const framework = useOpenFramework();
</script>

<template>
  <WorkflowPanel
    v-if="framework"
    name="Edit Framework"
    last
  >
    <FrameworkEdit :framework="framework" />
  </WorkflowPanel>
  <FrameworkNotFound v-else />
</template>
