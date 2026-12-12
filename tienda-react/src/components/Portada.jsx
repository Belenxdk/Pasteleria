import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FondoMovil from './FondoMovil.jsx'
import { Controles } from './Carrusel.jsx'
import Icono from './Icono.jsx'
import { formatearPrecio } from '../utils/formato.js'
import './portada.css'

function Mensaje({ producto, visible }) {
  const Titulo = visible ? 'h1' : 'h2'
  return <div className="mensaje-portada">
    <span className="antetitulo">Repostería artesanal · Desde 1950</span>
    <Titulo>{producto ? producto.nombre : <>Endulzamos tus momentos <em>especiales</em></>}</Titulo>
    <p>{producto ? producto.descripcion : 'Tortas, pasteles y postres para celebrar y compartir.'}</p>
    <Link className="btn btn-primario" to={producto ? '/productos/' + encodeURIComponent(producto.id) : '/productos'}>
      {producto ? 'Ver producto' : 'Ver productos'} <Icono nombre="siguiente" size={18} />
    </Link>
  </div>
}

function Diapositivas({ productos }) {
  const pista = useRef(null)
  const inicio = useRef(null)
  const lista = useId()
  const [estado, guardar] = useState({})
  const [elegida, elegir] = useState(null)

  // Se decodifica el propio elemento que se va a mostrar, incluso con caché fría.
  useEffect(() => {
    let vigente = true
    function terminar(id, resultado) {
      if (vigente) guardar(prev => ({ ...prev, [id]: resultado }))
    }
    for (const foto of pista.current.querySelectorAll('img')) {
      const id = foto.dataset.id
      foto.decode().then(() => terminar(id, 'lista'), () => terminar(id, 'error'))
    }
    return () => { vigente = false }
  }, [])

  const candidatas = productos.filter(p => estado[p.id] !== 'error')
  // Una segunda foto más rápida nunca sustituye a la primera durante el arranque.
  const primera = candidatas[0]
  const pendiente = candidatas.findIndex(p => estado[p.id] !== 'lista')
  const listas = pendiente < 0 ? candidatas : candidatas.slice(0, pendiente)
  const actual = Math.max(0, listas.findIndex(p => p.id === elegida))
  const activa = listas[actual]
  const ir = i => { if (listas[i]) elegir(listas[i].id) }

  function deslizar(e) {
    const desde = inicio.current
    inicio.current = null
    if (!desde || !activa) return
    const dx = e.changedTouches[0].clientX - desde.clientX
    const dy = e.changedTouches[0].clientY - desde.clientY
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) ir(actual - Math.sign(dx))
  }

  return <section aria-label="Portada" aria-roledescription="carrusel" className="carrusel portada">
    <div ref={pista} id={lista} className="pista" aria-live="polite"
      onTouchStart={e => { inicio.current = e.touches.length === 1 ? e.touches[0] : null }}
      onTouchEnd={deslizar} onTouchCancel={() => { inicio.current = null }}>
      {!primera && <div className="banner"><Mensaje visible /><div className="foto-portada reserva" /></div>}
      {candidatas.map(p => {
        const visible = (activa ?? primera) === p
        const decodificada = estado[p.id] === 'lista'
        return <div className="banner" key={p.id} inert={!visible} aria-hidden={!visible}>
          <Mensaje producto={p === primera ? null : p} visible={visible} />
          <div className={decodificada ? "foto-portada" : "foto-portada reserva"}>
            <img className="imagen-parallax" data-id={p.id} src={p.imagen} alt="" fetchPriority={p === primera ? 'high' : 'low'} />
            {decodificada && <Link to={'/productos/' + encodeURIComponent(p.id)} className="etiqueta-portada">
              {p.nombre} <strong>{formatearPrecio(p.precio)}</strong>
            </Link>}
          </div>
        </div>
      })}
    </div>
    {activa && <Controles nombre="Portada" lista={lista} cantidad={listas.length} actual={actual} ir={ir} />}
  </section>
}

export default function Portada({ productos = [] }) {
  const fotos = productos.filter(p => p.imagen)
  return <FondoMovil id="inicio">
    <Diapositivas key={JSON.stringify(fotos.map(p => [p.id, p.imagen]))} productos={fotos} />
  </FondoMovil>
}
