import { useMemo, useSyncExternalStore } from 'react'
import { useSesion } from './SesionContext.jsx'

const memoria = new Map()
function leer(clave) {
  try { return localStorage.getItem(clave) }
  catch { return memoria.get(clave) }
}
function suscribir(avisar) {
  window.addEventListener('storage', avisar)
  window.addEventListener('favoritos', avisar)
  return () => {
    window.removeEventListener('storage', avisar)
    window.removeEventListener('favoritos', avisar)
  }
}
function lista(valor) {
  try {
    const ids = JSON.parse(valor)
    return new Set(Array.isArray(ids) ? ids : [])
  } catch { return new Set() }
}

export default function useFavoritos() {
  const { usuario } = useSesion()
  const clave = 'mil-sabores:favoritos:' + (usuario?.id ?? 'visita')
  const valor = useSyncExternalStore(suscribir, () => memoria.get(clave) ?? leer(clave))
  const favoritos = useMemo(() => lista(valor), [valor])

  function alternar(id) {
    const nuevos = new Set(favoritos)
    if (!nuevos.delete(id)) nuevos.add(id)
    const datos = JSON.stringify([...nuevos])
    try {
      localStorage.setItem(clave, datos)
      memoria.delete(clave)
    } catch { memoria.set(clave, datos) }
    window.dispatchEvent(new Event('favoritos'))
  }
  return { favoritos, alternar }
}
