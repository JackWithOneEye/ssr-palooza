<template>
  <div class="w-full border rounded-lg shadow-sm bg-emerald-50 border-emerald-200 flex-1 flex flex-col dark:bg-emerald-950 dark:border-emerald-900">
    <header
      v-if="$slots.header"
      class="flex items-center gap-4 p-4"
    >
      <slot name="header" />
    </header>
    <div class="flex flex-col flex-auto overflow-auto">
      <slot />
    </div>
    <footer
      v-if="$slots.footer"
      class="p-4"
    >
      <slot name="footer" />
    </footer>
  </div>
</template>
