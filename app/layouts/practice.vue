<template>
  <div class="group">
    <div class="flex min-h-svh flex-col">
      <slot />
    </div>
    <SiteFooter class="max-sm:group-has-[[data-typing]]:hidden" />
  </div>
</template>
