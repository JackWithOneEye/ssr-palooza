<script setup lang="ts">
defineProps<{ panel?: string }>();
const filter = useFilter();
</script>

<template>
  <nav
    aria-label="Breadcrumbs"
    class="flex-none flex gap-4 p-4 overflow-auto"
  >
    <NuxtLink
      class="hover:underline"
      to="/dashboard"
    >
      Home
    </NuxtLink>
    <span aria-hidden="true">&gt;</span>
    <template v-if="panel">
      <NuxtLink
        class="hover:underline"
        :to="{ path: '/frameworks', query: filter }"
      >
        Frameworks
      </NuxtLink>
      <span aria-hidden="true">&gt;</span>
      <span
        class="font-bold"
        aria-current="page"
      >{{ panel }}</span>
    </template>
    <span
      v-else
      class="font-bold"
      aria-current="page"
    >Frameworks</span>
  </nav>
</template>
