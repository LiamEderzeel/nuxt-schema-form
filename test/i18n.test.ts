import { describe, expect, it } from 'vitest'
import { createMessagesTranslator, fieldKey, interpolate } from '../src/runtime/utils/i18n'

describe('fieldKey', () => {
  it('replaces array indices with $item', () => {
    expect(fieldKey('items[0].tags[12].name')).toBe('items.$item.tags.$item.name')
    expect(fieldKey('items[3]')).toBe('items.$item')
  })

  it('prefers the i18nKey override', () => {
    expect(fieldKey('items[0].name', 'custom.name')).toBe('custom.name')
  })
})

describe('interpolate', () => {
  it('replaces known params and keeps unknown ones', () => {
    expect(interpolate('{min} to {max} {x}', { min: 1, max: 5 })).toBe('1 to 5 {x}')
  })

  it('returns the message without params', () => {
    expect(interpolate('hello {name}')).toBe('hello {name}')
  })
})

describe('createMessagesTranslator', () => {
  const messages = {
    nl: { name: { title: 'Naam' }, 'flat.key': 'Plat' },
    en: { name: { title: 'Name', description: 'Your {what}' } }
  }
  const t = createMessagesTranslator({ locale: 'nl', fallbackLocale: 'en', messages })

  it('resolves nested and flat keys in the active locale', () => {
    expect(t('name.title')).toBe('Naam')
    expect(t('flat.key')).toBe('Plat')
  })

  it('falls back to the fallback locale', () => {
    expect(t('name.description', { what: 'name' })).toBe('Your name')
  })

  it('returns undefined when nothing matches', () => {
    expect(t('name')).toBeUndefined()
    expect(t('missing.key')).toBeUndefined()
  })

  it('returns undefined without messages', () => {
    expect(createMessagesTranslator({ locale: 'nl' })('name.title')).toBeUndefined()
  })
})
