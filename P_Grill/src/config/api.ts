import { normalizeApiBaseUrl } from './api-url'

const configuredApiUrl = normalizeApiBaseUrl(
  import.meta.env.VITE_API_URL,
  import.meta.env.PROD,
)
const apiBaseUrl = configuredApiUrl || (import.meta.env.DEV ? 'http://localhost:3000' : '')

export function apiUrl(path: string): string {
  const normalizedPath = path.replace(/^\/+/, '')
  return apiBaseUrl
    ? `${apiBaseUrl}/${normalizedPath}`
    : `/${normalizedPath}`
}
