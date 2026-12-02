import type { Config } from '@ederzeel/json-schema-yup-transformer'
import type { Translate } from '../types'

type ConfigErrors = NonNullable<Config['errors']>
type SchemaNode = {
  type?: unknown
  i18nKey?: string
  properties?: Record<string, SchemaNode>
  items?: SchemaNode
}

const keywords = [
  'required',
  'const',
  'enum',
  'format',
  'minLength',
  'maxLength',
  'pattern',
  'regex',
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
  'minItems',
  'maxItems',
  'contains',
  'tuple',
  'uniqueItems'
]
const dataTypes = ['string', 'number', 'integer', 'boolean', 'array', 'object']

/** Tries `<field>.errors.<keyword>` first, then `$form.errors.<keyword>`; `undefined` keeps the transformer's message. */
function fieldMessages(fieldKey: string, translate: Translate) {
  const message = (keyword: string, extra?: Record<string, unknown>) => (args: unknown) => {
    const [name, params] = args as [string, Record<string, unknown>]
    const label = translate(`${fieldKey}.title`) ?? params.title ?? name
    const values = { ...params, ...extra, label }
    return (translate(`${fieldKey}.errors.${keyword}`, values) ?? translate(`$form.errors.${keyword}`, values))!
  }

  return {
    ...Object.fromEntries(keywords.map(keyword => [keyword, message(keyword)])),
    ...Object.fromEntries(dataTypes.map(type => [type, message('type', { type })]))
  }
}

function setAtPath(target: ConfigErrors, path: string[], value: object) {
  const parent = path.slice(0, -1).reduce<ConfigErrors>((node, key) => (node[key] ??= {}) as ConfigErrors, target)
  const last = path[path.length - 1]!
  parent[last] = { ...(parent[last] as object), ...value }
}

/**
 * Builds the `errors` config of json-schema-yup-transformer, mirroring how it paths fields
 * (`properties` and `items` are skipped) and how components derive their i18n keys.
 */
export function buildErrorConfig(schema: SchemaNode, translate: Translate): ConfigErrors {
  const errors: ConfigErrors = {}

  const visitProperties = ({ properties = {} }: SchemaNode, path: string[], key: string) => {
    for (const [name, node] of Object.entries(properties)) {
      // the transformer joins and re-splits paths on `.`, so a dotted name is several segments to it
      visit(node, [...path, ...name.split('.')], node.i18nKey ?? (key ? `${key}.${name}` : name))
    }
  }

  const visit = (node: SchemaNode, path: string[], key: string) => {
    if (node.properties) return visitProperties(node, path, key)
    if (node.type) setAtPath(errors, path, fieldMessages(key, translate))
    if (node.items?.properties) visitProperties(node.items, path, `${key}.$item`)
  }

  visitProperties(schema, [], schema.i18nKey ?? '')
  return errors
}

/** Deep merge in which `override` wins. */
export function mergeErrors(base: ConfigErrors, override: ConfigErrors = {}): ConfigErrors {
  const result: ConfigErrors = { ...base }
  for (const [key, value] of Object.entries(override)) {
    const current = result[key]
    const bothNodes = typeof value === 'object' && typeof current === 'object'
    result[key] = bothNodes ? mergeErrors(current as ConfigErrors, value as ConfigErrors) : value
  }
  return result
}
