export interface PageSeo {
  title: string
  description: string
  /** Title in the picture, which already shows the name of the app. @default title */
  imageTitle?: string
}

/** Describe a page to search engines, and draw the picture that shows when it is shared. */
export function usePageSeo({ title, description, imageTitle = title }: PageSeo) {
  useSeoMeta({ title, description })
  defineOgImage('Page', { title: imageTitle, description }, { alt: `Lantice: ${imageTitle}` })
}
