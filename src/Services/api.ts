const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL

if (!configuredApiBaseUrl) {
  throw new Error('VITE_API_BASE_URL must be defined in the environment.')
}

export const apiBaseUrl = import.meta.env.DEV
  ? '/api'
  : configuredApiBaseUrl.replace(/\/+$/, '')
