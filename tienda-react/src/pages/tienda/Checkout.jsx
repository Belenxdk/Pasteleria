import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Container, Form } from 'react-bootstrap'
import { useCarrito } from '../../context/CartContext.jsx'
import { useSesion } from '../../context/SesionContext.jsx'
import { cotizarOrden, enviarOrden, recuperarIntento } from '../../servicios/ordenes.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { armarItemsOrden } from '../../utils/carrito.js'
import { cerrarIntento, guardarIntento, leerIntento } from '../../utils/intentoCompra.js'
import { DesgloseOrden } from '../../components/DetalleOrden.jsx'

export default function Checkout() {
  const { carrito, vaciarCarrito } = useCarrito()
  const { usuario } = useSesion()
  const navegar = useNavigate()
  const [direccion, setDireccion] = useState('')
  const [pagoSimulado, setPagoSimulado] = useState('APROBADO')
  const [cotizacion, setCotizacion] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [revision, setRevision] = useState(0)
  const ocupado = useRef(false)
  const itemsSolicitud = JSON.stringify(armarItemsOrden(carrito))

  function mostrarResultado(orden) {
    cerrarIntento(usuario.id)
    if (orden.estadoPago === 'APROBADO') {
      vaciarCarrito()
      navegar('/pago-correcto', { state: { orden }, replace: true })
    } else {
      navegar('/pago-error', { state: { orden }, replace: true })
    }
  }

  useEffect(() => {
    let vigente = true
    async function preparar() {
      setCargando(true)
      setError('')
      setCotizacion(null)
      try {
        const intento = leerIntento(usuario.id)
        const anterior = intento ? await recuperarIntento(intento.clave) : null
        if (!vigente) return
        if (anterior) {
          mostrarResultado(anterior)
          return
        }
        const items = JSON.parse(itemsSolicitud)
        if (items.length) {
          const calculada = await cotizarOrden(items)
          if (vigente) setCotizacion(calculada)
        }
      } catch (ex) {
        if (vigente) setError(mensajeDeError(ex))
      } finally {
        if (vigente) setCargando(false)
      }
    }
    preparar()
    return () => { vigente = false }
  }, [itemsSolicitud, revision, usuario.id])

  async function confirmar(evento) {
    evento.preventDefault()
    if (ocupado.current || !cotizacion || !direccion.trim()) return
    ocupado.current = true
    setEnviando(true)
    setError('')
    try {
      const intento = leerIntento(usuario.id)
      const anterior = intento ? await recuperarIntento(intento.clave) : null
      if (anterior) {
        mostrarResultado(anterior)
        return
      }

      const pedido = { direccion: direccion.trim(), items: JSON.parse(itemsSolicitud),
        pagoSimulado, totalEsperado: cotizacion.total }
      const claveSolicitud = await guardarIntento(usuario.id, pedido)
      mostrarResultado(await enviarOrden({ ...pedido, claveSolicitud }))
    } catch (ex) {
      const datos = ex.response?.data
      setError(datos?.campos?.direccion || mensajeDeError(ex))
    } finally {
      ocupado.current = false
      setEnviando(false)
    }
  }

  return (
    <Container as="main" className="py-4">
      <h1 className="h2 text-center mb-4">Confirmar compra</h1>
      {cargando && <p role="status">Consultando los precios y el stock de la tienda…</p>}
      {error && <Alert variant="danger" role="alert">{error}
        <Button type="button" variant="outline-danger" size="sm" className="ms-2"
          disabled={enviando} onClick={() => setRevision(n => n + 1)}>Actualizar cotización</Button>
      </Alert>}
      {!cargando && !error && carrito.length === 0 &&
        <Alert variant="info">Tu carrito está vacío. <Link to="/productos">Ver productos</Link></Alert>}
      {cotizacion && <>
        <DesgloseOrden orden={cotizacion} />
        <Form onSubmit={confirmar}>
          <Form.Group className="mb-3" controlId="direccion-entrega">
            <Form.Label>Dirección de entrega</Form.Label>
            <Form.Control type="text" value={direccion} onChange={e => setDireccion(e.target.value)}
              placeholder="Calle, número y comuna" maxLength={150} autoComplete="street-address" required />
          </Form.Group>
          <Form.Group className="mb-3" controlId="pago-simulado">
            <Form.Label>Resultado del pago simulado</Form.Label>
            <Form.Select value={pagoSimulado} onChange={e => setPagoSimulado(e.target.value)} aria-describedby="ayuda-pago">
              <option value="APROBADO">Aprobar pago</option>
              <option value="RECHAZADO">Rechazar pago</option>
            </Form.Select>
            <Form.Text id="ayuda-pago">Simulación académica. No ingreses datos bancarios.</Form.Text>
          </Form.Group>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Button as={Link} to="/carrito" className="btn-agregar">Volver al carrito</Button>
            <Button type="submit" className="btn-primario" disabled={enviando || !direccion.trim()}>
              {enviando ? 'Procesando…' : 'Confirmar compra'}
            </Button>
          </div>
        </Form>
      </>}
    </Container>
  )
}
