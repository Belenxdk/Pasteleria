import axios from 'axios'
import { invalidarToken, obtenerToken } from '../data/token.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
})

api.interceptors.request.use((config) => {
  const token = obtenerToken()
  if (token && !['/auth/login', '/auth/registro'].includes(config.url)) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const cabecera = error.config?.headers?.get('Authorization')
    if (error.response?.status === 401 && cabecera?.startsWith('Bearer ')) {
      invalidarToken(cabecera.substring(7))
    }
    if (error.response?.status === 403 && cabecera?.startsWith('Bearer ')) {
      window.dispatchEvent(new Event('permisos-rechazados'))
    }
    return Promise.reject(error)
  },
)

export default api
