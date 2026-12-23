<script setup lang="ts">
import type { LegalSection } from '~/components/LegalDocument.vue'

const SECTIONS: LegalSection[] = [
  {
    id: 'non-commercial',
    heading: 'Non-commercial use',
    paragraphs: [
      'Practice Language is an independent, non-commercial educational project maintained by @astraldev for personal language study.',
      'Because several bundled story datasets are licensed strictly for non-commercial use, you may not resell, paywall, or redistribute this site or its bundled corpus for commercial purposes.',
    ],
  },
  {
    id: 'local-backups',
    heading: 'Local data and backups',
    paragraphs: [
      'All profiles, session progress, and skipped-word lists live exclusively in your browser storage. Clearing your browser data, switching profiles, or losing access to your device will permanently remove local progress unless you have transferred it to another device.',
      'We cannot recover lost local progress because the server does not store copies of your account or history.',
    ],
  },
  {
    id: 'acceptable-use',
    heading: 'Acceptable use',
    paragraphs: [
      'Do not attempt to disrupt hosting infrastructure, overload WebSocket pairing rooms with automated traffic, or use pairing relays to transmit unlawful or harmful payloads.',
      'We may rate-limit or close abusive connections to keep the service reliable for learners.',
    ],
  },
  {
    id: 'open-content',
    heading: 'Open content and attributions',
    paragraphs: [
      'Graded multilingual stories are derived from the MeloLingua dataset (ismaelfi/melolingua-cefr-graded-multilingual-stories), licensed under Creative Commons Attribution-NonCommercial 4.0 International (CC-BY-NC-4.0).',
      'Editorial illustrations are adapted from Open Doodles by Pablo Stanley under the CC0 1.0 Universal Public Domain Dedication. Icons are provided by Lucide under the ISC License. Each third-party resource retains its own license and attribution requirements.',
    ],
  },
  {
    id: 'disclaimer',
    heading: 'Disclaimer and liability',
    paragraphs: [
      'Practice Language is provided "as is" and "as available" without warranties of any kind, whether express or implied. Story translations, word glosses, and CEFR level classifications come from open datasets and may contain errors or regional variations.',
      'To the fullest extent permitted by law, the project author is not liable for lost local data, service interruptions, or indirect damages arising from your use of the application.',
    ],
  },
  {
    id: 'contact',
    heading: 'Updates and contact',
    paragraphs: [
      'These terms may be updated as new languages, datasets, or sync capabilities are added. Continued use of the site after an update indicates acceptance of the revised terms. Reach out via GitHub at github.com/astraldev for licensing or content notices.',
    ],
  },
]

useSeoMeta({
  title: 'Terms of Use',
  description:
    'Non-commercial terms, local storage responsibility, and open dataset licenses.',
})
</script>

<template>
  <LegalDocument
    title="Terms of Use"
    summary="Rules for using Practice Language, owning your on-device data, and respecting the open licenses behind every story."
    updated-label="December 2026"
    :sections="SECTIONS"
  />
</template>
