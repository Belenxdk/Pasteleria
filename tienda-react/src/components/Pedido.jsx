import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icono from './Icono.jsx'
import ResumenPedido from './ResumenPedido.jsx'
import { etiquetaEstado } from './DetalleOrden.jsx'
import { formatearPrecio } from '../utils/formato.js'
import './pedido.css'

const etapas = [
  ['PENDIENTE', 'reloj', 'Pendiente'],
  ['EN_PREPARACION', 'torta', 'En preparación'],
  ['EN_DESPACHO', 'reparto', 'En despacho'],
  ['ENTREGADA', 'listo', 'Entregado'],
]

function Seguimiento({ estado }) {
  const actual = etapas.findIndex(([clave]) => clave === estado)
  if (actual < 0) return <p>{etiquetaEstado[estado] ?? estado}</p>
  return <ol className="seguimiento" aria-label="Progreso del despacho">
    {etapas.map(([clave, icono, nombre], i) =>
      <li key={clave} className={i < actual ? 'completa' : ''} aria-current={i === actual ? 'step' : undefined}>
        <span><Icono nombre={icono} /></span>
        {nombre}
      </li>)}
  </ol>
}

function Identificador({ id }) {
  const [mensaje, setMensaje] = useState('')
  async function copiar() {
    try {
      await navigator.clipboard.writeText(id)
      setMensaje('Copiado')
    } catch {
      setMensaje(id)
    }
  }

  return <div className="identificador">
    <button type="button" title="Copiar identificador completo" aria-label={'Copiar UUID del pedido ' + id.slice(0, 8)}
      onClick={copiar}>#{id.slice(0, 8)} <Icono nombre="copiar" size={15} /></button>
    <small role="status">{mensaje}</small>
  </div>
}

export default function Pedido({ orden, detalle = false }) {
  const rechazado = orden.estadoPago === 'RECHAZADO' || orden.estado === 'PAGO_RECHAZADO'
  const fecha = new Date(orden.fecha)
  return <article className={'pedido panel-tienda' + (rechazado ? ' rechazado' : '')}>
    <header className="cabecera-pedido">
      <div>
        <Identificador id={orden.id} />
        <time dateTime={orden.fecha}>{fecha.toLocaleString('es-CL', { dateStyle: 'long', timeStyle: 'short' })}</time>
      </div>
      <span className={'pago-pedido pago-' + orden.estadoPago}>
        <Icono size={17} nombre={rechazado ? 'error' : orden.estadoPago === 'APROBADO' ? 'listo' : 'reloj'} />
        Pago {etiquetaEstado[orden.estadoPago]?.toLowerCase() ?? orden.estadoPago}
      </span>
    </header>
    {rechazado ? <div className="sin-cargo">
      <strong>Intento sin cargo</strong>
      <p>El pago fue rechazado. No se inició el despacho.</p>
    </div> : <Seguimiento estado={orden.estado} />}
    <div className="datos-pedido">
      {detalle ? <div><strong>{orden.cliente}</strong></div> :
        <ul>{orden.items.map(item => <li key={item.productoId}>{item.cantidad} × {item.nombre}</li>)}</ul>}
      <div><Icono nombre="ubicacion" size={17} /> <span>{orden.direccion || 'Sin dirección registrada'}</span></div>
    </div>
    {detalle ? <ResumenPedido orden={orden} /> :
      <footer>
        <div>
          {orden.descuento > 0 && <small>Descuento de {formatearPrecio(orden.descuento)}</small>}
          <strong>{rechazado ? 'Total del intento' : 'Total'} {formatearPrecio(orden.total)}</strong>
        </div>
        <Link to={'/mis-compras/' + orden.id} className="volver"
          aria-label={'Ver detalle de la orden ' + orden.id.slice(0, 8)}>Ver detalle <Icono nombre="siguiente" size={16} /></Link>
      </footer>}
  </article>
}
