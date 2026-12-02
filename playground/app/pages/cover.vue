<script lang="ts" setup>
import { compileSchema } from 'json-schema-library'

// Renders the repository cover at 1280x640, so it can be screenshotted with the real components
useHead({
  link: [
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap'
    }
  ]
})

const formSchema = {
  type: 'object',
  required: ['name'],
  properties: {
    name: { title: 'Name', type: 'string' },
    email: { title: 'Email', type: 'string', format: 'email' },
    terms: { title: 'Accept terms', type: 'boolean' }
  }
}

// Formatted by hand: JSON.stringify puts "required" on three lines and the editor would overflow the cover
const schemaString = ref(`{
  "type": "object",
  "required": ["name"],
  "properties": {
    "name": {
      "title": "Name",
      "type": "string"
    },
    "email": {
      "title": "Email",
      "type": "string",
      "format": "email"
    },
    "terms": {
      "title": "Accept terms",
      "type": "boolean"
    }
  }
}`)
const schemaObject = compileSchema(formSchema)
const schema = ref(schemaObject.schema)
const state = ref({ ...schemaObject.getData(), name: 'Jane Doe', email: 'jane@example.com', terms: true })

// /cover?preview renders only the code editor and the form, without the title column
const previewOnly = computed(() => useRoute().query.preview !== undefined)
</script>

<template>
  <div
    id="cover"
    class="relative overflow-hidden bg-default text-default [--font-mono:'JetBrains_Mono',monospace]"
    :class="previewOnly ? 'w-[1600px] h-[900px]' : 'w-[1280px] h-[640px]'"
  >
    <div class="absolute -left-32 -top-40 size-[520px] rounded-full bg-primary opacity-20 blur-[200px]" />
    <div
      class="absolute inset-0 bg-[radial-gradient(circle,color-mix(in_oklab,var(--ui-primary)_14%,transparent)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_70%_80%_at_30%_50%,#000_30%,transparent_75%)]"
    />

    <div
      class="relative h-full grid gap-12 items-center"
      :class="previewOnly ? 'grid-cols-[604px] justify-center' : 'grid-cols-[500px_1fr] px-16'"
    >
      <div v-if="!previewOnly">
        <div class="flex items-center gap-3 mb-8">
          <UIcon name="i-simple-icons-nuxtdotjs" class="size-9 text-primary" />
          <span class="text-xl font-semibold text-muted">Nuxt module</span>
        </div>
        <h1 class="text-7xl leading-[1.02] font-extrabold tracking-tight text-highlighted">
          Nuxt <span class="text-primary">Schema</span><br />
          <span class="text-primary">Form</span>
        </h1>
        <p class="mt-6 text-2xl leading-snug text-muted max-w-md">
          Describe a form as JSON Schema. Get the fields, validation and layout at runtime.
        </p>
        <div
          class="mt-9 inline-flex items-center gap-3 rounded-lg border border-default bg-elevated/60 px-4 py-3 font-mono text-[15px]"
        >
          <span class="text-primary">$</span> npx nuxi module add @ederzeel/nuxt-schema-form
        </div>
      </div>

      <div class="relative h-[500px]" :class="previewOnly && 'scale-150'">
        <UCard class="absolute left-0 top-10 w-[340px] h-[440px] shadow-2xl" :ui="{ body: 'p-0 sm:p-0 h-full' }">
          <CodeEditor v-model="schemaString" class="h-full" />
        </UCard>

        <UCard class="absolute right-0 top-0 w-[330px] shadow-2xl z-0">
          <SForm v-model="state" :schema="schema">
            <template #submit>
              <UButton type="submit" block>Submit</UButton>
            </template>
          </SForm>
        </UCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
#cover :deep(.cm-activeLine),
#cover :deep(.cm-activeLineGutter) {
  background: transparent;
}
</style>
