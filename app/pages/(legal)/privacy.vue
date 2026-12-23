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
      'Your local profile name, target language, CEFR level, practice preferences, story progress, and skipped vocabulary words are saved inside your browser using IndexedDB (database name: language-practice-db).',
      'Your color theme preference is stored locally by your browser so your chosen light or dark theme persists across reloads. None of this local data is uploaded automatically.',
    ],
  },
  {
    id: 'device-transfer',
    heading: 'Device-to-device transfer',
    paragraphs: [
      'When you choose to transfer progress between two of your own devices, both browsers connect temporarily to a short-lived pairing room over a stateless WebSocket relay.',
      'The relay forwards packets directly between the two connected peers while the room is open and discards the room as soon as either device disconnects or the session expires. No copy of your progress is written to disk or retained on any server.',
      'Your progress is encrypted on the sending device with a key made for that one transfer. The relay passes the encrypted data along and does not hold the key.',
    ],
  },
  {
    id: 'third-party',
    heading: 'Third-party assets and hosting',
    paragraphs: [
      'Static pages, story bundles, and fonts are delivered by our web host and Google Fonts (for the Geom typeface). Standard HTTP server logs on those infrastructure providers may record your IP address, user agent, and requested URL for routine delivery and abuse prevention.',
      'Story datasets are bundled as static files and never send your typed translations to third-party language APIs.',
      'When you look up a word in the dictionary, our server requests that word from Wiktionary and keeps the public definition for up to a week. Wiktionary does not receive your IP address, profile, or progress.',
    ],
  },
  {
    id: 'deleting-data',
    heading: 'Deleting your data',
    paragraphs: [
      'You control your data directly on your device. Visit your Profile page and select "Delete profile" to erase your account, session history, and skipped words from IndexedDB immediately.',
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
