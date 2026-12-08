<script lang="ts" setup>
import { useFieldText } from '../composables/useFieldText'
const props = defineProps<{
  id: string
  i18nKey?: string
  title?: string
  description?: string
  placeholder?: string
  type: string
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
      <UInput v-model="value" :type="props.type" :placeholder="text.placeholder.value" class="w-full" />
    </UFormField>
  </div>
</template>
