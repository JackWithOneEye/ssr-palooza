<script setup lang="ts">
const route = useRoute();
const filter = useFilter();
const values = ref({ orderBy: 'name', name: '', description: '', isPoop: '' });

watch(filter, (query) => {
    values.value = {
        orderBy: query.orderBy === 'id' ? 'id' : 'name',
        name: query.name ?? '',
        description: query.description ?? '',
        isPoop: query.isPoop === 'true' || query.isPoop === 'false' ? query.isPoop : '',
    };
}, { immediate: true });

function apply(event: SubmitEvent) {
    const form = new FormData(event.target as HTMLFormElement);
    navigateTo({ path: route.path, query: filterQuery(Object.fromEntries(form)) });
}
</script>

<template>
  <UCard>
    <template #header>
      <WorkflowPanelHeader>Filter</WorkflowPanelHeader>
    </template>
    <form
      class="flex flex-col h-full"
      action="/frameworks/filter"
      @submit.prevent="apply"
    >
      <div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
        <FormSelect
          v-model="values.orderBy"
          label="Order by"
          name="orderBy"
          :options="[{ value: 'id', label: 'ID' }, { value: 'name', label: 'Name' }]"
        />
        <FormInput
          v-model="values.name"
          label="Name"
          name="name"
        />
        <FormInput
          v-model="values.description"
          label="Description"
          name="description"
        />
        <FormSelect
          v-model="values.isPoop"
          label="&#x1F4A9;?"
          name="isPoop"
          :options="[{ value: '', label: '-' }, { value: 'true', label: 'yes' }, { value: 'false', label: 'no' }]"
        />
      </div>
      <div class="flex justify-end gap-4 p-4">
        <UButton
          variant="secondary"
          type="submit"
          form="framework-filter-reset"
        >
          RESET
        </UButton>
        <UButton
          variant="primary"
          type="submit"
        >
          SUBMIT
        </UButton>
      </div>
    </form>
    <form
      id="framework-filter-reset"
      action="/frameworks/filter"
      @submit.prevent="apply"
    />
  </UCard>
</template>
