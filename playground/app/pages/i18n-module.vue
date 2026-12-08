<script lang="ts" setup>
const { locale, locales, setLocale } = useI18n()

const schema = {
  type: 'object',
  required: ['firstname', 'tentAmount'],
  properties: {
    firstname: { title: 'First name', type: 'string', minLength: 3 },
    tentAmount: { title: 'Tent size', type: 'string', enum: ['1', '2', '3', '4'] },
    birthday: { title: 'Birthday', type: 'string', format: 'full-date' },
    days: { title: 'Days', type: 'array', items: { type: 'string', enum: ['monday', 'tuesday'] } }
  }
}

const state = ref({ firstname: '', tentAmount: '', birthday: '2026-03-05T12:00:00.000Z', days: [] })
</script>

<template>
  <div class="p-8">
    <div class="mb-4 flex gap-2">
      <UButton
        v-for="l of locales"
        :key="l.code"
        :variant="locale === l.code ? 'solid' : 'outline'"
        @click="setLocale(l.code)"
      >
        {{ l.name }}
      </UButton>
    </div>
    <SForm v-model="state" :schema="schema" />
  </div>
</template>
