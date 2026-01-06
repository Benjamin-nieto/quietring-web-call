# Prompt Técnico Completo: Integración de GetStream Video SDK en React + TypeScript

## Descripción del Proyecto

Este proyecto implementa una aplicación web de videollamadas punto a punto usando el **React Video SDK oficial de GetStream** (https://getstream.io/video/docs/react/). La aplicación permite que un usuario ingrese su nombre y sea redirigido directamente a una videollamada con otro dispositivo usando el mismo `CALL_ID`.

### Conceptos Clave del SDK

**StreamVideoClient**: Es el cliente principal que gestiona la conexión con los servidores de GetStream. Se inicializa con:
- `apiKey`: Tu API key de GetStream (obtenida del dashboard)
- `user`: Objeto con información del usuario (id, name, etc.)
- `token`: Token JWT generado por tu backend para autenticar al usuario

**StreamVideo y StreamCall**: Componentes React que envuelven la funcionalidad de videollamada:
- `<StreamVideo client={client}>`: Proporciona el contexto del cliente a todos los componentes hijos
- `<StreamCall call={call}>`: Proporciona el contexto de la llamada específica

**Arquitectura General**:
1. Landing/Login → Usuario ingresa nombre
2. Join Call → Se obtiene token del backend, se crea cliente y se une a la llamada
3. UI de Videollamada → Se muestra video de participantes con controles

---

## Requisitos Previos e Instalación

### 1. Crear Proyecto

```bash
# Con Vite (recomendado)
npm create vite@latest quietring-web-call -- --template react-ts
cd quietring-web-call

# O con Create React App
npx create-react-app quietring-web-call --template typescript
cd quietring-web-call
```

### 2. Instalar GetStream Video SDK

```bash
npm install @stream-io/video-react-sdk
# o
yarn add @stream-io/video-react-sdk
```

### 3. Importar Estilos del SDK

En tu archivo principal (`src/main.tsx` o `src/index.tsx`), importa los estilos del SDK:

```typescript
import '@stream-io/video-react-sdk/dist/css/styles.css'
```

---

## Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
VITE_STREAM_API_KEY=tu_api_key_aqui
VITE_BACKEND_TOKEN_ENDPOINT=http://localhost:3001/api/token
```

**IMPORTANTE**: 
- La API key se obtiene del dashboard de GetStream (https://dashboard.getstream.io/)
- El token **NUNCA** debe generarse en el frontend por seguridad
- El token debe generarse desde tu backend usando el SDK de servidor de GetStream
- El backend debe validar la identidad del usuario antes de generar el token

Crea también un `.env.example`:

```env
VITE_STREAM_API_KEY=
VITE_BACKEND_TOKEN_ENDPOINT=
```

---

## Estructura de Archivos Recomendada

```
src/
├── videoClient.ts              # Factory para crear StreamVideoClient
├── pages/
│   ├── StartCallPage.tsx       # UI donde usuario ingresa nombre
│   └── CallPage.tsx             # Lógica y UI de videollamada
├── App.tsx                      # Routing entre Start y Call
├── main.tsx                     # Entry point
└── ...
```

---

## Implementación Funcional Paso a Paso

### A) VideoClient Factory (`src/videoClient.ts`)

```typescript
import { StreamVideo, StreamVideoClient } from '@stream-io/video-react-sdk'

interface CreateClientParams {
  userId: string
  userName: string
  token: string
}

export async function createVideoClient({
  userId,
  userName,
  token
}: CreateClientParams): Promise<StreamVideoClient> {
  const apiKey = import.meta.env.VITE_STREAM_API_KEY

  if (!apiKey) {
    throw new Error('VITE_STREAM_API_KEY no está configurada')
  }

  const client = new StreamVideoClient({
    apiKey,
    user: {
      id: userId,
      name: userName
    },
    token
  })

  return client
}

export async function getTokenFromBackend(
  userId: string,
  userName: string
): Promise<string> {
  const endpoint = import.meta.env.VITE_BACKEND_TOKEN_ENDPOINT

  if (!endpoint) {
    throw new Error('VITE_BACKEND_TOKEN_ENDPOINT no está configurada')
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      userId,
      userName
    })
  })

  if (!response.ok) {
    throw new Error('Error al obtener token del backend')
  }

  const data = await response.json()
  return data.token
}
```

### B) StartCallPage (`src/pages/StartCallPage.tsx`)

```typescript
import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

