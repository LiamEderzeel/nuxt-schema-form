<script lang="ts" setup>
import { useFieldText } from '../composables/useFieldText'
const props = defineProps<{
  id: string
  i18nKey?: string
  title?: string
  description?: string
  isRequired: boolean
}>()
const text = useFieldText(props)

const value = defineModel<boolean>({ required: true })
</script>

<template>
  <div>
    <UFormField
      :label="text.label.value"
      :hint="text.hint.value"
      :description="text.description.value"
      :name="props.id"
    >
      <USwitch v-model="value" />
    </UFormField>
  </div>
</template>
