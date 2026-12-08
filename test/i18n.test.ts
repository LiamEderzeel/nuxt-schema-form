import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import {
  chainTranslators,
  createMessagesTranslator,
  createTranslator,
  createVueI18nTranslator,
  fieldKey,
  findVueI18n,
  interpolate,
  resolveLocale
} from '../src/runtime/utils/i18n'
import type { Translate } from '../src/runtime/types'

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

describe('createVueI18nTranslator', () => {
  const messages: Record<string, Record<string, string>> = {
    nl: { 'name.title': 'Naam' },
    en: { 'name.title': 'Name', 'name.description': 'Your {what}' }
  }
  const i18n = (locale: string, fallbackLocale?: unknown) => ({
    locale: ref(locale),
    fallbackLocale: ref(fallbackLocale),
    te: (key: string, l = locale) => key in (messages[l] ?? {}),
    t: (key: string, params: Record<string, unknown>) =>
      interpolate((messages[locale]?.[key] ?? messages.en?.[key])!, params)
  })

  it('translates existing keys', () => {
    expect(createVueI18nTranslator(i18n('nl'))('name.title')).toBe('Naam')
  })

  it('returns undefined for missing keys so the schema value is used', () => {
    expect(createVueI18nTranslator(i18n('nl'))('name.description')).toBeUndefined()
  })

  it('honors vue-i18n fallback locales', () => {
    expect(createVueI18nTranslator(i18n('nl', 'en'))('name.description', { what: 'name' })).toBe('Your name')
    expect(createVueI18nTranslator(i18n('nl', ['de', 'en']))('name.description', { what: 'x' })).toBe('Your x')
  })
})

describe('chainTranslators', () => {
  it('uses the first translator with a result', () => {
    const a: Translate = key => (key === 'a' ? 'A1' : undefined)
    const b: Translate = key => (key === 'a' ? 'A2' : key === 'b' ? 'B2' : undefined)
    const t = chainTranslators(undefined, a, b)
    expect(t('a')).toBe('A1')
    expect(t('b')).toBe('B2')
    expect(t('c')).toBeUndefined()
  })
})

describe('resolveLocale', () => {
  it('prefers the option, then vue-i18n, then the fallback locale, then en', () => {
    expect(resolveLocale({ locale: 'nl', fallbackLocale: 'de' }, 'fr')).toBe('nl')
    expect(resolveLocale({ fallbackLocale: 'de' }, 'fr')).toBe('fr')
    expect(resolveLocale({ fallbackLocale: 'de' })).toBe('de')
    expect(resolveLocale({})).toBe('en')
  })
})

describe('findVueI18n', () => {
  const composer = { te: () => true, t: () => '', locale: ref('en') }
  const host = (nuxt: unknown, property: unknown) => ({
    $i18n: nuxt,
    vueApp: { config: { globalProperties: { $i18n: property } } }
  })

  it('prefers the composer on the nuxt app', () => {
    expect(findVueI18n(host(composer, { locale: ref('en') }))).toBe(composer)
  })

  it('uses `$i18n.global` for plain vue-i18n', () => {
    expect(findVueI18n(host(undefined, { global: composer }))).toBe(composer)
  })

  it('uses a legacy `$i18n` that has te', () => {
    expect(findVueI18n(host(undefined, composer))).toBe(composer)
  })

  it('returns undefined when vue-i18n is not installed', () => {
    expect(findVueI18n(host(undefined, undefined))).toBeUndefined()
    expect(findVueI18n(host(undefined, { locale: ref('en') }))).toBeUndefined()
  })
})

describe('createTranslator', () => {
  const libMessages: Record<string, string> = { 'name.title': 'Name (lib en)' }
  const lib = {
    locale: ref('en'),
    te: (key: string) => key in libMessages,
    t: (key: string) => libMessages[key]!
  }
  const messages = { nl: { 'name.title': 'Naam', 'name.description': 'Omschrijving' } }

  it('asks vue-i18n first when the form follows the app locale', () => {
    const t = createTranslator({ messages: { en: { 'name.description': 'Description' } } }, lib)
    expect(t('name.title')).toBe('Name (lib en)')
    expect(t('name.description')).toBe('Description')
  })

  it('skips vue-i18n when the form asks for another locale', () => {
    const t = createTranslator({ locale: 'nl', messages }, lib)
    expect(t('name.title')).toBe('Naam')
  })

  it('still consults vue-i18n when the explicit locale matches', () => {
    expect(createTranslator({ locale: 'en', messages }, lib)('name.title')).toBe('Name (lib en)')
  })

  it('puts an explicit translate function first', () => {
    expect(createTranslator({ translate: () => 'custom' }, lib)('name.title')).toBe('custom')
  })

  it('works without vue-i18n', () => {
    expect(createTranslator({ locale: 'nl', messages })('name.title')).toBe('Naam')
  })
})
