<script lang="ts" setup>
import selectSchema from '@/assets/schema-select.json'

const formSchema = {
  ...selectSchema,
  properties: { ...selectSchema.properties, birthday: { title: 'Birthday', type: 'string', format: 'full-date' } }
}

const locale = ref('nl')
const state = ref({ firstname: '', tentAmount: '', birthday: '2026-03-05T12:00:00.000Z' })

const options = computed(() => ({
  i18n: {
    locale: locale.value,
    fallbackLocale: 'en',
    dateFormat: { dateStyle: 'long' },
    messages: {
      en: { $form: { submit: 'Send' } },
      nl: {
        $form: {
          optional: 'optioneel',
          select: 'Maak een keuze',
          submit: 'Verstuur',
          errors: { required: '{label} is verplicht', enum: '{label} moet een van de beschikbare opties zijn' }
        },
        firstname: { title: 'Voornaam', description: 'Voornaam van de deelnemer', placeholder: 'Jan' },
        tentAmount: { title: 'Aantal', enum: { '2': '2 personen' } },
        birthday: { title: 'Geboortedatum' }
      }
    }
  }
}))
</script>

<template>
  <div class="p-8">
    <div class="mb-4 flex gap-2">
      <UButton v-for="l of ['en', 'nl']" :key="l" :variant="locale === l ? 'solid' : 'outline'" @click="locale = l">
        {{ l }}
      </UButton>
    </div>
    <SForm v-model="state" :schema="formSchema" :options="options" />
  </div>
</template>
