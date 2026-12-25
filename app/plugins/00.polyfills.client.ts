/**
 * Add browser features that Safari lacks before 17.4. The file name starts with `00` so it
 * runs first. The errors in problem reports show which other features are missing.
 */
export default defineNuxtPlugin(() => {
  if (!('withResolvers' in Promise)) {
    Object.defineProperty(Promise, 'withResolvers', {
      configurable: true,
      writable: true,
      value() {
        const parts: Partial<PromiseWithResolvers<unknown>> = {}
        parts.promise = new Promise((resolve, reject) =>
          Object.assign(parts, { resolve, reject }),
        )
        return parts
      },
    })
  }
})
