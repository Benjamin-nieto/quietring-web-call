import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Input } from '../../ui/Input/Input'
import { Button } from '../../ui/Button/Button'
import './LoginView.css'

export function LoginView() {
  const [searchParams] = useSearchParams()
  const [nombre, setNombre] = useState('')
  //const [apellido, setApellido] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const sessionId = searchParams.get('id')
  console.log('sessionId', sessionId)
  
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsLoading(true)
    try {
      //console.log('Login attempt:', { nombre, apellido, sessionId })

      localStorage.setItem('nombre', nombre)
      //localStorage.setItem('apellido', apellido)
      if (sessionId) {
        localStorage.setItem('sessionId', sessionId)
      }

      navigate('/face-capture')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="login-view">
      <div className="login-view__background">
        <div className="login-view__circle login-view__circle--orange"></div>
        <div className="login-view__circle login-view__circle--white"></div>
      </div>
      <div className="login-view__container">
        <div className="login-view__header">
          <h1 className="login-view__title">Identificación</h1>
          <p className="login-view__subtitle">¡Por su seguridad! Identificarse</p>
        </div>
        <form onSubmit={handleSubmit} className="login-view__form">
          <div className="login-view__fields">
            <div className="login-view__field">
              <Input
                type="text"
                name="nombre"
                id="nombre"
                placeholder="Nombre Completo"
                value={nombre}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNombre(e.target.value)}
                required
                fullWidth
                className="login-view__input"
              />
            </div>
        {/*<div className="login-view__field">
              <Input
                type="text"
                name="apellido"
                id="apellido"
                placeholder="Apellido*"
                value={apellido}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setApellido(e.target.value)}
                required
                fullWidth
                className="login-view__input"
              />
            </div>*/}
          </div>
          <Button
            type="submit"
            variant="primary"
            loading={isLoading}
            fullWidth
            className="login-view__button"
            disabled={!sessionId}
          >
            Siguiente
          </Button>
        </form>
      </div>
    </div>
  )
}

export default LoginView
