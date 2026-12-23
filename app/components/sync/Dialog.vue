<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'
import { computed, onMounted, ref, shallowRef } from 'vue'

type SyncView = 'choose' | 'send' | 'receive'

interface SyncOption {
  view: SyncView
  icon: string
  title: string
  detail: string
}

const TITLES: Record<SyncView, string> = {
  choose: 'Sync devices',
  send: 'Send progress',
  receive: 'Receive progress',
}
const OPTIONS: SyncOption[] = [
  {
    view: 'send',
    icon: 'lucide:arrow-up-from-line',
    title: 'Send',
    detail: 'Copy your progress to another device.',
  },
  {
    view: 'receive',
    icon: 'lucide:arrow-down-to-line',
    title: 'Receive',
    detail: 'Get progress from another device or a backup.',
  },
]

const route = useRoute()

const isOpen = shallowRef(false)
const view = ref<SyncView>('choose')

const title = computed(() => TITLES[view.value])

function show(next: SyncView) {
  view.value = next
}

function handleOpenChange(open: boolean) {
  isOpen.value = open
  if (open) show('choose')
}

function close() {
  isOpen.value = false
}

// The QR code links here with the room code, so the other device lands on its own step.
onMounted(() => {
  if (!route.query.code) return
  show('receive')
  isOpen.value = true
})
</script>

<template>
  <DialogRoot :open="isOpen" @update:open="handleOpenChange">
    <DialogTrigger as-child>
      <UiButton>
        <Icon name="lucide:refresh-cw" class="size-4" aria-hidden="true" />
        <span>Sync devices</span>
      </UiButton>
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-30 bg-black/50" />
      <DialogContent
        class="fixed inset-0 z-40 m-auto flex h-[38rem] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl animate-appear flex-col gap-6 overflow-y-auto panel p-6 sm:h-[31rem] sm:p-8"
      >
        <header class="flex flex-col gap-3">
          <div class="-mt-2 flex min-h-11 items-center justify-between">
            <UiButton
              v-if="view !== 'choose'"
              variant="ghost"
              button-class="-ml-3"
              @click="show('choose')"
            >
              <Icon name="lucide:arrow-left" class="size-4" aria-hidden="true" />
              <span>Back</span>
            </UiButton>
            <DialogClose as-child>
              <UiButton variant="icon" aria-label="Close" button-class="-mr-3 ml-auto">
                <Icon name="lucide:x" class="size-5" aria-hidden="true" />
              </UiButton>
            </DialogClose>
          </div>
          <DialogTitle class="text-2xl font-semibold tracking-tight">{{ title }}</DialogTitle>
          <DialogDescription class="sr-only">
            Copy your progress between devices.
          </DialogDescription>
        </header>

        <ul v-if="view === 'choose'" class="grid flex-1 gap-4 sm:grid-cols-2">
          <li v-for="option in OPTIONS" :key="option.view">
            <button
              type="button"
              class="flex size-full cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-(--border-subtle) p-6 text-center transition-colors hover:border-(--accent-primary)"
              @click="show(option.view)"
            >
              <span
                class="flex size-16 items-center justify-center rounded-full bg-(--accent-primary-soft) text-(--accent-primary)"
              >
                <Icon :name="option.icon" class="size-7" aria-hidden="true" />
              </span>
              <span class="flex flex-col gap-1">
                <span class="text-xl font-semibold tracking-tight">{{ option.title }}</span>
                <span class="text-balance text-(--ink-secondary)">{{ option.detail }}</span>
              </span>
            </button>
          </li>
        </ul>
        <SyncSendPanel v-else-if="view === 'send'" @finished="close" />
        <SyncReceivePanel v-else @finished="close" />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
