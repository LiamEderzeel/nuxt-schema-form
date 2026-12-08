import convertToYup from '@ederzeel/json-schema-yup-transformer'
import { describe, expect, it } from 'vitest'
import { buildErrorConfig, mergeErrors } from '../src/runtime/utils/errors'
import { createMessagesTranslator } from '../src/runtime/utils/i18n'
import type { Messages } from '../src/runtime/types'

const schema = {
  type: 'object',
  required: ['name', 'address', 'user.email'],
  properties: {
    name: { type: 'string', title: 'Name', minLength: 3 },
    age: { type: 'integer', minimum: 18 },
    size: { type: 'string', title: 'Size', enum: ['s', 'm'] },
    address: {
      type: 'object',
      required: ['zip'],
      properties: { zip: { type: 'string', title: 'Zip', pattern: '^[0-9]{4}$' } }
    },
    tags: {
      type: 'array',
      items: { type: 'object', required: ['label'], properties: { label: { type: 'string' } } }
    },
    'user.email': { type: 'string', title: 'Email' },
    custom: { type: 'object', properties: { code: { type: 'string', i18nKey: 'shared.code', minLength: 2 } } }
  }
}

const messages: Messages = {
  $form: { errors: { required: '{label} is verplicht', minLength: '{label} heeft minimaal {minLength} tekens nodig', enum: '{label} moet een van {enum} zijn' } },
  name: { title: 'Naam' },
  address: { zip: { errors: { pattern: 'Postcode klopt niet' } } },
  tags: { $item: { label: { errors: { required: 'Label ontbreekt' } } } },
  'user.email.errors.required': 'E-mail ontbreekt',
  shared: { code: { errors: { minLength: 'Code te kort' } } }
}

async function errorFor(data: object, path: string, extra?: Parameters<typeof mergeErrors>[1]) {
  const translate = createMessagesTranslator({ locale: 'nl', messages: { nl: messages } })
  const errors = mergeErrors(buildErrorConfig(schema, translate), extra)
  try {
    await convertToYup(schema as never, { errors })!.validate(data, { abortEarly: false })
  } catch (e) {
    const { inner } = e as { inner: { path: string; message: string }[] }
    return inner.find(error => error.path === path)?.message
  }
}

const valid = { size: 's', name: 'Jan', 'user.email': 'a@b.nl', age: 20, address: { zip: '1234' }, tags: [{ label: 'a' }], custom: { code: 'ab' } }

describe('buildErrorConfig', () => {
  it('uses the generic message with the translated label', async () => {
    expect(await errorFor({ ...valid, name: '' }, 'name')).toBe('Naam is verplicht')
  })

  it('interpolates constraint params', async () => {
    expect(await errorFor({ ...valid, name: 'Jo' }, 'name')).toBe('Naam heeft minimaal 3 tekens nodig')
  })

  it('prefers field specific messages', async () => {
    expect(await errorFor({ ...valid, address: { zip: 'x' } }, 'address.zip')).toBe('Postcode klopt niet')
  })

  it('translates array item fields under $item', async () => {
    expect(await errorFor({ ...valid, tags: [{ label: '' }] }, 'tags[0].label')).toBe('Label ontbreekt')
  })

  it('honors i18nKey overrides', async () => {
    expect(await errorFor({ ...valid, custom: { code: 'a' } }, 'custom.code')).toBe('Code te kort')
  })

  it('translates enum errors', async () => {
    expect(await errorFor({ ...valid, size: 'x' }, 'size')).toBe('Size moet een van s,m zijn')
  })

  it('supports property names containing a dot', async () => {
    expect(await errorFor({ ...valid, 'user.email': '' }, '["user.email"]')).toBe('E-mail ontbreekt')
  })

  it('keeps the transformer message when nothing is translated', async () => {
    expect(await errorFor({ ...valid, age: 10 }, 'age')).toBe('Age requires a minimum value of 18')
  })

  it('lets user supplied errors win', async () => {
    const message = await errorFor({ ...valid, name: '' }, 'name', { name: { required: 'Eigen tekst' } })
    expect(message).toBe('Eigen tekst')
  })
})

describe('mergeErrors', () => {
  it('merges nested objects without dropping siblings', () => {
    const result = mergeErrors({ a: { required: 'ar', minLength: 'am' }, b: { required: 'br' } }, { a: { required: 'new' } })
    expect(result).toEqual({ a: { required: 'new', minLength: 'am' }, b: { required: 'br' } })
  })
})
