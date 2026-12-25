<template>
  <div>
    <div class="relative flex min-h-svh flex-col">
      <SitePageDecoration />
      <SiteHeader />
      <main
        id="main-content"
        class="mx-auto flex w-full max-w-5xl flex-1 flex-col px-7.5 pt-8 pb-20 sm:px-10.5 sm:pt-14 sm:pb-28"
      >
        <slot />
      </main>
    </div>
    <SiteFooter />
    <SiteUpdateToast />
  </div>
</template>