export function StartCallPage() {
  const navigate = useNavigate()
  const [userName, setUserName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    
    if (!userName.trim()) {
      setError('Por favor ingresa tu nombre')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Guardar nombre en localStorage para usar después
      localStorage.setItem('userName', userName.trim())
      localStorage.setItem('userId', `user-${Date.now()}`)
      
      // Navegar a la página de llamada
      navigate(`/call?name=${encodeURIComponent(userName.trim())}`)
    } catch (err) {
      setError('Error al iniciar la llamada')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="start-call-page">
      <form onSubmit={handleSubmit}>
        <h1>Unirse a Videollamada</h1>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Ingresa tu nombre"
          disabled={isLoading}
          required
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Conectando...' : 'Unirse'}
        </button>
      </form>
    </div>
  )
}
```

### C) CallPage - Implementación Completa (`src/pages/CallPage.tsx`)

```typescript
import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  StreamVideo,
  StreamCall,
  useCallStateHooks,
  SpeakerLayout,
  CallControls,
  ParticipantView
} from '@stream-io/video-react-sdk'
import type { StreamVideoClient, Call } from '@stream-io/video-react-sdk'
import { createVideoClient, getTokenFromBackend } from '../videoClient'
import './CallPage.css'

const CALL_ID = 'fixed-call-id' // Mismo ID para todos los participantes

export function CallPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const userName = searchParams.get('name') || localStorage.getItem('userName') || 'Usuario'
  const userId = localStorage.getItem('userId') || `user-${Date.now()}`

  const [client, setClient] = useState<StreamVideoClient | null>(null)
  const [call, setCall] = useState<Call | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasJoined, setHasJoined] = useState(false)

  useEffect(() => {
    let mounted = true

    const initializeCall = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // 1. Obtener token del backend
        const token = await getTokenFromBackend(userId, userName)

        // 2. Crear cliente de Stream
        const videoClient = await createVideoClient({
          userId,
          userName,
          token
        })

        if (!mounted) return

        setClient(videoClient)

        // 3. Crear instancia de llamada
        const videoCall = videoClient.call('default', CALL_ID)

        // 4. Unirse a la llamada
        await videoCall.join({ create: true })

        if (!mounted) return

        setCall(videoCall)
        setHasJoined(true)
      } catch (err) {
        console.error('Error inicializando llamada:', err)
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Error al conectar con la videollamada'
          )
        }
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    initializeCall()

    return () => {
      mounted = false
      // Cleanup: dejar llamada y desconectar cliente
      if (call) {
        call.leave().catch(console.error)
      }
      if (client) {
        client.disconnectUser().catch(console.error)
      }
    }
  }, [userId, userName])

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
    }
  }

  if (isLoading) {
    return (
      <div className="call-page">
        <div className="call-page__loading">
          <div className="spinner"></div>
          <p>Conectando a la videollamada...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="call-page">
        <div className="call-page__error">
          <p>{error}</p>
          <button onClick={handleLeave}>Volver</button>
        </div>
      </div>
    )
  }

  if (!client || !call) {
    return null
  }

  return (
    <div className="call-page">
      <StreamVideo client={client}>
        <StreamCall call={call}>
          <CallUI onLeave={handleLeave} />
        </StreamCall>
      </StreamVideo>
    </div>
  )
}

