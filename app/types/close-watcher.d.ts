/** Hears the back button and gesture on Android, and Esc. Chrome 126 and later. */
interface CloseWatcher extends EventTarget {
  /** Stop listening, without firing `close`. */
  destroy(): void
}

declare var CloseWatcher: { prototype: CloseWatcher; new (): CloseWatcher } | undefined
