import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  StreamVideo,
  StreamCall,
  StreamTheme,
  useCallStateHooks,
  SpeakerLayout,
  CallControls
} from '@stream-io/video-react-sdk'
import type { StreamVideoClient, Call } from '@stream-io/video-react-sdk'
import { createVideoClient } from '../../services/videoClient'
import './VideoCallView.css'

export function VideoCallView() {
  const navigate = useNavigate()
  const [client, setClient] = useState<StreamVideoClient | null>(null)
  const [call, setCall] = useState<Call | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Inicializar cliente de Stream
  useEffect(() => {
    try {
      setIsLoading(true)
      setError(null)

      // Obtener datos del usuario desde localStorage
      const userData = localStorage.getItem('userData')
      let userId: string
      let userName: string

      if (userData) {
        const parsed = JSON.parse(userData)
        userId = parsed.sessionId || `user-${Date.now()}`
        userName = `${parsed.nombre} ${parsed.apellido}`.trim() || 'Usuario'
      } else {
        userId = `user-${Date.now()}`
        userName = 'Usuario'
      }

      // Crear cliente de Stream con tokenProvider
      const myClient = createVideoClient({
        userId,
        userName
      })

      setClient(myClient)

      return () => {
        myClient.disconnectUser()
        setClient(null)
      }
    } catch (err) {
      console.error('Error inicializando cliente:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Error al inicializar el cliente de Stream'
      )
      setIsLoading(false)
    }
  }, [])

  // Inicializar llamada cuando el cliente esté listo
  useEffect(() => {
    if (!client) return

    try {
      // Obtener configuración de la llamada desde variables de entorno
      const callType = import.meta.env.VITE_STREAM_CALL_TYPE || 'default'
      const callId = import.meta.env.VITE_STREAM_CALL_ID

      if (!callId) {
        throw new Error('VITE_STREAM_CALL_ID no está configurada')
      }

      const myCall = client.call(callType, callId)

      myCall.join({ create: true }).catch((err) => {
        console.error('Error al unirse a la llamada:', err)
        setError('Error al unirse a la videollamada')
        setIsLoading(false)
      })

      setCall(myCall)
      setIsLoading(false)

      return () => {
        setCall(null)
        myCall.leave().catch((err) => {
          console.error('Error al salir de la llamada:', err)
        })
      }
    } catch (err) {
      console.error('Error creando llamada:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Error al crear la llamada'
      )
      setIsLoading(false)
    }
  }, [client])

  const handleLeave = async () => {
    try {
      if (call) {
        await call.leave()
      }
      if (client) {
        await client.disconnectUser()
      }
      navigate('/login')
    } catch (err) {
      console.error('Error al salir:', err)
      navigate('/login')
    }
  }

  return (
    <div className="video-call-view">
      <div className="video-call-view__background">
        <div className="video-call-view__circle video-call-view__circle--orange"></div>
        <div className="video-call-view__circle video-call-view__circle--white"></div>
      </div>

      <div className="video-call-view__container">
        {isLoading && (
          <div className="video-call-view__loading">
            <div className="video-call-view__spinner"></div>
            <p>Conectando a la videollamada...</p>
          </div>
        )}

        {error && (
          <div className="video-call-view__error">
            <p>{error}</p>
            <button
              onClick={handleLeave}
              className="video-call-view__error-button"
            >
              Salir
            </button>
          </div>
        )}

        {!isLoading && !error && client && call && (
          <StreamVideo client={client}>
            <StreamTheme className="video-call-view__theme">
              <StreamCall call={call}>
                <CallUI onLeave={handleLeave} />
              </StreamCall>
            </StreamTheme>
          </StreamVideo>
        )}
      </div>
    </div>
  )
}

// Componente interno para la UI de la llamada
function CallUI({ onLeave }: { onLeave: () => void }) {
  const { useCallCallingState, useParticipants } = useCallStateHooks()
  const callingState = useCallCallingState()
  const participants = useParticipants()

  return (
    <>
      <div className="video-call-view__video-area">
        <SpeakerLayout />
      </div>

      <div className="video-call-view__info">
        <p className="video-call-view__info-text">
          Estado: <span className="video-call-view__info-value">{callingState}</span>
        </p>
        <p className="video-call-view__info-text">
          Participantes: <span className="video-call-view__info-value">{participants.length}</span>
        </p>
      </div>

      <div className="video-call-view__controls">
        <CallControls onLeave={onLeave} />
      </div>
    </>
  )
}

export default VideoCallView
