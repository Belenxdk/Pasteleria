import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icono from './Icono.jsx'

export default function Historia() {
  const [abierto, abrir] = useState(false)
  const zona = useRef(null)
  const pestaña = useRef(null)

  useEffect(() => {
    if (!abierto) return
    const inicio = window.scrollY
    function fuera(e) {
      if (!zona.current.contains(e.target)) abrir(false)
    }
    function tecla(e) {
      if (e.key === 'Escape') {
        abrir(false)
        pestaña.current.focus({ preventScroll: true })
      }
    }
    function desplazar() {
      if (Math.abs(window.scrollY - inicio) > 32) abrir(false)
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
    <button ref={pestaña} className="pestana" aria-expanded={abierto} aria-controls="historia-panel"
      onClick={() => abrir(!abierto)}>Nuestra historia</button>
    <div id="historia-panel" inert={!abierto}>
      <img src="/img/productos/tienda.jpg" alt="Fachada de la pastelería" loading="lazy" />
      <button className="cerrar-historia" aria-label="Cerrar historia"
        onClick={() => { abrir(false); pestaña.current.focus({ preventScroll: true }) }}>×</button>
      <div>
        <span className="antetitulo">Desde 1950</span>
        <h2>Nuestra historia</h2>
        <p>Desde 1950, Pastelería Mil Sabores acompaña los momentos más importantes de nuestros clientes.
          Comenzamos como un pequeño local familiar y hoy seguimos fieles a las mismas recetas artesanales.</p>
        <Link className="volver" to="/nosotros">Conócenos más <Icono nombre="siguiente" /></Link>
      </div>
    </div>
  </aside>
}
