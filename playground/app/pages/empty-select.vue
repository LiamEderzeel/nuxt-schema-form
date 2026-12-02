<script lang="ts" setup>
import formSchema from '@/assets/schema-empty-select.json'

const state = ref({ requiredSelect: '', optionalSelect: '' })
</script>

<template>
  <div class="p-8 space-y-4">
    <SForm v-model="state" :schema="formSchema" />
    <pre>{{ state }}</pre>
  </div>
</template>
