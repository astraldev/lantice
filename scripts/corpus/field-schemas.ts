import * as v from 'valibot'

export const requiredText = v.pipe(v.string(), v.trim(), v.minLength(1))
export const httpsUrl = v.pipe(v.string(), v.url(), v.startsWith('https://'))
