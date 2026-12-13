import { useEffect, useRef, useState } from 'react'
import { Buscador } from './Herramientas.jsx'
import { normalizar } from '../../utils/busqueda.js'
import { cambiarEstadoOrden, listarOrdenes, obtenerOrden } from '../../servicios/ordenes.js'
import { useSesion } from '../../context/SesionContext.jsx'
import { DetalleOrden, EstadoOrden, etiquetaEstado } from '../../components/DetalleOrden.jsx'
import { mensajeDeError } from '../../servicios/errores.js'
import { formatearPrecio } from '../../utils/formato.js'

export default function OrdenesAdmin() {
  const [seleccionada, setSeleccionada] = useState(null)
  const detalle = useRef(null)
  useEffect(() => {
    if (detalle.current) detalle.current.scrollIntoView({ block: 'nearest' })
  }, [seleccionada])
  const esAdmin = useSesion().usuario?.rol === 'ADMIN'
  const [ordenes, setOrdenes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [texto, cambiar] = useState('')
  const [filtro, elegir] = useState('')
  const consulta = normalizar(texto)
  const visibles = ordenes.filter(o => normalizar([o.id, o.cliente].join(' ')).includes(consulta)
    && (!filtro || o.estado === filtro || o.estadoPago === filtro))
  const siguiente = seleccionada?.siguientesEstados[0]

  async function cargar() {
    setCargando(true)
    setSeleccionada(null)
    setMensaje('')
    setError('')
    try {
      setOrdenes(await listarOrdenes())
    } catch (ex) {
      setError(mensajeDeError(ex))
    } finally {
      setCargando(false)
    }
  }

  async function verDetalle(id) {
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      setSeleccionada(await obtenerOrden(id))
    } catch (ex) {
      setError(mensajeDeError(ex))
    }
    setGuardando(false)
  }

  async function avanzar() {
    setError('')
    setMensaje('')
    setGuardando(true)
    try {
      const actualizada = await cambiarEstadoOrden(seleccionada.id, siguiente)
      setSeleccionada(actualizada)
      setOrdenes(lista => lista.map(orden => orden.id === actualizada.id ? actualizada : orden))
      setMensaje('Estado actualizado.')
    } catch (ex) {
      setError(mensajeDeError(ex))
    } finally {
      setGuardando(false)
    }
  }

  useEffect(() => { cargar() }, [])

  return <main className="container py-4">
    <h1 className="h2">Órdenes</h1>
    <Buscador etiqueta="Buscar pedido o cliente" texto={texto} cambiar={cambiar}
      opciones={{ '': 'Todos los estados', ...etiquetaEstado }} filtro={filtro} elegir={elegir} total={visibles.length}>
      <button type="button" className="btn btn-primary" disabled={guardando || cargando} onClick={cargar}>Actualizar lista</button>
    </Buscador>
    {error && <p className="alert alert-danger" role="alert">{error}</p>}
    {mensaje && <p className="alert alert-success" role="status">{mensaje}</p>}
    {seleccionada && <section className="panel-datos mb-4" ref={detalle}>
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h4 mb-0">Detalle de la orden</h2>
          <button type="button" className="btn btn-outline-secondary btn-sm" disabled={guardando}
            onClick={() => setSeleccionada(null)}>Cerrar detalle</button>
        </div>
        <DetalleOrden orden={seleccionada} />
        {esAdmin && siguiente && <button type="button" className="btn btn-success" disabled={guardando} onClick={avanzar}>
          Cambiar a {etiquetaEstado[siguiente].toLowerCase()}
        </button>}
      </div>
    </section>}
    {cargando ? <p role="status">Cargando órdenes…</p> : visibles.length === 0 ?
      <p className="vacio">{ordenes.length ? 'No hay coincidencias con estos filtros.' : 'Todavía no hay órdenes registradas.'}</p> :
      <div className="table-responsive" role="region" aria-label="Tabla de órdenes" tabIndex={0}>
        <table className="table align-middle">
          <caption className="visually-hidden">Órdenes de la tienda</caption>
          <thead>
            <tr>{['Identificador', 'Fecha', 'Cliente', 'Total', 'Estado de orden', 'Pago', 'Detalle'].map((t, i) => <th key={i} scope="col">{t}</th>)}</tr>
          </thead>
          <tbody>
            {visibles.map(orden => <tr key={orden.id}>
              <th data-campo="Pedido" scope="row" title={orden.id}>{orden.id.slice(0, 8)}</th>
              <td data-campo="Fecha">{new Date(orden.fecha).toLocaleString('es-CL')}</td>
              <td data-campo="Cliente">{orden.cliente}</td>
              <td data-campo="Total">{formatearPrecio(orden.total)}</td>
              <td data-campo="Estado"><EstadoOrden estado={orden.estado} /></td>
              <td data-campo="Pago"><EstadoOrden estado={orden.estadoPago} pago /></td>
              <td data-campo="Detalle"><button type="button" className="btn btn-primary btn-sm text-nowrap"
                disabled={guardando} onClick={() => verDetalle(orden.id)}>Ver detalle</button></td>
            </tr>)}
          </tbody>
        </table>
      </div>}
  </main>
}
