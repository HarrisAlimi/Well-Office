import type { WellOfficeApi } from './index'

declare global {
  interface Window {
    welloffice: WellOfficeApi
  }
}

export {}
