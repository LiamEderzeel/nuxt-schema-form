import { computed } from 'vue'
import { useSchemaT } from './useSchemaT'
import { fieldKey } from '../utils/i18n'

type FieldProps = {
  id: string
  i18nKey?: string
  title?: string
  description?: string
  placeholder?: string
  isRequired?: boolean
}

/** Translated texts of a field; each falls back to the schema value, then to the built-in default. */
export function useFieldText(props: FieldProps) {
  const { t } = useSchemaT()
  const key = computed(() => {
    const path = fieldKey(props.id, props.i18nKey)
    return path ? `${path}.` : ''
  })

  const title = computed(() => t(`${key.value}title`, props.title))

  return {
    t,
    key,
    title,
    label: computed(() => title.value || props.id),
    description: computed(() => t(`${key.value}description`, props.description)),
    placeholder: computed(() => t(`${key.value}placeholder`, props.placeholder)),
    hint: computed(() => (props.isRequired ? undefined : t('$form.optional', 'optional'))),
    enumOptions: (values: string[], titles?: string[]) =>
      values.map((value, i) => ({ value, label: t(`${key.value}enum.${value}`, titles?.[i] ?? value) }))
  }
}
