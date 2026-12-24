/**
 * Newer browser features that Safari before 17.4 lacks, filled in before anything uses them. The
 * errors in a problem report show what else an old browser is missing.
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
