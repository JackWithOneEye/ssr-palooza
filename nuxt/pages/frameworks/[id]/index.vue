<script setup lang="ts">
definePageMeta({ name: 'Framework', middleware: 'framework' });
const framework = useOpenFramework();
</script>

<template>
  <WorkflowPanel
    v-if="framework"
    name="Framework"
    last
  >
    <FrameworkDetail :framework="framework" />
  </WorkflowPanel>
  <FrameworkNotFound v-else />
</template>
