import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Container } from 'react-bootstrap'
import { DetalleOrden, EstadoOrden } from '../../components/DetalleOrden.jsx'
import { listarMisCompras, obtenerMiCompra } from '../../servicios/ordenes.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { formatearPrecio } from '../../utils/formato.js'

export default function MisCompras() {
  const { id } = useParams()
  const [resultado, setResultado] = useState(null)
  const [fallo, setFallo] = useState(null)
  const [revision, setRevision] = useState(0)
  const vista = id ?? 'lista'

  useEffect(() => {
    let vigente = true
    setResultado(null)
    setFallo(null)
    const consulta = id ? obtenerMiCompra(id) : listarMisCompras()
    consulta.then(datos => {
      if (vigente) setResultado({ vista, datos })
    }).catch(ex => {
      if (vigente) setFallo({ vista, mensaje: mensajeDeError(ex) })
    })
    return () => { vigente = false }
  }, [id, vista, revision])

  const datos = resultado?.vista === vista ? resultado.datos : null
  const error = fallo?.vista === vista ? fallo.mensaje : ''

  return <Container as="main" className="py-4">
    {id && <Link to="/mis-compras">Volver a Mis compras</Link>}
    <h1 className="h2 mb-4">{id ? 'Detalle de mi compra' : 'Mis compras'}</h1>
    {error ? <Alert variant="danger" role="alert">{error}{' '}
      <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setRevision(n => n + 1)}>Reintentar</button>
    </Alert> : !datos ? <p role="status">Cargando compras…</p> : id ? <DetalleOrden orden={datos} />
      : datos.length === 0 ? <p>Aún no tienes compras. <Link to="/productos">Ver productos</Link></p>
      : <ul className="list-unstyled row g-3">
        {datos.map(orden => <li key={orden.id} className="col-12 col-md-6 col-xl-4">
          <article className="card h-100">
            <div className="card-body">
              <h2 className="h5 text-break">Orden {orden.id.slice(0, 8)}</h2>
              <p>{new Date(orden.fecha).toLocaleString('es-CL')}</p>
              <p className="d-flex flex-wrap gap-2">
                <EstadoOrden estado={orden.estado} /><EstadoOrden estado={orden.estadoPago} pago />
              </p>
              <p>{orden.estadoPago === 'RECHAZADO' ? 'Intento sin cargo' : formatearPrecio(orden.total)}</p>
              <Link to={`/mis-compras/${orden.id}`} className="btn btn-agregar"
                aria-label={`Ver detalle de la orden ${orden.id.slice(0, 8)}`}>Ver detalle</Link>
            </div>
          </article>
        </li>)}
      </ul>}
  </Container>
}
