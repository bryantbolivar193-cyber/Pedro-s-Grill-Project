const invalidApiUrlMessage =
  'VITE_API_URL debe ser una URL HTTP o HTTPS válida sin credenciales, query ni fragmento, o una ruta same-origin.'

export function normalizeApiBaseUrl(
  value: string | undefined,
  isProduction: boolean,
): string {
  const apiUrl = value?.trim()

  if (!apiUrl) {
    if (isProduction) {
      throw new Error('VITE_API_URL es obligatorio en producción.')
    }

    return ''
  }

  if (apiUrl.startsWith('/')) {
    if (
      apiUrl.startsWith('//') ||
      apiUrl.includes('?') ||
      apiUrl.includes('#')
    ) {
      throw new Error(invalidApiUrlMessage)
    }

    return apiUrl.replace(/\/+$/, '')
  }

  let url: URL
  try {
    url = new URL(apiUrl)
  } catch {
    throw new Error(invalidApiUrlMessage)
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username !== '' ||
    url.password !== '' ||
    /^[a-z][a-z\d+.-]*:\/\/[^/?#]*@/i.test(apiUrl) ||
    url.search !== '' ||
    url.hash !== '' ||
    apiUrl.includes('?') ||
    apiUrl.includes('#')
  ) {
    throw new Error(invalidApiUrlMessage)
  }

  if (isProduction && url.protocol !== 'https:') {
    throw new Error('VITE_API_URL debe usar HTTPS en producción.')
  }

  return apiUrl.replace(/\/+$/, '')
}
