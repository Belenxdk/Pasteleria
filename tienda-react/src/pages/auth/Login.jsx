import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { iniciarSesion } from '../../data/auth.js'
import { useSesion } from '../../context/SesionContext.jsx'

export default function Login() {
  const { state } = useLocation()
  const { estado, usuario } = useSesion()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function manejarLogin(evento) {
    evento.preventDefault()
    setError('')
    setEnviando(true)
    try {
      await iniciarSesion(email, password)
    } catch (ex) {
      setError(ex.message)
    } finally {
      setEnviando(false)
    }
  }

  if (usuario) {
    const ruta = state?.destino
    const destinoCliente = typeof ruta === 'string' && /^\/(?![\/\\])/.test(ruta)
      && !/^\/(admin|login|registro)(\/|\?|$)/.test(ruta) ? ruta : '/'
    const destino = usuario.rol === 'CLIENTE' ? destinoCliente : '/admin'
    return <Navigate to={destino} replace />
  }

  return (
    <main className="container py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h1 className="h2 mb-3">Iniciar sesión</h1>
              {(state?.vencida || estado === 'invalida') &&
                <p className="alert alert-warning" role="status">La sesión venció o dejó de ser válida. Ingresa nuevamente.</p>}
              {error && <p className="alert alert-danger" role="alert">{error}</p>}
              <form onSubmit={manejarLogin}>
                <div className="mb-3">
                  <label htmlFor="login-email" className="form-label">Correo electrónico</label>
                  <input id="login-email" type="email" className="form-control" value={email}
                    onChange={e => setEmail(e.target.value)} autoComplete="username" maxLength={100} required />
                </div>
                <div className="mb-3">
                  <label htmlFor="login-password" className="form-label">Contraseña</label>
                  <input id="login-password" type="password" className="form-control" value={password}
                    onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
                </div>
                <button type="submit" className="btn btn-success w-100" disabled={enviando || estado === 'verificando'}>
                  {enviando || estado === 'verificando' ? 'Verificando…' : 'Ingresar'}
                </button>
              </form>
              <Link to="/registro" state={state} className="d-inline-block mt-3">Crear una cuenta</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
