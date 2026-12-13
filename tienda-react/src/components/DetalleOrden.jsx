import { Table } from 'react-bootstrap'
import { formatearPrecio } from '../utils/formato.js'

export const etiquetaEstado = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  EN_DESPACHO: 'En despacho',
  ENTREGADA: 'Entregada',
  PAGO_RECHAZADO: 'Pago rechazado',
  APROBADO: 'Aprobado',
  RECHAZADO: 'Rechazado',
  SIN_REGISTRO: 'Sin registro (orden anterior)',
}

export function EstadoOrden({ estado, pago = false }) {
  const variantes = { APROBADO: 'success', ENTREGADA: 'success', RECHAZADO: 'danger',
    PAGO_RECHAZADO: 'danger', PENDIENTE: 'warning', EN_PREPARACION: 'info', EN_DESPACHO: 'primary' }
  return <span className={`badge text-bg-${variantes[estado] ?? 'secondary'} text-wrap`}>
    <span className="visually-hidden">{pago ? 'Pago: ' : 'Orden: '}</span>{etiquetaEstado[estado] ?? estado}
  </span>
}

export function DesgloseOrden({ orden }) {
  return (
    <div className="table-responsive" role="region" aria-label="Detalle de importes" tabIndex={0}>
      <Table className="bg-white align-middle desglose-orden">
      <caption className="visually-hidden">Detalle de productos e importes en pesos chilenos</caption>
      <thead>
        <tr>
          <th scope="col">Producto</th><th scope="col">Precio unitario</th>
          <th scope="col"><span className="d-none d-sm-inline">Cantidad</span><abbr className="d-sm-none text-decoration-none" title="Cantidad">Cant.</abbr></th><th scope="col">Descuento</th><th scope="col">Importe</th>
        </tr>
      </thead>
      <tbody>
        {orden.items.map(item => <tr key={item.productoId}>
          <th scope="row">{item.nombre}</th>
          <td>{formatearPrecio(item.precioUnitario)}</td><td>{item.cantidad}</td>
          <td>{formatearPrecio(item.descuento)}</td><td>{formatearPrecio(item.subtotal)}</td>
        </tr>)}
      </tbody>
      <tfoot>
        <tr><th scope="row" colSpan={4}>Subtotal antes de descuentos</th><td>{formatearPrecio(orden.subtotal)}</td></tr>
        <tr><th scope="row" colSpan={4}>Descuento</th><td>{formatearPrecio(orden.descuento)}</td></tr>
        <tr><th scope="row" colSpan={4}>Total</th><td><strong>{formatearPrecio(orden.total)}</strong></td></tr>
      </tfoot>
      </Table>
    </div>
  )
}

export function DetalleOrden({ orden }) {
  return <>
    <dl className="row text-break">
      <dt className="col-sm-4">Identificador</dt><dd className="col-sm-8">{orden.id}</dd>
      <dt className="col-sm-4">Fecha</dt><dd className="col-sm-8">{new Date(orden.fecha).toLocaleString('es-CL')}</dd>
      <dt className="col-sm-4">Comprador</dt><dd className="col-sm-8">{orden.cliente}</dd>
      <dt className="col-sm-4">Dirección</dt><dd className="col-sm-8">{orden.direccion || 'Sin dirección registrada'}</dd>
      <dt className="col-sm-4">Orden</dt><dd className="col-sm-8"><EstadoOrden estado={orden.estado} /></dd>
      <dt className="col-sm-4">Pago</dt><dd className="col-sm-8"><EstadoOrden estado={orden.estadoPago} pago /></dd>
    </dl>
    <DesgloseOrden orden={orden} />
  </>
}
