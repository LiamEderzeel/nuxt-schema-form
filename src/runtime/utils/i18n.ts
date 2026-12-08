import { unref } from 'vue'
import type { MaybeRef } from 'vue'
import type { I18nOptions, Messages, Translate } from '../types'

/** Array indices become `$item` so every row shares one translation, distinct from the array's own key. */
export function fieldKey(id: string, i18nKey?: string): string {
  return i18nKey ?? id.replace(/\[\d+\]/g, '.$item')
}

export function interpolate(message: string, params?: Record<string, unknown>): string {
  if (!params) return message
  return message.replace(/\{(\w+)\}/g, (match: string, name: string) => (name in params ? String(params[name]) : match))
}

function lookup(messages: Messages | undefined, key: string): string | undefined {
  if (!messages) return undefined
  if (typeof messages[key] === 'string') return messages[key]

  let node: string | Messages | undefined = messages
  for (const part of key.split('.')) {
    if (typeof node !== 'object') return undefined
    node = node[part]
  }
  return typeof node === 'string' ? node : undefined
}

export function createMessagesTranslator({ locale, fallbackLocale, messages = {} }: I18nOptions): Translate {
  return (key, params) => {
    const message = lookup(messages[locale ?? ''], key) ?? lookup(messages[fallbackLocale ?? ''], key)
    return message === undefined ? undefined : interpolate(message, params)
  }
}

export function resolveLocale(options: I18nOptions, vueI18nLocale?: string): string {
  return options.locale ?? vueI18nLocale ?? options.fallbackLocale ?? 'en'
}

/** The part of the vue-i18n instance (Composer or legacy) we rely on. */
export type VueI18nLike = {
  t: (key: string, params: Record<string, unknown>) => string
  te: (key: string, locale?: string) => boolean
  locale: MaybeRef<string>
  fallbackLocale?: MaybeRef<unknown>
}

type I18nHost = { $i18n?: unknown; vueApp: { config: { globalProperties: { $i18n?: unknown } } } }

/**
 * `@nuxtjs/i18n` exposes the composer as `$i18n` on the nuxt app and replaces the global property with its own
 * object; plain vue-i18n keeps the composer at `$i18n.global`.
 */
export function findVueI18n({ $i18n, vueApp }: I18nHost): VueI18nLike | undefined {
  const property = vueApp.config.globalProperties.$i18n as { global?: unknown } | undefined
  const candidates = [$i18n, property?.global, property]
  return candidates.find((candidate): candidate is VueI18nLike => typeof (candidate as VueI18nLike)?.te === 'function')
}

export function createVueI18nTranslator(i18n: VueI18nLike): Translate {
  return (key, params) => {
    const fallbacks = [unref(i18n.fallbackLocale)].flat().filter(locale => typeof locale === 'string')
    // `te` ignores fallback locales, but `t` honors them
    const exists = i18n.te(key) || fallbacks.some(locale => i18n.te(key, locale))
    return exists ? i18n.t(key, params ?? {}) : undefined
  }
}

/** Uses the first translator that has a translation. */
export function chainTranslators(...translators: (Translate | undefined)[]): Translate {
  return (key, params) => {
    for (const translate of translators) {
      const message = translate?.(key, params)
      if (message !== undefined) return message
    }
    return undefined
  }
}

/**
 * vue-i18n is skipped when the form asks for another locale than the app's, otherwise two languages would mix.
 */
export function createTranslator(options: I18nOptions & { translate?: Translate }, vueI18n?: VueI18nLike): Translate {
  const { translate, ...messageOptions } = options
  const locale = resolveLocale(options, vueI18n && unref(vueI18n.locale))
  const useVueI18n = vueI18n && locale === unref(vueI18n.locale)

  return chainTranslators(
    translate,
    useVueI18n ? createVueI18nTranslator(vueI18n) : undefined,
    createMessagesTranslator({ ...messageOptions, locale })
  )
}
