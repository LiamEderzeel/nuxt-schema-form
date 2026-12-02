<script lang="ts" setup>
import * as uiLocales from '@nuxt/ui/locale'

const { locale } = useI18n()
</script>

<template>
  <UApp :locale="uiLocales[locale as 'en' | 'nl']">
    <NuxtPage />
  </UApp>
</template>
