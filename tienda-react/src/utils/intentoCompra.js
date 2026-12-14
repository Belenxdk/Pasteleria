function claveLocal(idUsuario) {
  return `milsabores_intento_${idUsuario}`
}

export function leerIntento(idUsuario) {
  try {
    const intento = JSON.parse(sessionStorage.getItem(claveLocal(idUsuario)))
    return typeof intento?.clave === 'string' ? intento : null
  } catch {
    return null
  }
}

export async function guardarIntento(idUsuario, pedido) {
  const datos = new TextEncoder().encode(JSON.stringify(pedido))
  const huella = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', datos))).join(',')
  const anterior = leerIntento(idUsuario)
  if (anterior?.huella === huella) return anterior.clave

  const clave = crypto.randomUUID()
  sessionStorage.setItem(claveLocal(idUsuario), JSON.stringify({ clave, huella }))
  return clave
}

export function cerrarIntento(idUsuario) {
  try {
    sessionStorage.removeItem(claveLocal(idUsuario))
  } catch {
    // Una respuesta confirmada se puede recuperar en Mis compras.
  }
}
