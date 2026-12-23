<script setup lang="ts">
import type { LegalSection } from '~/components/legal/Document.vue'

const SECTIONS: LegalSection[] = [
  {
    id: 'overview',
    heading: 'Overview',
    paragraphs: [
      'Practice Language is a local-first web application built by @astraldev. You do not need an email address, password, or remote account to use any feature.',
      'We do not run analytics trackers, advertising pixels, behavioral profiling scripts, or a server-side user database.',
    ],
  },
  {
    id: 'device-storage',
    heading: 'Data stored on your device',
    paragraphs: [
      'Your local profile name, the place and age group you may choose to add, target language, CEFR level, practice preferences, story progress, and skipped vocabulary words are saved inside your browser using IndexedDB (database name: language-practice-db).',
      'Your color theme preference is stored locally by your browser so your chosen light or dark theme persists across reloads. None of this local data is uploaded automatically.',
    ],
  },
  {
    id: 'device-transfer',
    heading: 'Device-to-device transfer',
    paragraphs: [
      'When you sync two of your own devices, they connect directly to each other and your progress travels between them encrypted. It never passes through our server.',
      'Our server only introduces the two devices. It passes on encrypted connection details, cannot read them, and stores nothing.',
      'To find a route between the devices, your browser asks public address servers run by Google and Cloudflare. They see your IP address, but not your code or your progress.',
    ],
  },
  {
    id: 'third-party',
    heading: 'Third-party assets and hosting',
    paragraphs: [
      'Static pages, story bundles, and fonts are delivered by our web host and Google Fonts (for the Geom typeface). Standard HTTP server logs on those infrastructure providers may record your IP address, user agent, and requested URL for routine delivery and abuse prevention.',
      'Story datasets are bundled as static files and never send your typed translations to third-party language APIs.',
      'When you look up a word in the dictionary, our server requests that word from the Free Dictionary API, which serves Wiktionary, and keeps the public answer for up to a week. The API does not receive your IP address, profile, or progress.',
    ],
  },
  {
    id: 'deleting-data',
    heading: 'Deleting your data',
    paragraphs: [
      'You control your data directly on your device. Open Settings and select "Delete profile" to erase your account, session history, and skipped words from IndexedDB immediately.',
      'You can also clear site data for this domain at any time through your browser settings.',
    ],
  },
  {
    id: 'contact',
    heading: 'Changes and contact',
    paragraphs: [
      'If this privacy policy changes, the updated date at the top of this page reflects the latest revision. Questions or privacy requests can be opened on GitHub at github.com/astraldev.',
    ],
  },
]

useSeoMeta({
  title: 'Privacy Policy',
  description:
    'How Practice Language stores data locally in IndexedDB with zero server database.',
})
</script>

<template>
  <LegalDocument title="Privacy Policy" updated-label="December 2026" :sections="SECTIONS" />
</template>
