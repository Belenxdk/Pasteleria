import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './historia.css'
import Icono from './Icono.jsx'

export default function Historia() {
  const [abierto, abrir] = useState(false)
  const zona = useRef(null)
  const sello = useRef(null)

  useLayoutEffect(() => {
    if (!abierto) return
    const inicio = window.scrollY
    function fuera(e) {
      if (!zona.current.contains(e.target)) abrir(false)
    }
    function tecla(e) {
      if (e.key === 'Escape') {
        abrir(false)
        sello.current.focus({ preventScroll: true })
      }
    }
    function desplazar() {
      if (Math.abs(window.scrollY - inicio) > 32) {
        if (zona.current.contains(document.activeElement)) sello.current.focus({ preventScroll: true })
        abrir(false)
      }
    }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('focusin', fuera)
    document.addEventListener('keydown', tecla)
    window.addEventListener('scroll', desplazar, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('focusin', fuera)
      document.removeEventListener('keydown', tecla)
      window.removeEventListener('scroll', desplazar)
    }
  }, [abierto])

  return <aside ref={zona} className={'historia' + (abierto ? ' abierta' : '')}>
    <div className="postal">
      <button ref={sello} type="button" className="matasellos" aria-label="Nuestra historia"
        aria-expanded={abierto} aria-controls="historia-panel" onClick={() => abrir(!abierto)}>
        Desde <strong>1950</strong>
      </button>
      <img src="/img/productos/tienda.jpg" alt={abierto ? 'Fachada de la pastelería' : ''} />
      <div id="historia-panel" inert={!abierto}>
        <button type="button" className="cerrar-historia" aria-label="Cerrar historia"
          onClick={() => { abrir(false); sello.current.focus({ preventScroll: true }) }}>
          <Icono nombre="cerrar" size={18} />
        </button>
        <h2>Nuestra historia</h2>
        <p>En 1950 abrimos un pequeño local familiar. Desde entonces, en Mil Sabores seguimos preparando
          nuestras recetas artesanales para acompañar tus celebraciones.</p>
        <Link className="btn btn-primario" to="/nosotros">Conoce nuestra historia <Icono nombre="siguiente" size={17} /></Link>
      </div>
    </div>
  </aside>
}
