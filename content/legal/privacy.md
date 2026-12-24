---
title: Privacy Policy
description: How Practice Language keeps your data on your own device.
updated: December 2026
---

## Overview

Practice Language is a local-first web application built by [@astraldev](https://github.com/astraldev). You do not need an email address, password, or remote account to use any feature.

We do not run analytics trackers, advertising pixels, behavioral profiling scripts, or a server-side user database.

## Data stored on your device

Your local profile name, the place and age group you may choose to add, target language, CEFR level, practice preferences, story progress, and skipped vocabulary words are saved inside your browser using IndexedDB (database name: `language-practice-db`).

Your color theme and effects preferences are stored locally by your browser so they persist across reloads. None of this local data is uploaded automatically.

## Device-to-device transfer

When you sync two of your own devices, they connect directly to each other and your progress travels between them encrypted. It never passes through our server.

After that, the two devices keep a shared secret and connect again on their own whenever both have the app open. Choose "Stop syncing" in [Settings](/settings) to end this on a device.

Our server only introduces the two devices. It passes on encrypted connection details, cannot read them, and stores nothing.

To find a route between the devices, your browser asks public address servers run by [Google](https://policies.google.com/privacy) and [Cloudflare](https://www.cloudflare.com/privacypolicy/). They see your IP address, but not your code or your progress.

## Third-party assets and hosting

Static pages, story bundles, and fonts are delivered by our web host and Google Fonts (for the [Geom](https://fonts.google.com/specimen/Geom) typeface). Standard HTTP server logs on those infrastructure providers may record your IP address, user agent, and requested URL for routine delivery and abuse prevention.

Story datasets are bundled as static files and never send your typed translations to third-party language APIs.

When you look up a word in the [dictionary](/dictionary), our server requests that word from the [Free Dictionary API](https://freedictionaryapi.com), which serves [Wiktionary](https://en.wiktionary.org), and keeps the public answer for up to a week. Our web host and your browser may keep a copy for another week. The API does not receive your IP address, profile, or progress.

## Deleting your data

You control your data directly on your device. Open [Settings](/settings) and select "Delete profile" to erase your account, session history, and skipped words from IndexedDB immediately.

You can also clear site data for this domain at any time through your browser settings.

## Changes and contact

If this privacy policy changes, the updated date at the top of this page reflects the latest revision. Questions or privacy requests can be opened on [GitHub](https://github.com/astraldev).
