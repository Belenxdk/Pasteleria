const CLAVE = 'milsabores_token'
const CLAVE_ANTERIOR = 'milsabores_sesion'

function recuperarToken() {
  try {
    const actual = sessionStorage.getItem(CLAVE)
    const anterior = sessionStorage.getItem(CLAVE_ANTERIOR)
    sessionStorage.removeItem(CLAVE_ANTERIOR)
    const valor = actual || (anterior && JSON.parse(anterior)?.token)
    return typeof valor === 'string' ? valor : null
  } catch {
    return null
  }
}

let token = recuperarToken()
if (token) guardarToken(token)

export function obtenerToken() {
  return token
}

export function guardarToken(valor) {
  token = valor
  try {
    if (valor) sessionStorage.setItem(CLAVE, valor)
    else sessionStorage.removeItem(CLAVE)
  } catch {
    // El inicio de sesión y el cierre siguen disponibles en memoria.
  }
}

export function invalidarToken(valor) {
  if (valor && valor === token) {
    guardarToken(null)
    window.dispatchEvent(new Event('sesion-invalida'))
  }
}
