import { storyPaths } from '~/practice/routes/story-paths'

/** The ways back to the Stories page from a page that it opened. */
export function useStoriesPage() {
  const router = useRouter()

  function readOpener(): string {
    return String(router.options.history.state.back ?? '')
  }

  /** Go back one page, or open Stories with `storyId` when the visit started here. */
  function goBack(storyId?: string) {
    if (readOpener()) {
      router.back()
      return
    }
    void router.push(storyPaths.list(storyId))
  }

  /** Return to Stories, or open it in place of this page when another page led here. */
  function returnToStories() {
    const listPath = storyPaths.list()
    if (readOpener().split('?')[0] === listPath) {
      router.back()
      return
    }
    void router.replace(listPath)
  }

  return { goBack, returnToStories }
}
