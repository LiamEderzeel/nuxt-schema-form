<script lang="ts" setup>
import SComponent from './Component.vue'
import convertToYup from '@ederzeel/json-schema-yup-transformer'
import type { JsonSchema } from 'json-schema-library'
import { computed, nextTick, provide, ref, unref, watch } from 'vue'
import { useNuxtApp, useRuntimeConfig } from '#imports'
import type { Config } from '@ederzeel/json-schema-yup-transformer'
import type { CustomValidation, I18nOptions, Translate } from '#schema-form-types'
import { allowEmptyEnums, getCustomValidationErrors } from '../utils/validation'
import { buildErrorConfig, mergeErrors } from '../utils/errors'
import { chainTranslators, createMessagesTranslator, createVueI18nTranslator, resolveLocale } from '../utils/i18n'
import type { VueI18nLike } from '../utils/i18n'
import { defaultDateFormat, i18nContextKey } from '../composables/useSchemaT'

const props = defineProps<{
  schema: JsonSchema
  options?: { customValidation?: CustomValidation[]; jsonSchemaYupTransfromer?: Config; i18n?: I18nOptions }
}>()

const defaultI18n = (useRuntimeConfig().public.schemaForm as { i18n?: I18nOptions } | undefined)?.i18n
// Present when vue-i18n or @nuxtjs/i18n is installed
const vueI18n = useNuxtApp().vueApp.config.globalProperties.$i18n as VueI18nLike | undefined
const i18nOptions = computed(() => ({ ...defaultI18n, ...props.options?.i18n }))
const locale = computed(() => resolveLocale(i18nOptions.value, vueI18n && unref(vueI18n.locale)))
const translator = computed(() => {
  const { translate, ...options } = i18nOptions.value
  return chainTranslators(
    translate,
    vueI18n && createVueI18nTranslator(vueI18n),
    createMessagesTranslator({ ...options, locale: locale.value })
  )
})
const translate: Translate = (key, params) => translator.value(key, params)
provide(i18nContextKey, {
  translate,
  locale,
  dateFormat: computed(() => i18nOptions.value.dateFormat ?? defaultDateFormat)
})

const value = defineModel<Record<string, unknown>>({ required: true })
const formRef = ref()

const emit = defineEmits(['submit'])

async function onSubmit(_event: unknown) {
  emit('submit', value.value)
}

// Messages are resolved while converting, so a locale change rebuilds the schema
const formValidationSchema = computed(() => {
  const config = props.options?.jsonSchemaYupTransfromer ?? {}
  const schema = allowEmptyEnums(props.schema)
  return convertToYup(schema, {
    ...config,
    errors: mergeErrors(buildErrorConfig(schema, translate), config.errors)
  })
})

watch(
  formValidationSchema,
  async () => {
    await nextTick()
    if (formRef.value?.errors?.length) formRef.value.validate({ silent: true })
  },
  { flush: 'post' }
)

// UForm runs this alongside the schema, so custom checks also block submit and show live errors
const validateCustom = (state: Record<string, unknown>) =>
  getCustomValidationErrors(props.options?.customValidation, state, translate)

const validateFields = async (fields: string[]) => {
  let allValid = true
  for (const field of fields) {
    try {
      if (!(await formRef.value.validate({ name: field, silent: true }))) {
        allValid = false
      }
    } catch (err) {
      console.log(err)
      return false
    }
  }

  return allValid
}

const submit = () => {
  formRef.value.submit()
}

defineExpose({
  submit
})
const isHidden = ref(false)
const setHidden = (value: boolean) => (isHidden.value = value)
</script>

<template>
  <div>
    <!-- {{ formRef ? formRef.errors : undefined }} -->
    <div id="test-teleport" class="top-0 w-full h-full">
      <UForm
        class="overflow-auto"
        ref="formRef"
        :state="value"
        :schema="formValidationSchema"
        :validate="validateCustom"
        autocomplete="on"
        @submit="onSubmit"
        v-show="!isHidden"
      >
        <SComponent
          v-model="value"
          v-bind="schema"
          :validate-fields="validateFields"
          :setHidden="setHidden"
          @submit="submit"
          :isRequired="true"
        />
        <slot />

        <div class="mt-4 flex gap-2 justify-end">
          <slot name="submit">
            <UButton class="btn mt-4" type="submit"> {{ translate('$form.submit') ?? 'Submit' }} </UButton>
          </slot>
        </div>
      </UForm>
    </div>
  </div>
</template>
