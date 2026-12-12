import { formatearPrecio } from '../utils/formato.js'
import './resumen-pedido.css'

export default function ResumenPedido({ orden, carrito = [] }) {
  return <section className="panel-tienda resumen-pedido">
    <h2>Resumen de compra</h2>
    <ul>
      {orden.items.map(item => {
        const imagen = carrito.find(p => p.id === item.productoId)?.imagen
        return <li key={item.productoId}>
          {imagen && <img src={imagen} alt="" width="60" height="68" />}
          <div>
            <strong>{item.nombre}</strong>
            <small>{item.cantidad} × {formatearPrecio(item.precioUnitario)}</small>
            {item.descuento > 0 && <small>Descuento de {formatearPrecio(item.descuento)}</small>}
          </div>
          <strong>{formatearPrecio(item.subtotal)}</strong>
        </li>
      })}
    </ul>
    <dl>
      <div><dt>Subtotal</dt><dd>{formatearPrecio(orden.subtotal)}</dd></div>
      <div><dt>Descuento</dt><dd>{orden.descuento > 0 && '−'}{formatearPrecio(orden.descuento)}</dd></div>
      <div><dt>Total</dt><dd>{formatearPrecio(orden.total)}</dd></div>
    </dl>
  </section>
}
