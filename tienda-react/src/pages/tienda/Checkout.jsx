import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Container, Form } from 'react-bootstrap'
import { useCarrito } from '../../context/CartContext.jsx'
import { useSesion } from '../../context/SesionContext.jsx'
import { cotizarOrden, enviarOrden, recuperarIntento } from '../../servicios/ordenes.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { armarItemsOrden } from '../../utils/carrito.js'
import { cerrarIntento, guardarIntento, leerIntento } from '../../utils/intentoCompra.js'
import Ubicacion from '../../components/Ubicacion.jsx'
import { DesgloseOrden } from '../../components/DetalleOrden.jsx'

export default function Checkout() {
  const { carrito, vaciarCarrito } = useCarrito()
  const { usuario } = useSesion()
  const navegar = useNavigate()
  const registrada = Boolean(usuario.direccion && usuario.region && usuario.comuna)
  const [usarPerfil, setUsarPerfil] = useState(registrada)
  const [calle, setCalle] = useState(usuario.direccion || '')
  const [zona, setZona] = useState({ region: usuario.region || '', comuna: usuario.comuna || '' })
  const [depto, setDepto] = useState('')
  const [indicaciones, setIndicaciones] = useState('')
  const direccion = [calle.trim(), depto.trim() && 'Depto. ' + depto.trim(), zona.comuna,
    zona.region, indicaciones.trim()].filter(Boolean).join(', ')
  const completa = Boolean(calle.trim() && zona.region && zona.comuna)

  function elegirDireccion(e) {
    const perfil = e.target.value === 'perfil'
    setUsarPerfil(perfil)
    setCalle(perfil ? usuario.direccion : '')
    setZona(perfil ? { region: usuario.region, comuna: usuario.comuna } : { region: '', comuna: '' })
    setDepto('')
    setIndicaciones('')
  }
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
    if (ocupado.current || !cotizacion || !completa) return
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
          <p className="text-break">{usuario.nombre} {usuario.apellidos} · {usuario.email}</p>
          {registrada && <Form.Group className="mb-3" controlId="opcion-entrega">
            <Form.Label>Entrega a domicilio</Form.Label>
            <Form.Select value={usarPerfil ? 'perfil' : 'otra'} onChange={elegirDireccion}>
              <option value="perfil">Mi dirección registrada</option>
              <option value="otra">Otra dirección</option>
            </Form.Select>
          </Form.Group>}
          <Form.Group className="mb-3" controlId="direccion-entrega">
            <Form.Label>Dirección de entrega</Form.Label>
            <Form.Control type="text" value={calle} readOnly={usarPerfil} onChange={e => setCalle(e.target.value)}
              placeholder="Calle y número" maxLength={300} autoComplete="street-address" required />
          </Form.Group>
          {usarPerfil ? <p>{zona.comuna}, {zona.region}</p> :
            <Ubicacion obligatorio datos={zona} cambiar={({ target: { name, value } }) =>
              setZona(prev => ({ ...prev, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) }))} />}
          <Form.Group className="mb-3" controlId="departamento">
            <Form.Label>Departamento (opcional)</Form.Label>
            <Form.Control maxLength={50} value={depto} onChange={e => setDepto(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-3" controlId="indicaciones">
            <Form.Label>Indicaciones para la entrega (opcional)</Form.Label>
            <Form.Control as="textarea" maxLength={300} value={indicaciones} onChange={e => setIndicaciones(e.target.value)} />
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
            <Button type="submit" className="btn-primario" disabled={enviando || !completa}>
              {enviando ? 'Procesando…' : 'Confirmar compra'}
            </Button>
          </div>
        </Form>
      </>}
    </Container>
  )
}
