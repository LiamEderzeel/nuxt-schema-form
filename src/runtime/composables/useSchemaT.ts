import { computed, inject } from 'vue'
import type { ComputedRef, InjectionKey } from 'vue'
import type { Translate } from '../types'
import { interpolate, resolveLocale } from '../utils/i18n'

export type I18nContext = {
  translate: Translate
  locale: ComputedRef<string>
  dateFormat: ComputedRef<Intl.DateTimeFormatOptions>
}

export const i18nContextKey: InjectionKey<I18nContext> = Symbol('schema-form-i18n')

export const defaultDateFormat: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }

/** Translates `key`, falling back to `fallback` (the schema value or the built-in English text). */
export function useSchemaT() {
  const context = inject(i18nContextKey, undefined)

  const t = (key: string, fallback?: string, params?: Record<string, unknown>) =>
    context?.translate(key, params) ?? (fallback === undefined ? undefined : interpolate(fallback, params))

  return {
    t,
    locale: computed(() => context?.locale.value ?? resolveLocale({})),
    dateFormat: computed(() => context?.dateFormat.value ?? defaultDateFormat)
  }
}
