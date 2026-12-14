const CLAVE = 'carrito-mil-sabores'

export function limpiarUsuariosAnteriores() {
  try {
    localStorage.removeItem('milsabores_usuarios')
  } catch {
    // El navegador puede bloquear el almacenamiento.
  }
}

export function leerCarrito() {
  try {
    const guardado = localStorage.getItem(CLAVE)
    return guardado ? JSON.parse(guardado) : []
  } catch {
    return []
  }
}

export function guardarCarrito(carrito) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(carrito))
  } catch {
    // El carrito sigue funcionando en memoria.
  }
}
