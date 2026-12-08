export type CustomValidation = {
  field: string
  message: string
  validate(state: any): boolean
}

export type PropertiesType = {
  title?: string
  properties: {
    [key: string]: unknown
  }
  [key: string]: unknown
}

export type LayoutField = string | { key: string; width?: number }

export type Layout = (LayoutField | LayoutField[])[]

export type Messages = { [key: string]: string | Messages }

/** Returns the translation for `key`, or `undefined` when there is none. */
export type Translate = (key: string, params?: Record<string, unknown>) => string | undefined

export type I18nOptions = {
  locale?: string
  fallbackLocale?: string
  /** Display format of date fields, defaults to `{ dateStyle: 'medium' }` */
  dateFormat?: Intl.DateTimeFormatOptions
  messages?: Record<string, Messages>
  /** Takes precedence over `messages`; use it to plug in any i18n library */
  translate?: Translate
}
