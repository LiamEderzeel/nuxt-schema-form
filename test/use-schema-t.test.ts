import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import { computed } from 'vue'
import { defaultDateFormat, i18nContextKey, useSchemaT } from '../src/runtime/composables/useSchemaT'
import type { Translate } from '../src/runtime/types'

function run(translate?: Translate, locale = 'nl') {
  const app = createApp({})
  if (translate) {
    const dateFormat = computed(() => ({ dateStyle: 'long' as const }))
    app.provide(i18nContextKey, { translate, locale: computed(() => locale), dateFormat })
  }
  return app.runWithContext(() => useSchemaT())
}

describe('useSchemaT', () => {
  it('uses the translation when present', () => {
    const { t } = run(key => (key === 'a.title' ? 'Titel' : undefined))
    expect(t('a.title', 'Title')).toBe('Titel')
  })

  it('falls back to the given value, interpolated', () => {
    const { t } = run(() => undefined)
    expect(t('a.title', 'Hi {n}', { n: 1 })).toBe('Hi 1')
    expect(t('a.title')).toBeUndefined()
  })

  it('returns the fallback without a provider', () => {
    expect(run().t('a.title', 'Title')).toBe('Title')
  })

  it('exposes the provided locale and date format', () => {
    const { locale, dateFormat } = run(() => undefined)
    expect(locale.value).toBe('nl')
    expect(dateFormat.value).toEqual({ dateStyle: 'long' })
  })

  it('defaults to en and a medium date format without a provider', () => {
    const { locale, dateFormat } = run()
    expect(locale.value).toBe('en')
    expect(dateFormat.value).toEqual(defaultDateFormat)
  })
})
