<script lang="ts" setup>
import { useFieldText } from '../composables/useFieldText'
const props = defineProps<{
  id: string
  i18nKey?: string
  title?: string
  description?: string
  type: string
  minimum?: number
  maximum?: number
  isRequired: boolean
}>()
const text = useFieldText(props)

const value = defineModel<number>({ required: true, default: 0 })
</script>

<template>
  <div>
    <UFormField
      :label="text.label.value"
      :hint="text.hint.value"
      :description="text.description.value"
      :name="props.id"
    >
      <USlider class="mt-2" :min="props.minimum" :max="props.maximum" :step="1" v-model="value" tooltip />
    </UFormField>
  </div>
</template>
