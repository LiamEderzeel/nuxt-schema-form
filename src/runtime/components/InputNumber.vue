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
      <UInputNumber
        v-model="value"
        class="w-full"
        orientation="vertical"
        :min="minimum"
        :max="maximum"
        :step="0.01"
        :stepSnapping="props.type === 'integer'"
        :format-options="{
          minimumFractionDigits: props.type === 'number' ? 1 : undefined
        }"
      />
    </UFormField>
  </div>
</template>