// Componente interno para la UI de la llamada
function CallUI({ onLeave }: { onLeave: () => void }) {
  const { useCallCallingState, useParticipants } = useCallStateHooks()
  const callingState = useCallCallingState()
  const participants = useParticipants()

  return (
    <div className="call-ui">
      <div className="call-ui__video-container">
        <SpeakerLayout participants={participants} />
      </div>

      <div className="call-ui__info">
        <p>Estado: {callingState}</p>
        <p>Participantes: {participants.length}</p>
      </div>

      <div className="call-ui__controls">
        <CallControls onLeave={onLeave} />
      </div>
    </div>
  )
}
```

### D) UI de Videollamada - Componentes del SDK

El SDK proporciona varios componentes listos para usar:

**SpeakerLayout**: Muestra el video del participante principal en grande y los demás en miniatura
```typescript
<SpeakerLayout participants={participants} />
```

**CallControls**: Botones de control (mute, video on/off, leave, etc.)
```typescript
<CallControls onLeave={handleLeave} />
```

**ParticipantView**: Vista individual de un participante
```typescript
{participants.map((participant) => (
  <ParticipantView
    key={participant.sessionId}
    participant={participant}
  />
))}
```

### E) Hooks y Estado

El SDK proporciona hooks para acceder al estado de la llamada:

```typescript
import { useCallStateHooks } from '@stream-io/video-react-sdk'

function MyComponent() {
  const { 
    useCallCallingState,      // Estado de la llamada (idle, ringing, joined, etc.)
    useParticipants,          // Lista de participantes
    useMicrophoneState,       // Estado del micrófono
    useCameraState,           // Estado de la cámara
    useCallSession,           // Sesión de la llamada
    useCallStats,            // Estadísticas de la llamada
  } = useCallStateHooks()

  const callingState = useCallCallingState()
  const participants = useParticipants()
  const { microphone, isMute } = useMicrophoneState()
  const { camera, isEnabled } = useCameraState()

  return (
    <div>
      <p>Estado: {callingState}</p>
      <p>Participantes: {participants.length}</p>
      <p>Micrófono: {isMute ? 'Mute' : 'Activo'}</p>
      <p>Cámara: {isEnabled ? 'Activa' : 'Desactivada'}</p>
    </div>
  )
}
```

### F) Cleanup y Gestión de Recursos

Es crucial limpiar recursos cuando el componente se desmonta:

```typescript
useEffect(() => {
  // ... inicialización

  return () => {
    // 1. Salir de la llamada
    if (call) {
      call.leave().catch(console.error)
    }
    
    // 2. Desconectar el usuario del cliente
    if (client) {
      client.disconnectUser().catch(console.error)
    }
  }
}, [])
```

---

## Control de Errores y Permisos

### Solicitar Permisos de Cámara/Micrófono

El SDK solicita permisos automáticamente cuando se une a la llamada. Sin embargo, puedes verificar y solicitar permisos manualmente:

```typescript
async function requestPermissions() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    })
    // Los tracks se pueden detener después de verificar permisos
    stream.getTracks().forEach(track => track.stop())
    return true
  } catch (err) {
    if (err instanceof Error) {
      if (err.name === 'NotAllowedError') {
        console.error('Usuario denegó permisos')
        return false
      }
    }
    throw err
  }
}
```

### Manejo de Errores

```typescript
try {
  await call.join({ create: true })
} catch (err) {
  if (err instanceof Error) {
    if (err.message.includes('permission')) {
      setError('Se necesitan permisos de cámara y micrófono')
    } else if (err.message.includes('network')) {
      setError('Error de conexión. Verifica tu internet')
    } else {
      setError('Error al unirse a la llamada')
    }
  }
}
```

**Nota**: Si el usuario no concede permisos, el SDK no podrá transmitir video/audio, pero la llamada puede continuar (el usuario aparecerá sin video/audio).

---

## Notas de Rendimiento y Mejores Prácticas

### 1. Una Instancia de Cliente por Sesión

```typescript
// ✅ CORRECTO: Crear una vez y reutilizar
const client = useMemo(() => {
  return new StreamVideoClient({ apiKey, user, token })
}, [apiKey, user.id, token])

// ❌ INCORRECTO: Crear múltiples instancias
// No crear el cliente en cada render
```

### 2. Renovación de Tokens

Los tokens JWT expiran. Debes renovarlos desde el backend:

```typescript
useEffect(() => {
  const interval = setInterval(async () => {
    try {
      const newToken = await getTokenFromBackend(userId, userName)
      await client.updateUserToken(newToken)
    } catch (err) {
      console.error('Error renovando token:', err)
    }
  }, 50 * 60 * 1000) // Renovar cada 50 minutos

  return () => clearInterval(interval)
}, [client, userId, userName])
```

### 3. Layouts Personalizados

Puedes usar los layouts del SDK o crear los tuyos:

```typescript
// Layout nativo del SDK
<SpeakerLayout participants={participants} />

