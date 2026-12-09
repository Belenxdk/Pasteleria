import { useEffect, useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { obtenerSesion, suscribirSesion, verificarSesion } from '../data/auth.js'
import { obtenerToken, invalidarToken } from '../data/token.js'

export function useSesion() {
  return useSyncExternalStore(suscribirSesion, obtenerSesion)
}

export function SesionProvider({ children }) {
  const { estado, usuario } = useSesion()
  const ubicacion = useLocation()
  const navegar = useNavigate()

  useEffect(() => {
    if (estado === 'verificando') verificarSesion()
  }, [estado])

  useEffect(() => {
    if (!usuario) return
    const token = obtenerToken()
    const espera = Math.max(0, Date.parse(usuario.venceEn) - Date.now())
    const temporizador = setTimeout(() => invalidarToken(token), espera)
    return () => clearTimeout(temporizador)
  }, [usuario])

  useEffect(() => {
    if (estado !== 'invalida' || ubicacion.pathname === '/login') return
    navegar('/login', {
      replace: true,
      state: { destino: ubicacion.pathname + ubicacion.search, vencida: true },
    })
  }, [estado, ubicacion, navegar])

  return children
}
