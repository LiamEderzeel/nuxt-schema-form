<script lang="ts" setup>
import { computed } from 'vue'
import { useFieldText } from '../composables/useFieldText'

const props = defineProps<{
  id: string
  i18nKey?: string
  title?: string
  description?: string
  placeholder?: string
  enum: string[]
  enum_titles?: string[]
  isRequired: boolean
}>()
const text = useFieldText(props)

const options = computed(() => text.enumOptions(props.enum, props.enum_titles))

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
      <USelect
        :placeholder="text.placeholder.value || text.t('$form.select', 'Make a selection')"
        :items="options"
        value-attribute="value"
        option-attribute="key"
        class="w-full"
        :modelValue="value || ''"
        @update:modelValue="value = $event"
      />
    </UFormField>
  </div>
</template>
