import type { StreamVideoClient } from '@stream-io/video-react-sdk'
import { StreamVideoClient as StreamVideoClientClass } from '@stream-io/video-react-sdk'

interface CreateClientParams {
  userId: string
  userName: string
}

/**
 * Crea un tokenProvider que obtiene tokens desde el endpoint de GetStream
 */
function createTokenProvider(userId: string) {
  return async (): Promise<string> => {
    const apiKey = import.meta.env.VITE_STREAM_API_KEY
    const tokenEndpoint = import.meta.env.VITE_STREAM_TOKEN_ENDPOINT

    if (!apiKey) {
      throw new Error('VITE_STREAM_API_KEY no está configurada')
    }

    if (!tokenEndpoint) {
      throw new Error('VITE_STREAM_TOKEN_ENDPOINT no está configurada')
    }

    try {
      const url = new URL(tokenEndpoint)
      url.searchParams.set('api_key', apiKey)
      url.searchParams.set('user_id', userId)

      const response = await fetch(url.toString())
      
      if (!response.ok) {
        throw new Error(`Error al obtener token: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.token) {
        throw new Error('El endpoint no retornó un token válido')
      }

      return data.token as string
    } catch (err) {
      if (err instanceof Error) {
        throw err
      }
      throw new Error('Error de red al obtener token')
    }
  }
}

export function createVideoClient({
  userId,
  userName
}: CreateClientParams): StreamVideoClient {
  const apiKey = import.meta.env.VITE_STREAM_API_KEY

  if (!apiKey) {
    throw new Error('VITE_STREAM_API_KEY no está configurada')
  }

  const tokenProvider = createTokenProvider(userId)

  const client = new StreamVideoClientClass({
    apiKey,
    user: {
      id: userId,
      name: userName
    },
    tokenProvider
  })

  return client
}

/**
 * Obtiene el endpoint del backend para otras funcionalidades (no para tokens)
 */
export function getBackendEndpoint(): string {
  const endpoint = import.meta.env.VITE_BACKEND_ENDPOINT

  if (!endpoint) {
    console.warn('VITE_BACKEND_ENDPOINT no está configurada')
    return ''
  }

  return endpoint
}

