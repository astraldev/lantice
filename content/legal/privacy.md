---
title: Privacy Policy
description: What Lantice saves in your browser, and what leaves it.
updated: December 2026
---

## Overview

Lantice is made by [@astraldev](https://github.com/astraldev). You never have to tell it who you are, because everything works without an account, an email address, or a password.

That is possible because your progress is saved in your own browser instead of on our server. We have no list of the people who use Lantice, and since there are no analytics or ads either, nobody follows what you do here.

Some things do have to leave your browser, such as a word you look up. The rest of this page explains what those are, who receives them, and how you can erase what is saved.

## What your browser saves

As you practice, your browser keeps a small database called `language-practice-db`, so that you can close the page and continue later. It holds:

- Your name, where you practice, and your age group, if you chose to fill them in
- Your typing preferences
- Your progress in each story
- The words you know, which are the ones you typed without help
- The words you missed, which are the ones you skipped or needed a lot of help with

Your browser also remembers how you left the site, such as your language, level and color theme, so that it looks the same when you come back. If you sync your devices, it keeps a secret that lets them recognize each other.

None of this is sent to our server.

## Syncing your devices

If you use more than one device, you can connect them so that your progress is the same on each. They send it directly to each other, and it is encrypted on the way, so our server never receives it.

Our server does have one part in this, which is to introduce the devices to each other. It passes on their connection details, which are encrypted as well, and it does not store them.

The devices also need to find a route to each other across the internet. For that, your browser contacts servers run by [Google](https://policies.google.com/privacy) and [Cloudflare](https://www.cloudflare.com/privacypolicy/), which see your IP address but not your pairing code or your progress.

Once two devices are connected, they keep the shared secret and connect again whenever both have the app open. If you no longer want that, open [Settings](/settings) on the device and stop syncing there.

## Looking up a word

Word meanings are not stored on your device, so looking one up sends the word to our server. Our server then asks the [Free Dictionary API](https://freedictionaryapi.com), which receives the word but not your IP address or anything from your profile.

Because many people look up the same words, our server keeps each answer for up to a week, without a record of who asked. Our web host and your browser may keep a copy for another week.

To stop one visitor from overloading the dictionary, our server also counts how many words each IP address looks up in a minute. It keeps that count in memory only, so your address is gone when the server restarts.

## Reporting a problem

If you report a problem with a sentence, your browser sends our server the story, the sentence and what you typed in it, your note, the app version, the name and version of your browser, and the last few errors the page ran into. The server writes it to its log, which Cloudflare keeps for a few days, and stores nothing else. Nothing in it says who you are.

## Web hosting

Like any website, Lantice needs a company to deliver its pages to you. That company is [Cloudflare](https://www.cloudflare.com/privacypolicy/), and its logs may record your IP address, your browser, and the pages you open. The stories and fonts come from the same place, so opening a story does not contact anyone else.

## Deleting your data

Since your data is on your device, you can erase it yourself, without asking us. Open your [Profile](/profile) and delete it at the bottom, which removes your details, your progress, and your words. If you sync devices, do this on each one, because every device has its own copy.

What the site remembers about how you left it, such as your language and theme, stays after that, since it is not part of your profile. To erase that as well, clear the data for this site in your browser settings.

## Changes and questions

If Lantice starts to handle your data differently, this page will change with it, and so will the date under its title. If something here is unclear, you can ask about it on [GitHub](https://github.com/astraldev).
