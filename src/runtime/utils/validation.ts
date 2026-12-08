import type { CustomValidation, Translate } from '../types'

export type CustomValidationError = {
  name: string
  message: string
}

export function getCustomValidationErrors(
  customValidation: CustomValidation[] | undefined,
  state: unknown,
  translate?: Translate
): CustomValidationError[] {
  if (!customValidation) return []

  return customValidation
    .filter(({ validate }) => !validate(state))
    .map(({ field, message }) => ({ name: field, message: translate?.(message, { field }) ?? message }))
}

type SchemaNode = {
  type?: unknown
  enum?: unknown[]
  properties?: Record<string, SchemaNode>
  items?: SchemaNode
}

const isString = ({ type }: SchemaNode) => [type].flat().includes('string')

/**
 * Yup checks `enum` before `required`, so an empty select would fail as an invalid choice instead of as missing,
 * and an optional one would block submit. Returns a copy for validation, the rendered schema stays untouched.
 */
export function allowEmptyEnums<T extends object>(schema: T): T {
  const visit = (node: SchemaNode): SchemaNode => ({
    ...node,
    ...(node.enum && isString(node) && !node.enum.includes('') && { enum: ['', ...node.enum] }),
    ...(node.properties && {
      properties: Object.fromEntries(Object.entries(node.properties).map(([key, child]) => [key, visit(child)]))
    }),
    ...(node.items?.properties && { items: visit(node.items) })
  })

  return visit(schema) as T
}
