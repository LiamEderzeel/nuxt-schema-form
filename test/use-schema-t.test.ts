import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import { translateKey, useSchemaT } from '../src/runtime/composables/useSchemaT'
import type { Translate } from '../src/runtime/types'

function run(translate?: Translate) {
  const app = createApp({})
  if (translate) app.provide(translateKey, translate)
  return app.runWithContext(() => useSchemaT().t)
}

describe('useSchemaT', () => {
  it('uses the translation when present', () => {
    const t = run(key => (key === 'a.title' ? 'Titel' : undefined))
    expect(t('a.title', 'Title')).toBe('Titel')
  })

  it('falls back to the given value, interpolated', () => {
    const t = run(() => undefined)
    expect(t('a.title', 'Hi {n}', { n: 1 })).toBe('Hi 1')
    expect(t('a.title')).toBeUndefined()
  })

  it('returns the fallback without a provider', () => {
    expect(run()('a.title', 'Title')).toBe('Title')
  })
})
