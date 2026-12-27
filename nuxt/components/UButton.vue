<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

type Variant = 'primary' | 'secondary' | 'warning';
const { variant, to = undefined, small } = defineProps<{ variant: Variant; to?: RouteLocationRaw; small?: boolean }>();

const styles: Record<Variant, string> = {
    primary: 'bg-emerald-500 hover:bg-emerald-600',
    secondary:
        'border border-emerald-700 text-emerald-700 hover:text-emerald-800 hover:border-emerald-800 dark:border-emerald-500 dark:text-emerald-500 dark:hover:text-emerald-600 dark:hover:border-emerald-600',
    warning:
        'border border-red-700 text-red-700 hover:border-red-800 hover:text-red-800 dark:border-red-500 dark:text-red-500 dark:hover:border-red-600 dark:hover:text-red-600',
};
const classes = computed(() => [
    styles[variant],
    small ? 'px-2 py-1 text-sm' : 'px-4 py-2',
    'inline-block rounded-xs disabled:opacity-50 disabled:pointer-events-none',
]);
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    :class="classes"
  >
    <slot />
  </NuxtLink>
  <button
    v-else
    :class="classes"
  >
    <slot />
  </button>
</template>
