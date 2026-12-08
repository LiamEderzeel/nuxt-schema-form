<script lang="ts" setup>
import { useFieldText } from '../composables/useFieldText'
const props = defineProps<{
  id: string
  i18nKey?: string
  title?: string
  description?: string
  placeholder?: string
  isRequired: boolean
}>()
const text = useFieldText(props)

const value = defineModel<string>({ default: '' })
</script>

<template>
  <div>
    <UFormField
      :label="text.label.value"
      :hint="text.hint.value"
      :description="text.description.value"
      :name="props.id"
    >
      <UTextarea class="w-full" :placeholder="text.placeholder.value" :modelValue="value || ''" @update:modelValue="value = $event" />
    </UFormField>
  </div>
</template>
