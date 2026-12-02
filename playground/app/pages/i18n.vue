<script lang="ts" setup>
import formSchema from '@/assets/schema-select.json'

const locale = ref('nl')
const state = ref({ firstname: '', tentAmount: '' })

const options = computed(() => ({
  i18n: {
    locale: locale.value,
    fallbackLocale: 'en',
    messages: {
      en: { $form: { submit: 'Send' } },
      nl: {
        $form: { optional: 'optioneel', select: 'Maak een keuze', submit: 'Verstuur' },
        firstname: { title: 'Voornaam', description: 'Voornaam van de deelnemer', placeholder: 'Jan' },
        tentAmount: { title: 'Aantal', enum: { '2': '2 personen' } }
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
