/** Opens the browser's install window. Chrome and Edge 158 have it, and TypeScript does not yet. */
interface Navigator {
  install?: () => Promise<unknown>
}
