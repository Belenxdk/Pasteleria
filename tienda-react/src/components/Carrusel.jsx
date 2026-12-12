import { useEffect, useId, useRef, useState } from 'react'
import Icono from './Icono.jsx'
import TarjetaProducto from './TarjetaProducto.jsx'
import './carrusel.css'

// La posición se obtiene del desplazamiento real, también al deslizar con el dedo.
export default function Carrusel({ titulo, nombre, children }) {
  const seccion = useRef(null)
  const pista = useRef(null)
  const lista = useId()
  const [actual, setActual] = useState(0)
  const [posiciones, setPosiciones] = useState([0])

  useEffect(() => {
    const el = seccion.current
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return
      el.classList.add('visible')
      observador.disconnect()
    }, { rootMargin: '0px 0px 32px' })
    observador.observe(el)
    return () => observador.disconnect()
  }, [])

  useEffect(() => {
    const el = pista.current
    function medir() {
      const fin = Math.max(0, el.scrollWidth - el.clientWidth)
      const puntos = Array.from(el.children, item => Math.min(item.offsetLeft, fin))
      setPosiciones([...new Set(puntos.length ? puntos : [0])])
    }
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    for (const nodo of el.children) observador.observe(nodo)
    return () => observador.disconnect()
  }, [children.length])

  useEffect(() => {
    const el = pista.current
    function sincronizar() {
      const x = el.scrollLeft
      setActual(posiciones.reduce((mejor, punto, i) =>
        Math.abs(punto - x) < Math.abs(posiciones[mejor] - x) ? i : mejor, 0))
    }
    sincronizar()
    el.addEventListener('scroll', sincronizar, { passive: true })
    return () => el.removeEventListener('scroll', sincronizar)
  }, [posiciones])

  function ir(i) {
    pista.current.scrollTo({ left: posiciones[i] })
  }

  return <section ref={seccion} aria-label={nombre} aria-roledescription="carrusel"
    className="carrusel productos-destacados">
    {titulo && <h2>{titulo}</h2>}
    <div ref={pista} id={lista} className="pista">{children}</div>
    <Controles nombre={nombre} lista={lista} cantidad={posiciones.length} actual={actual} ir={ir} />
  </section>
}

export function Controles({ nombre, lista, cantidad, actual, ir }) {
  if (cantidad < 2) return null
  return <>
    <div className="flechas">
      <button type="button" onClick={() => ir(actual - 1)} disabled={actual === 0}
        aria-controls={lista} aria-label={'Anterior en ' + nombre}><Icono nombre="atras" /></button>
      <button type="button" onClick={() => ir(actual + 1)} disabled={actual === cantidad - 1}
        aria-controls={lista} aria-label={'Siguiente en ' + nombre}><Icono nombre="siguiente" /></button>
    </div>
    <div className="puntos">
      {Array.from({ length: cantidad }, (_, i) => <button type="button" key={i}
        aria-label={nombre + ', posición ' + (i + 1) + ' de ' + cantidad}
        aria-controls={lista} aria-current={i === actual ? 'true' : undefined} onClick={() => ir(i)} />)}
    </div>
  </>
}

export function CarruselProductos({ titulo, productos }) {
  if (!productos.length) return null
  return <Carrusel nombre={titulo} titulo={titulo}>
    {productos.map(p => <TarjetaProducto key={p.id} producto={p} compacto />)}
  </Carrusel>
}
