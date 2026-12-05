// Live platform for the client setup guide: 'native' | 'standalone' | 'ios' |
// 'other' (design.md A4). Checked live on every render, never stored.
import { isNativeApp, isIOSWeb } from '../utils/platform'
import { setupPlatform } from '../utils/setupGuideCopy'
import { useMediaQuery } from './useMediaQuery'

export function useSetupPlatform() {
  const displayStandalone = useMediaQuery('(display-mode: standalone)')
  let iosStandalone = false
  try { iosStandalone = window.navigator.standalone === true } catch { /* not iOS */ }
  return setupPlatform({ native: isNativeApp(), ios: isIOSWeb(), standalone: displayStandalone || iosStandalone })
}
