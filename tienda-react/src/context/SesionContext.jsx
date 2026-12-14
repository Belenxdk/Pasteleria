import { useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { obtenerSesion, renovarSesion, suscribirSesion, verificarSesion } from '../data/auth.js'
import { obtenerToken, invalidarToken } from '../data/token.js'

export function useSesion() {
  return useSyncExternalStore(suscribirSesion, obtenerSesion)
}

export function SesionProvider({ children }) {
  const { estado, usuario } = useSesion()
  const [aviso, setAviso] = useState(false)
  const [error, setError] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const ubicacion = useLocation()
  const navegar = useNavigate()

  useEffect(() => {
    if (estado === 'verificando') verificarSesion()
  }, [estado])

  useEffect(() => {
    setAviso(false)
    setError(false)
    if (!usuario) return
    const token = obtenerToken()
    const espera = Math.max(0, Date.parse(usuario.venceEn) - Date.now())
    const temporizador = setTimeout(() => invalidarToken(token), espera)
    const alerta = setTimeout(() => setAviso(true), Math.max(0, espera - 300000))
    return () => { clearTimeout(temporizador); clearTimeout(alerta) }
  }, [usuario])

  useEffect(() => {
    if (estado !== 'invalida' || ubicacion.pathname === '/login') return
    navegar('/login', {
      replace: true,
      state: { destino: ubicacion.pathname + ubicacion.search, vencida: true },
    })
  }, [estado, ubicacion, navegar])

  async function renovar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const password = formulario.elements.password.value
    formulario.reset()
    setOcupado(true)
    try {
      await renovarSesion(password)
    } catch {
      setError(true)
    } finally {
      setOcupado(false)
    }
  }

  return <>
    {aviso && usuario && <form className="container alert alert-warning" onSubmit={renovar}>
      <p>Tu sesión está por vencer. Renovarla cerrará las demás sesiones de tu cuenta.</p>
      <label>Contraseña actual
        <input className="form-control" name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="btn btn-primary ms-2" disabled={ocupado}>Renovar sesión</button>
      {error && <p role="alert">No se pudo renovar. Verifica la contraseña y la conexión.</p>}
    </form>}
    {children}
  </>
}
