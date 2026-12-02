import { inject } from 'vue'
import type { InjectionKey } from 'vue'
import type { Translate } from '../types'
import { interpolate } from '../utils/i18n'

export const translateKey: InjectionKey<Translate> = Symbol('schema-form-translate')

/** Translates `key`, falling back to `fallback` (the schema value or the built-in English text). */
export function useSchemaT() {
  const translate = inject(translateKey, undefined)

  const t = (key: string, fallback?: string, params?: Record<string, unknown>) =>
    translate?.(key, params) ?? (fallback === undefined ? undefined : interpolate(fallback, params))

  return { t }
}
