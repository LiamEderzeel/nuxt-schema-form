<script lang="ts" setup>
import { computed } from 'vue'
import { useFieldText } from '../composables/useFieldText'

const props = defineProps<{
  id: string
  i18nKey?: string
  title?: string
  description?: string
  placeholder?: string
  jsonSchemaPath: string
  items: {
    id: string
  i18nKey?: string
    enum: string[]
    enum_titles?: string[]
  }
  modelValue: string[]
  isRequired: boolean
  minItems?: number
  maxItems?: number
  edit?: boolean
  editInline?: boolean
}>()
const text = useFieldText(props)

const options = computed(() => text.enumOptions(props.items.enum, props.items.enum_titles))

const value = defineModel<string[]>({ required: true })
</script>

<template>
  <div>
    <UFormField
      :label="text.label.value"
      :hint="text.hint.value"
      :description="text.description.value"
      :name="props.id"
    >
      <USelect
        v-model="value"
        :placeholder="text.placeholder.value || text.t('$form.select', 'Make a selection')"
        :items="options"
        multiple
        value-attribute="value"
        option-attribute="key"
        class="w-full"
      />
    </UFormField>
  </div>
</template>