// O crear tu propio layout
<div className="custom-layout">
  {participants.map(participant => (
    <ParticipantView key={participant.sessionId} participant={participant} />
  ))}
</div>
```

---

## Ejemplo de Backend para Generar Tokens (Node.js/Express)

```javascript
// backend/server.js
const express = require('express')
const { StreamChat } = require('stream-chat')

const app = express()
app.use(express.json())

const streamClient = StreamChat.getInstance(
  process.env.STREAM_API_KEY,
  process.env.STREAM_API_SECRET
)

app.post('/api/token', async (req, res) => {
  try {
    const { userId, userName } = req.body

    if (!userId || !userName) {
      return res.status(400).json({ error: 'userId y userName son requeridos' })
    }

    // Generar token JWT para el usuario
    const token = streamClient.createToken(userId)

    res.json({ token })
  } catch (error) {
    console.error('Error generando token:', error)
    res.status(500).json({ error: 'Error al generar token' })
  }
})

app.listen(3001, () => {
  console.log('Backend corriendo en http://localhost:3001')
})
```

---

## Cómo Ejecutar el Proyecto

### 1. Instalación

```bash
# Instalar dependencias
npm install

# O con yarn
yarn install
```

### 2. Configurar Variables de Entorno

```bash
# Copiar .env.example a .env
cp .env.example .env

# Editar .env y agregar tu API key de GetStream
VITE_STREAM_API_KEY=tu_api_key_aqui
VITE_BACKEND_TOKEN_ENDPOINT=http://localhost:3001/api/token
```

### 3. Levantar Backend (para generar tokens)

```bash
# En una terminal separada
cd backend
npm install
npm start
# Backend corriendo en http://localhost:3001
```

### 4. Levantar Frontend

```bash
npm run dev
# Frontend corriendo en http://localhost:5173
```

### 5. Probar la Conexión

1. Abre dos navegadores o dispositivos diferentes
2. En ambos, ingresa un nombre diferente
3. Ambos se unirán a la misma llamada usando el `CALL_ID` fijo
4. Deberías ver el video de ambos participantes

---

## Referencias de la Documentación Oficial

- **StreamVideoClient**: https://getstream.io/video/docs/react/guides/initializing-the-client/
- **StreamVideo y StreamCall**: https://getstream.io/video/docs/react/core-concepts/stream-video-and-stream-call/
- **Join Call**: https://getstream.io/video/docs/react/guides/joining-calling/
- **SpeakerLayout**: https://getstream.io/video/docs/react/ui-components/speaker-layout/
- **CallControls**: https://getstream.io/video/docs/react/ui-components/call-controls/
- **Hooks**: https://getstream.io/video/docs/react/core-concepts/state-management/
- **ParticipantView**: https://getstream.io/video/docs/react/ui-components/participant-view/
- **Permissions**: https://getstream.io/video/docs/react/guides/device-permissions/
- **Cleanup**: https://getstream.io/video/docs/react/guides/leaving-calls/

---

## Checklist de Implementación

- [ ] Instalar `@stream-io/video-react-sdk`
- [ ] Importar estilos del SDK en `main.tsx`
- [ ] Configurar variables de entorno
- [ ] Crear `videoClient.ts` con factory functions
- [ ] Implementar `StartCallPage` para ingresar nombre
- [ ] Implementar `CallPage` con StreamVideo y StreamCall
- [ ] Configurar backend para generar tokens
- [ ] Agregar manejo de errores y permisos
- [ ] Implementar cleanup en useEffect
- [ ] Probar con dos dispositivos usando mismo CALL_ID

---

Este prompt está diseñado para generar un proyecto funcional completo de videollamadas punto a punto usando el React Video SDK oficial de GetStream, siguiendo las mejores prácticas y la documentación oficial.

