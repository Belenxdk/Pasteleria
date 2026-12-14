import Carga from '../../components/Carga.jsx'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Container } from 'react-bootstrap'
import Pedido from '../../components/Pedido.jsx'
import Icono from '../../components/Icono.jsx'
import { listarMisCompras, obtenerMiCompra } from '../../servicios/ordenes.js'
import { mensajeDeError } from '../../servicios/errores.js'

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

  return <Container as="main" className="mis-compras">
    {id && <Link className="volver" to="/mis-compras"><Icono nombre="atras" size={16} /> Volver a Mis compras</Link>}
    <h1 className="titulo-tienda">{id ? 'Detalle de mi compra' : 'Mis compras'}</h1>
    {error ? <Alert variant="danger" role="alert">{error}{' '}
      <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setRevision(n => n + 1)}>Reintentar</button>
    </Alert> : !datos ? <Carga mensaje="Cargando compras…" /> : id ? <Pedido key={id} orden={datos} detalle />
      : datos.length === 0 ? <p>Aún no tienes compras. <Link to="/productos">Ver productos</Link></p>
      : <ul className="lista-compras">
          {datos.map(orden => <li key={orden.id}><Pedido orden={orden} /></li>)}
        </ul>}
  </Container>
}
