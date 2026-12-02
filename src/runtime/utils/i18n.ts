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
