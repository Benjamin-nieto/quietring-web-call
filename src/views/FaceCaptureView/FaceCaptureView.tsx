import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../ui/Button/Button'
import './FaceCaptureView.css'

export function FaceCaptureView() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasPermission, setHasPermission] = useState(false)
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null)

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setHasPermission(false)
  }

  const startCamera = async () => {
    try {
      setIsLoading(true)
      setError(null)
      setHasPermission(false)

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      })

      streamRef.current = stream
      setHasPermission(true)

      if (videoRef.current) {
        videoRef.current.srcObject = stream

        videoRef.current.onloadedmetadata = async () => {
          if (videoRef.current) {
            await videoRef.current.play().catch(err => {
              console.error('Error playing video:', err)
              setError('Error al reproducir el video de la cámara')
            })

            setIsLoading(false)
          }
        }
      }
    } catch (err) {
      console.error('Error accessing camera:', err)
      setError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Se necesita permiso para acceder a la cámara'
          : 'Error al acceder a la cámara. Por favor, verifica que tu dispositivo tenga una cámara disponible.'
      )
      setHasPermission(false)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!capturedPhoto) {
      startCamera()
    }

    return () => {
      if (!capturedPhoto) {
        stopCamera()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capturedPhoto])

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Aplicar transformación de espejo (scaleX(-1)) al canvas
    ctx.save()
    ctx.scale(-1, 1)
    ctx.translate(-canvas.width, 0)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    ctx.restore()

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
    setCapturedPhoto(dataUrl)
    stopCamera()
  }

  const handleContinue = () => {
    if (!capturedPhoto) return

    const nombre = localStorage.getItem('nombre') || ''
    const apellido = localStorage.getItem('apellido') || ''
    const sessionId = localStorage.getItem('sessionId') || ''

    const userData = {
      nombre,
      apellido,
      sessionId,
      photo: capturedPhoto
    }

    localStorage.setItem('userPhoto', capturedPhoto)
    localStorage.setItem('isAuthenticated', 'true')
    localStorage.setItem('userData', JSON.stringify(userData))

    navigate('/video-call')
  }

  const handleRetake = () => {
    setCapturedPhoto(null)
  }

  const handleCancel = () => {
    stopCamera()
    navigate('/login')
  }

  return (
    <div className="face-capture-view">
      <div className="face-capture-view__background">
        <div className="face-capture-view__circle face-capture-view__circle--orange"></div>
        <div className="face-capture-view__circle face-capture-view__circle--white"></div>
      </div>

      {capturedPhoto ? (
        <div className="face-capture-view__preview-container">
          <div className="face-capture-view__preview">
            <img 
              src={capturedPhoto} 
              alt="Foto capturada" 
              className="face-capture-view__preview-image"
            />
          </div>
          <div className="face-capture-view__preview-actions">
            <Button
              variant="secondary"
              onClick={handleRetake}
              className="face-capture-view__button face-capture-view__button--retake"
            >
              Volver a tomar
            </Button>
            <Button
              variant="primary"
              onClick={handleContinue}
              className="face-capture-view__button face-capture-view__button--continue"
            >
              Continuar
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="face-capture-view__video-container">
            <video
              ref={videoRef}
              className="face-capture-view__video"
              autoPlay
              playsInline
              muted
            />
            
            <div className="face-capture-view__silhouette">
              <div className="face-capture-view__silhouette-inner">
              </div>
            </div>

            {isLoading && (
              <div className="face-capture-view__loading">
                <div className="face-capture-view__spinner"></div>
                <p>Accediendo a la cámara...</p>
              </div>
            )}

            {error && (
              <div className="face-capture-view__error">
                <p>{error}</p>
                <Button
                  variant="primary"
                  onClick={handleCancel}
                  className="face-capture-view__error-button"
                >
                  Volver
                </Button>
              </div>
            )}

            <canvas ref={canvasRef} className="face-capture-view__canvas" style={{ display: 'none' }} />
          </div>

          {!isLoading && !error && hasPermission && (
            <div className="face-capture-view__actions">
              <Button
                variant="secondary"
                onClick={handleCancel}
                className="face-capture-view__button face-capture-view__button--cancel"
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={handleCapture}
                className="face-capture-view__button face-capture-view__button--capture"
              >
                Capturar Foto
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default FaceCaptureView
