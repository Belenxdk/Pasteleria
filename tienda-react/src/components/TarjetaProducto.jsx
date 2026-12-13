import { useEffect, useRef, useState } from 'react'
import Icono from './Icono.jsx'
import useFavoritos from '../context/useFavoritos.js'
import { estaEnOferta } from '../utils/ofertas.js'
import { Card, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PrecioProducto from './PrecioProducto.jsx'
import { useCarrito } from '../context/CartContext.jsx'
export default function TarjetaProducto({ producto, compacto = false }) {
  const { carrito, agregarAlCarrito } = useCarrito()
  const { id, nombre, imagen, stock } = producto
  const cantidad = carrito.find(i => i.id === id)?.cantidad ?? 0
  const agotado = stock != null && stock <= cantidad
  const { favoritos, alternar } = useFavoritos()
  const guardado = favoritos.has(id)
  const [agregado, mostrar] = useState(false)
  const aviso = useRef(null)
  useEffect(() => () => clearTimeout(aviso.current), [])
  function agregar() {
    agregarAlCarrito(producto)
    mostrar(true)
    clearTimeout(aviso.current)
    aviso.current = setTimeout(() => mostrar(false), 1300)
  }
  const ruta = `/productos/${encodeURIComponent(id)}`
  return <Card as="article" className="tarjeta-producto h-100">
    <button className="favorito" aria-pressed={guardado} aria-label={'Favorito: ' + nombre}
      onClick={() => alternar(id)}><Icono nombre="corazon" /></button>
    {stock === 0 ? <span className="sello agotado">Agotado</span> :
      estaEnOferta(producto) && <span className="sello">Oferta</span>}
    <Link className="foto-producto" to={ruta} aria-label={'Ver detalle de ' + nombre}>
      <Card.Img loading="lazy" variant="top" src={imagen} alt={nombre} className="imagen-producto" />
    </Link>
    <Card.Body className="d-flex flex-column">
      <small className="familia">{producto.categoria}</small>
      <Card.Title as={compacto ? 'h3' : 'h2'}><Link to={ruta}>{nombre}</Link></Card.Title>
      <PrecioProducto producto={producto} />
      <div className="acciones-tarjeta mt-auto">
        {!compacto && <Link to={ruta} className="volver">Ver detalle</Link>}
        <Button className="btn-agregar" aria-label={compacto ? (agotado ? 'Sin unidades de ' : 'Añadir ') + nombre : undefined}
          disabled={agotado} onClick={agregar}>
          {agotado ? 'Sin unidades disponibles' : 'Agregar al carrito'}
        </Button>
        <span role="status" className="aviso-bolsa">{agregado && <><Icono nombre="listo" size={16} /> Agregado al carrito</>}</span>
      </div>
    </Card.Body>
  </Card>
}
