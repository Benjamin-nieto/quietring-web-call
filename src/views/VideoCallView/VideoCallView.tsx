import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  StreamTheme,
  SpeakerLayout,
  CallControls
} from '@stream-io/video-react-sdk'
import { type Call } from '@stream-io/video-react-sdk'
import './VideoCallView.css'
import { StreamCall, StreamVideo, StreamVideoClient, useCallStateHooks, type User } from '@stream-io/video-react-sdk';
import { getMember } from '../../services/member'
import uuid from 'react-native-uuid';

const apiKey = 'h9z9b67fymu4';
const userId = uuid.v4();

export function VideoCallView() {
  const navigate = useNavigate()
  const [call, setCall] = useState<Call | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error] = useState<string | null>(null)
  const [token, setToken] = useState<string>('');
  const [members, setMembers] = useState<[]>();
  const [client, setClient] = useState<StreamVideoClient | null>(null);
  // Inicializar cliente de Stream
  useEffect(() => {
    getMemberById();
  }, []);

  const getMemberById = async () => {
    let id = localStorage.getItem('sessionId');
    const response = await getMember({
      uuid: userId,
      idBell: id,
      deviceInfo: {
        ip: "10.10.10.1",
        device: "Nokia-110",
        mac: "a2s5da212sd2as54da5"
      }
    })
    setMembers(response.members);
    setToken(response.token);
  }

const onRing = async () => {
  const user: User = {
    id: userId,
    name: localStorage.getItem('nombre') || '',
    image: 'https://robohash.org/edward.galofre',
  };

  const callId = "tutorial-" + Math.random().toString(16).substring(2);

  const streamClient = new StreamVideoClient({
    apiKey,
    user,
    token
  });

  setClient(streamClient);

  const myCall = streamClient.call("default", callId);

  setCall(myCall);

  await myCall.getOrCreate({
    ring: true,
    data: {
      members: members,
    },
  });

  setIsLoading(false);
};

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
            <button onClick={onRing}> llamada</button>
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

        {client && call && (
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
