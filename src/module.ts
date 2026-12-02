import { addComponentsDir, createResolver, defineNuxtModule } from '@nuxt/kit'
import { defaultOptions } from './defaults'
import type { I18nOptions } from './runtime/types'

// export type * from './runtime/types'

export interface ModuleOptions {
  /**
   * Prefix for components
   * @defaultValue `S`
   * @link https://liamederzeel.github.io/nuxt-schema-form/docs/getting-started#configuration
   */
  prefix?: string
  /**
   * Default i18n settings, can be overridden per form with `options.i18n`
   */
  i18n?: Omit<I18nOptions, 'translate'>
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'SchemaForm',
    configKey: 'schemaForm',
    compatibility: {
      nuxt: '>=3.13.1'
    },
    docs: 'https://liamederzeel.github.io/nuxt-schema-form/docs/getting-started'
  },
  defaults: defaultOptions,
  setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    nuxt.options.alias['#schema-form'] = resolve('./runtime')
    nuxt.options.alias['#schema-form-types'] = resolve('./runtime/types')

    nuxt.options.runtimeConfig.public.schemaForm = { i18n: options.i18n }

    addComponentsDir({
      path: resolve('./runtime/components'),
      prefix: options.prefix,
      pathPrefix: false,
      global: true
    })

    // optimize deps
    nuxt.options.vite ??= {}
    nuxt.options.vite.optimizeDeps ??= {}
    nuxt.options.vite.optimizeDeps.include ??= []
    nuxt.options.vite.optimizeDeps.include.push('@ederzeel/json-schema-yup-transformer')
    nuxt.options.vite.optimizeDeps.include.push('@internationalized/date')
    nuxt.options.vite.optimizeDeps.include.push('json-schema-library')
    // json-schema-library is transpiled (not pre-bundled), so its CommonJS deps must be pre-bundled
    nuxt.options.vite.optimizeDeps.include.push('json-schema-library > fast-deep-equal')
    nuxt.options.vite.optimizeDeps.include.push('json-schema-library > smtp-address-parser')
    nuxt.options.vite.optimizeDeps.include.push('json-schema-library > valid-url')
    nuxt.options.vite.optimizeDeps.include.push('stringify-object')
    nuxt.options.vite.optimizeDeps.include.push('yup')

    nuxt.options.build.transpile.push('json-schema-library')
  }
})
