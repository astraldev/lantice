interface PageSeo {
  /** Title in the browser tab and in search results. */
  title: string
  /** One sentence for search results and link pictures. */
  description: string
  /** Title in the link picture. The picture already shows the app name. @default title */
  imageTitle?: string
}

/** Set the title, description and link picture of a page. */
export function usePageSeo(page: PageSeo) {
  const { title, description, imageTitle = title } = page
  useSeoMeta({ title, description })
  defineOgImage('Page', { title: imageTitle, description }, { alt: `Lantice: ${imageTitle}` })
}
