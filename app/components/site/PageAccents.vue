<template>
  <div
    class="pointer-events-none absolute inset-0 -z-10 overflow-hidden text-(--accent-primary) opacity-55 print:hidden forced-colors:hidden"
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 120 24"
      class="absolute top-28 left-[2%] w-28 -rotate-12 max-xl:hidden"
      fill="none"
      stroke="currentColor"
      stroke-width="5"
      stroke-linecap="round"
    >
      <path d="M4 14c9-14 18-14 28 0s19 14 28 0 19-14 28 0 19 14 28 0" />
    </svg>
    <Icon
      name="lucide:heart"
      class="absolute top-24 right-[3%] size-8 rotate-12 max-xl:hidden"
    />
    <span
      class="absolute top-[46%] left-[2.5%] size-7 rounded-full border-4 border-(--accent-primary) max-xl:hidden"
    />
    <svg
      viewBox="0 0 92 24"
      class="absolute top-[56%] right-[1.5%] w-20 rotate-[70deg] max-xl:hidden"
      fill="none"
      stroke="currentColor"
      stroke-width="5"
      stroke-linecap="round"
    >
      <path d="M4 14c9-14 18-14 28 0s19 14 28 0 19-14 28 0" />
    </svg>
    <Icon
      name="lucide:triangle"
      class="absolute top-[74%] left-[4%] size-8 -rotate-12 max-xl:hidden"
    />
    <Icon name="lucide:heart" class="absolute right-[5%] bottom-10 size-6 -rotate-12" />
    <Icon name="lucide:plus" class="absolute bottom-8 left-[4%] size-7 rotate-12" />
  </div>
</template>
