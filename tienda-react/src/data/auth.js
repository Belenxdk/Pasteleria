import api from '../servicios/api.js'
import { mensajeDeError } from '../servicios/errores.js'
import { guardarToken, obtenerToken } from './token.js'

let sesion = { estado: obtenerToken() ? 'verificando' : 'anonima', usuario: null }
let consulta = null
const suscriptores = new Set()

function publicar(estado, usuario = null) {
  sesion = { estado, usuario }
  suscriptores.forEach(avisar => avisar())
}

export function suscribirSesion(avisar) {
  suscriptores.add(avisar)
  return () => suscriptores.delete(avisar)
}

export function obtenerSesion() {
  return sesion
}

export function verificarSesion() {
  const token = obtenerToken()
  if (!token) return Promise.resolve(null)
  if (consulta?.token === token) return consulta.promesa

  const promesa = api.get('/auth/me').then(({ data }) => {
    if (token !== obtenerToken()) return null
    publicar('activa', data)
    return data
  }).catch(error => {
    if (token === obtenerToken()) {
      if (error.response?.status === 401) {
        guardarToken(null)
        publicar('invalida')
      } else {
        publicar('error')
      }
    }
    return null
  }).finally(() => {
    if (consulta?.promesa === promesa) consulta = null
  })

  consulta = { token, promesa }
  return promesa
}

async function autenticar(ruta, datos) {
  try {
    const { data } = await api.post(ruta, datos)
    guardarToken(data.token)
    publicar('verificando')
    const usuario = await verificarSesion()
    if (!usuario) throw new Error('No se pudo verificar la sesión. Intenta nuevamente.')
    return usuario
  } catch (error) {
    if (ruta === '/auth/login' && error.response?.status === 401) {
      throw new Error('Correo o contraseña incorrectos.')
    }
    if (!error.response && !error.isAxiosError) throw error
    throw Object.assign(new Error(mensajeDeError(error)), { campos: error.response?.data?.campos })
  }
}

export function iniciarSesion(email, password) {
  return autenticar('/auth/login', { email: email.trim().toLowerCase(), password })
}

export function registrarse({ nombre, email, password, run, apellidos, direccion, region, comuna, fechaNacimiento }) {
  return autenticar('/auth/registro', {
    nombre: nombre.trim(), email: email.trim().toLowerCase(), password,
    run: run.trim().toUpperCase(), apellidos: apellidos.trim(), direccion: direccion.trim(), fechaNacimiento: fechaNacimiento || null,
    ...(region ? { region, comuna } : {}),
  })
}

export async function renovarSesion(password) {
  const anterior = obtenerToken()
  const { data } = await api.post('/auth/renovar', { password })
  if (!anterior || anterior !== obtenerToken()) return null
  guardarToken(data.token)
  return verificarSesion()
}

export function cerrarSesion() {
  guardarToken(null)
  publicar('anonima')
}

window.addEventListener('sesion-invalida', () => publicar('invalida'))
window.addEventListener('permisos-rechazados', () => verificarSesion())
