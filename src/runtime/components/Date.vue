<script lang="ts" setup>
import { useFieldText } from '../composables/useFieldText'
import { useSchemaT } from '../composables/useSchemaT'
import { computed, ref, watch } from 'vue'
import { CalendarDate, DateFormatter, getLocalTimeZone } from '@internationalized/date'

const props = defineProps<{
  id: string
  i18nKey?: string
  title?: string
  description?: string
  isRequired: boolean
}>()
const text = useFieldText(props)

const { locale, dateFormat } = useSchemaT()
const df = computed(() => new DateFormatter(locale.value, dateFormat.value))

const value = defineModel<string>({ required: true, default: new Date().toISOString() })
const valueDate = new Date(value.value)
const date = ref(new CalendarDate(valueDate.getFullYear(), valueDate.getMonth() + 1, valueDate.getDate()))

watch(date, () => {
  value.value = date.value.toDate(getLocalTimeZone()).toISOString()
})
const open = ref(false)
</script>

<template>
  <div>
    <UFormField
      :label="text.label.value"
      :hint="text.hint.value"
      :description="text.description.value"
      :name="props.id"
    >
      <UPopover v-model:open="open">
        <UButton color="neutral" variant="subtle" icon="i-lucide-calendar" class="w-full" @click="() => (open = true)">
          {{ value ? df.format(date.toDate(getLocalTimeZone())) : text.t('$form.selectDate', 'Select a date') }}
        </UButton>

        <template #content>
          <UCalendar v-model="date" class="p-2" @update:modelValue="() => (open = false)" />
        </template>
      </UPopover>
    </UFormField>
  </div>
</template>
