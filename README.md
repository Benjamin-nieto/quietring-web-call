# Quietring Web Call

React + TypeScript + Vite template project for web applications with GetStream Video SDK integration.

## Setup

```bash
npm install
```

## Configuration

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
VITE_STREAM_API_KEY=tu_api_key_aqui
VITE_BACKEND_TOKEN_ENDPOINT=http://localhost:3001/api/token
```

**IMPORTANTE**: 
- La API key se obtiene del dashboard de GetStream (https://dashboard.getstream.io/)
- El token **NUNCA** debe generarse en el frontend por seguridad
- El token debe generarse desde tu backend usando el SDK de servidor de GetStream
- El backend debe validar la identidad del usuario antes de generar el token

### Backend para Generar Tokens

Necesitas un backend que genere tokens JWT para los usuarios. Consulta `docs/GETSTREAM_INTEGRATION_PROMPT.md` para ver un ejemplo de implementación con Node.js/Express.

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Preview

```bash
npm run preview
```

## Estructura del Proyecto

- `src/views/LoginView/` - Vista de login donde el usuario ingresa nombre y apellido
- `src/views/FaceCaptureView/` - Vista para capturar foto del usuario
- `src/views/VideoCallView/` - Vista de videollamada con GetStream
- `src/services/videoClient.ts` - Factory functions para crear el cliente de GetStream y obtener tokens

## Flujo de la Aplicación

1. **Login** → Usuario ingresa nombre y apellido
2. **Face Capture** → Usuario toma una foto para identificación
3. **Video Call** → Usuario se une a la videollamada usando GetStream

Todos los usuarios que se unan con el mismo `CALL_ID` estarán en la misma videollamada.
