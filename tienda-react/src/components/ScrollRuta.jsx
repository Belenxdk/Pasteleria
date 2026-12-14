import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

export default function ScrollRuta() {
  const { pathname, key } = useLocation()
  const tipo = useNavigationType()
  const posiciones = useRef(new Map())
  const anterior = useRef(null)

  useLayoutEffect(() => {
    const original = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => { history.scrollRestoration = original }
  }, [])

  useLayoutEffect(() => {
    const guardadas = posiciones.current
    const mismaPagina = anterior.current === pathname
    anterior.current = pathname
    const destino = tipo === 'POP' ? guardadas.get(key) ?? 0 : 0
    const restaurar = () => window.scrollTo({ top: destino, behavior: 'instant' })
    if (!mismaPagina) restaurar()
    let y = window.scrollY
    // La altura de la maqueta de carga puede limitar la posición al volver atrás.
    const observador = new ResizeObserver(() => {
      if (document.querySelector('main .carga')) return
      observador.disconnect()
      restaurar()
      y = window.scrollY
    })
    if (!mismaPagina && destino && document.querySelector('main .carga')) {
      observador.observe(document.body)
    }
    function recordar() {
      if (window.scrollY !== y) observador.disconnect()
      y = window.scrollY
    }
    window.addEventListener('scroll', recordar, { passive: true })
    return () => {
      observador.disconnect()
      window.removeEventListener('scroll', recordar)
      guardadas.set(key, y)
      if (guardadas.size > 50) guardadas.delete(guardadas.keys().next().value)
    }
  }, [key, pathname, tipo])
  return null
}
