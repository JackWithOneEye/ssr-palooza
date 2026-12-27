<script setup lang="ts">
const route = useRoute();
const menu = useTemplateRef<HTMLDialogElement>('menu');
const close = () => menu.value?.close();
const section = computed(() => route.path.split('/')[1]);

watch(() => route.fullPath, close);
</script>

<template>
  <div class="h-screen flex flex-col">
    <nav class="flex items-center px-1 py-2 bg-emerald-100 shadow-sm dark:bg-emerald-950">
      <div class="basis-1/3">
        <button
          type="button"
          class="rounded-sm px-2 py-2 hover:bg-emerald-200 dark:hover:bg-emerald-800"
          aria-haspopup="dialog"
          @click="menu?.showModal()"
        >
          MENU
        </button>
      </div>
      <div class="flex basis-1/3 justify-center">
        <NuxtLink
          class="text-2xl font-bold tracking-tight mx-2"
          to="/"
        >
          LISTS!
        </NuxtLink>
      </div>
    </nav>
    <dialog
      ref="menu"
      aria-labelledby="menu-title"
      class="menu m-0 h-full max-h-none w-64 bg-emerald-100 text-emerald-950 backdrop:bg-black/40 dark:bg-emerald-950 dark:text-white"
      @click="$event.target === menu && close()"
    >
      <div class="flex flex-col h-full p-4 overflow-y-auto">
        <div class="flex items-center pt-2 pb-4 pl-1">
          <button
            type="button"
            class="flex items-center justify-center p-2 mr-4 h-8 w-8 hover:bg-emerald-200 dark:hover:bg-emerald-800"
            aria-label="Close menu"
            @click="close"
          >
            <span
              class="font-mono"
              aria-hidden="true"
            >x</span>
          </button>
          <span id="menu-title">Menu</span>
        </div>
        <ul class="flex-1">
          <li class="menu-item">
            <NuxtLink
              to="/dashboard"
              class="block ml-1"
              :aria-current="section === 'dashboard' ? 'page' : undefined"
              @click="close"
            >
              Dashboard
            </NuxtLink>
          </li>
          <li class="menu-item">
            <NuxtLink
              to="/frameworks"
              class="block ml-1"
              :aria-current="section === 'frameworks' ? 'page' : undefined"
              @click="close"
            >
              Frameworks
            </NuxtLink>
          </li>
          <li class="menu-item">
            <span class="block ml-1">Movies</span>
          </li>
          <li class="menu-item">
            <span class="block ml-1">People</span>
          </li>
        </ul>
      </div>
    </dialog>
    <slot />
  </div>
</template>
