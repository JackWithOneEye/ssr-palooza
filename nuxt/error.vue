<script setup lang="ts">
import type { NuxtError } from '#app';

const { error } = defineProps<{ error: NuxtError }>();
</script>

<template>
  <AppFrame>
    <main class="flex flex-1 flex-col items-center justify-center gap-4 overflow-auto p-4">
      <h1 class="text-2xl font-bold tracking-tight">
        {{ error.statusCode === 404 ? 'Not found' : 'Something went wrong' }}
      </h1>
      <UButton
        variant="secondary"
        to="/dashboard"
      >
        Dashboard
      </UButton>
    </main>
  </AppFrame>
</template>
