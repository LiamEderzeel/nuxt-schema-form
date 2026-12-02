import convertToYup from '@ederzeel/json-schema-yup-transformer'
import { describe, expect, it } from 'vitest'
import { allowEmptyEnums, getCustomValidationErrors } from '../src/runtime/utils/validation'
import type { CustomValidation } from '../src/runtime/types'

type State = { misc: { permission?: boolean; name?: string } }

const permission: CustomValidation = {
  field: 'misc.permission',
  message: 'Permission is required',
  validate: (state: State) => state.misc.permission === true
}

const name: CustomValidation = {
  field: 'misc.name',
  message: 'Name must not be admin',
  validate: (state: State) => state.misc.name !== 'admin'
}

describe('getCustomValidationErrors', () => {
  it('returns no errors without custom validation', () => {
    expect(getCustomValidationErrors(undefined, {})).toEqual([])
    expect(getCustomValidationErrors([], {})).toEqual([])
  })

  it('returns no errors when every check passes', () => {
    const state = { misc: { permission: true, name: 'Liam' } }

    expect(getCustomValidationErrors([permission, name], state)).toEqual([])
  })

  it('returns an error named after the field for each failing check', () => {
    const state = { misc: { permission: false, name: 'admin' } }

    expect(getCustomValidationErrors([permission, name], state)).toEqual([
      { name: 'misc.permission', message: 'Permission is required' },
      { name: 'misc.name', message: 'Name must not be admin' }
    ])
  })

  it('passes the whole form state to each check', () => {
    const state = { misc: { permission: true } }
    const received: unknown[] = []
    const spy: CustomValidation = {
      field: 'misc.permission',
      message: 'unused',
      validate: value => {
        received.push(value)
        return true
      }
    }

    getCustomValidationErrors([spy], state)

    expect(received).toEqual([state])
  })

  it('translates messages and falls back to the literal text', () => {
    const translate = (key: string, params?: Record<string, unknown>) =>
      key === 'Permission is required' ? `nl:${String(params?.field)}` : undefined

    expect(getCustomValidationErrors([permission, name], { misc: { name: 'admin' } }, translate)).toEqual([
      { name: 'misc.permission', message: 'nl:misc.permission' },
      { name: 'misc.name', message: 'Name must not be admin' }
    ])
  })
})

describe('allowEmptyEnums', () => {
  const object = (properties: Record<string, object>, required: string[] = []) => ({ type: 'object', required, properties })
  const size = { type: 'string', enum: ['s', 'm'] }

  const messages = async (schema: object, data: object) => {
    try {
      await convertToYup(allowEmptyEnums(schema), {})!.validate(data, { abortEarly: false })
      return []
    } catch (e) {
      return (e as { errors: string[] }).errors
    }
  }

  it('reports an empty required select as required', async () => {
    expect(await messages(object({ size }, ['size']), { size: '' })).toEqual(['Size is required'])
  })

  it('accepts an empty optional select', async () => {
    expect(await messages(object({ size }), { size: '' })).toEqual([])
  })

  it('still rejects values that are not an option', async () => {
    expect(await messages(object({ size }, ['size']), { size: 'x' })).toEqual([
      'Size does not match any of the enumerables'
    ])
  })

  it('handles nested objects and array items', async () => {
    const schema = object({
      address: object({ size }),
      rows: { type: 'array', items: object({ size }, ['size']) }
    })
    expect(await messages(schema, { address: { size: '' }, rows: [{ size: '' }] })).toEqual(['Size is required'])
  })

  it('handles nullable string types', async () => {
    expect(await messages(object({ size: { ...size, type: ['string', 'null'] } }), { size: '' })).toEqual([])
  })

  it('does not change the original schema or enums that already allow an empty value', () => {
    const schema = object({ size, other: { type: 'string', enum: ['', 'a'] } })
    const copy = structuredClone(schema)
    const result = allowEmptyEnums(schema)

    expect(schema).toEqual(copy)
    expect((result.properties.size as typeof size).enum).toEqual(['', 's', 'm'])
    expect((result.properties.other as typeof size).enum).toEqual(['', 'a'])
  })

  it('leaves enums of array items alone', () => {
    const schema = object({ days: { type: 'array', items: size } })
    expect(allowEmptyEnums(schema)).toEqual(schema)
  })
})
