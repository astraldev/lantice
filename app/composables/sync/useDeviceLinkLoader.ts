import type { DeviceLink } from '~/utils/sync/device-link'

/**
 * Return a function that creates a device link, and downloads the sync package on the first
 * call.
 */
export function useDeviceLinkLoader() {
  const { relayUrl } = useRuntimeConfig().public
  const { origin } = useRequestURL()

  return async (): Promise<DeviceLink> => {
    const { PeerLink } = await import('~/utils/sync/peer-link/peer-link')
    return new PeerLink({ relayUrl: relayUrl || `${origin.replace(/^http/, 'ws')}/_ws` })
  }
}
