<script setup lang="ts">
definePageMeta({ name: 'Frameworks', layout: false });
const route = useRoute();
const filter = useFilter();
const open = useOpenFramework();
const { data: frameworks, error } = await useFrameworkList();
if (error.value) throw createError(error.value);

const child = computed(() => route.matched[1]?.name as string | undefined);
const hasId = computed(() => route.params.id !== undefined);
const selectedId = computed(() => (hasId.value && open.value?.id === parseId(route.params.id) ? open.value?.id : undefined));
const panel = computed(() => (hasId.value && !open.value ? 'Not found' : child.value));
const filterOpen = computed(() => child.value === 'Filter');
</script>

<template>
  <NuxtLayout
    name="workflow"
    :panel="panel"
  >
    <WorkflowPanel
      name="Frameworks"
      :last="!child"
    >
      <UCard>
        <template #header>
          <WorkflowPanelHeader>Frameworks</WorkflowPanelHeader>
          <div class="flex-1 flex gap-4 justify-end">
            <UButton
              variant="secondary"
              :to="{ path: filterOpen ? '/frameworks' : '/frameworks/filter', query: filter }"
              aria-label="Filter"
              title="Filter"
            >
              F
            </UButton>
            <UButton
              variant="primary"
              :to="{ path: '/frameworks/new', query: filter }"
            >
              ADD
            </UButton>
          </div>
        </template>
        <template #default>
          <FrameworkList
            :frameworks="frameworks ?? []"
            :selected-id="selectedId"
          />
        </template>
        <template #footer>
          <FrameworkListFooter :count="frameworks?.length ?? 0" />
        </template>
      </UCard>
    </WorkflowPanel>
    <NuxtPage />
    <FrameworkDeleteDialog />
  </NuxtLayout>
</template>
