import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cambiarEstadoOrden, listarOrdenes, obtenerOrden } from '../../servicios/ordenes.js'
import { useSesion } from '../../context/SesionContext.jsx'
import { DetalleOrden, EstadoOrden, etiquetaEstado } from '../../components/DetalleOrden.jsx'
import { mensajeDeError } from '../../servicios/errores.js'
import { formatearPrecio } from '../../utils/formato.js'

export default function OrdenesAdmin() {
  const esAdmin = useSesion().usuario?.rol === 'ADMIN'
  const [ordenes, setOrdenes] = useState([])
  const [seleccionada, setSeleccionada] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const siguiente = seleccionada?.siguientesEstados[0]

  async function cargar() {
    setCargando(true)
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
    setError('')
    setMensaje('')
    try {
      setSeleccionada(await obtenerOrden(id))
    } catch (ex) {
      setError(mensajeDeError(ex))
    }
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
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h1 className="h2">Órdenes</h1>
      <div className="d-flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline-primary" onClick={cargar}>Actualizar lista</button>
        <Link to="/admin" className="btn btn-outline-secondary">Volver al panel</Link>
      </div>
    </div>
    {error && <p className="alert alert-danger" role="alert">{error}</p>}
    {mensaje && <p className="alert alert-success" role="status">{mensaje}</p>}
    {cargando ? <p role="status">Cargando órdenes…</p> : ordenes.length === 0 ?
      <p>Todavía no hay órdenes registradas.</p> :
      <div className="table-responsive" role="region" aria-label="Tabla de órdenes" tabIndex={0}>
        <table className="table table-striped table-bordered align-middle">
          <caption className="visually-hidden">Órdenes de la tienda</caption>
          <thead className="table-dark">
            <tr>{['Identificador', 'Fecha', 'Cliente', 'Total', 'Estado de orden', 'Pago', 'Detalle'].map((t, i) => <th key={i} scope="col">{t}</th>)}</tr>
          </thead>
          <tbody>
            {ordenes.map(orden => <tr key={orden.id}>
              <th scope="row" title={orden.id}>{orden.id.slice(0, 8)}</th>
              <td>{new Date(orden.fecha).toLocaleString('es-CL')}</td>
              <td>{orden.cliente}</td>
              <td>{formatearPrecio(orden.total)}</td>
              <td><EstadoOrden estado={orden.estado} /></td>
              <td><EstadoOrden estado={orden.estadoPago} pago /></td>
              <td><button type="button" className="btn btn-primary btn-sm text-nowrap"
                disabled={guardando} onClick={() => verDetalle(orden.id)}>Ver detalle</button></td>
            </tr>)}
          </tbody>
        </table>
      </div>}
    {seleccionada && <section className="card mt-4">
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
  </main>
}
