import { Card, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PrecioProducto from './PrecioProducto.jsx'
import { useCarrito } from '../context/CartContext.jsx'
export default function TarjetaProducto({ producto, compacto = false }) {
  const { carrito, agregarAlCarrito } = useCarrito()
  const { id, nombre, imagen, stock } = producto
  const cantidad = carrito.find(i => i.id === id)?.cantidad ?? 0
  const agotado = stock != null && stock <= cantidad
  const ruta = `/productos/${encodeURIComponent(id)}`
  return <Card className="tarjeta-producto h-100">
    <Link to={ruta} aria-label={`Ver detalle de ${nombre}`}><Card.Img loading="lazy" variant="top" src={imagen} alt={nombre} className="imagen-producto" /></Link>
    <Card.Body className="d-flex flex-column text-center">
      <Card.Title>{nombre}</Card.Title><small className="text-muted">{producto.categoria}</small>
      <PrecioProducto producto={producto} />
      {!compacto && <Link to={ruta} className="btn btn-primary btn-agregar mt-auto mb-2">Ver detalle</Link>}
      <Button className="btn-agregar mt-auto" aria-label={compacto ? (agotado ? 'Sin unidades de ' : 'Añadir ') + nombre : undefined} disabled={agotado} onClick={() => agregarAlCarrito(producto)}>{agotado ? 'Sin unidades disponibles' : 'Agregar al carrito'}</Button>
    </Card.Body>
  </Card>
}
