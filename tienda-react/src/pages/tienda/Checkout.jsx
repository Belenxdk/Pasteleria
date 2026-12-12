import Carga from '../../components/Carga.jsx'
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
import Icono from '../../components/Icono.jsx'
import ResumenPedido from '../../components/ResumenPedido.jsx'
import './checkout.css'

export default function Checkout() {
  const { carrito, vaciarCarrito } = useCarrito()
  const { usuario } = useSesion()
  const navegar = useNavigate()
  const registrada = Boolean(usuario.direccion && usuario.region && usuario.comuna)
  const [usarPerfil, setUsarPerfil] = useState(registrada)
  const [otraCalle, setOtraCalle] = useState(registrada ? '' : usuario.direccion || '')
  const [otraZona, setOtraZona] = useState({ region: '', comuna: '' })
  const calle = usarPerfil ? usuario.direccion : otraCalle
  const zona = usarPerfil ? usuario : otraZona
  const [extras, setExtras] = useState({ perfil: {}, otra: {} })
  const opcion = usarPerfil ? 'perfil' : 'otra'
  const { depto = '', indicaciones = '' } = extras[opcion]
  function cambiarExtra({ target: { name, value } }) {
    setExtras(prev => ({ ...prev, [opcion]: { ...prev[opcion], [name]: value } }))
  }
  const direccion = [calle.trim(), depto.trim() && 'Depto. ' + depto.trim(), zona.comuna,
    zona.region, indicaciones.trim()].filter(Boolean).join(', ')
  const completa = Boolean(calle.trim() && zona.region && zona.comuna)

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
    <Container as="main" className="checkout py-4">
      <h1 className="titulo-tienda">Confirmar compra</h1>
      {cargando && <Carga tipo="checkout" mensaje="Consultando los precios y el stock de la tienda…" />}
      {error && <Alert variant="danger" role="alert">{error}
        <Button type="button" variant="outline-danger" size="sm" className="ms-2"
          disabled={enviando} onClick={() => setRevision(n => n + 1)}>Actualizar cotización</Button>
      </Alert>}
      {!cargando && !error && carrito.length === 0 &&
        <Alert variant="info">Tu carrito está vacío. <Link to="/productos">Ver productos</Link></Alert>}
      {cotizacion && <Form onSubmit={confirmar} className="checkout-grid">
        <fieldset className="panel-tienda entrega" disabled={enviando}>
          <legend>Entrega a domicilio</legend>
          <p className="comprador"><strong>{usuario.nombre} {usuario.apellidos}</strong> · {usuario.email}</p>
          <div className="direcciones">
            {[true, false].map(perfil => <label key={String(perfil)} className="opcion-entrega">
              <input type="radio" name="entrega" checked={usarPerfil === perfil}
                disabled={perfil && !registrada} onChange={() => setUsarPerfil(perfil)}
                aria-label={perfil ? 'Mi dirección' : 'Otra dirección'} />
              <Icono nombre={perfil ? 'casa' : 'ubicacion'} size={23} />
              <strong>{perfil ? 'Mi dirección' : 'Otra dirección'}</strong>
              {perfil && !registrada && <small>Sin dirección guardada</small>}
            </label>)}
          </div>
          {usarPerfil ? <address>
            <strong>{usuario.direccion}</strong><br />{usuario.comuna}, {usuario.region}
          </address> : <>
            <Form.Group className="mb-3" controlId="direccion-entrega">
              <Form.Label>Dirección de entrega</Form.Label>
              <Form.Control value={otraCalle} onChange={e => setOtraCalle(e.target.value)}
                placeholder="Calle y número" maxLength={300} autoComplete="street-address" required />
            </Form.Group>
            <div className="zona-entrega">
              <Ubicacion obligatorio datos={otraZona} cambiar={({ target: { name, value } }) =>
                setOtraZona(prev => ({ ...prev, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) }))} />
            </div>
          </>}
          <Form.Group className="mb-3" controlId="departamento">
            <Form.Label>Departamento (opcional)</Form.Label>
            <Form.Control name="depto" maxLength={50} value={depto} onChange={cambiarExtra} autoComplete="address-line2" />
          </Form.Group>
          <Form.Group controlId="indicaciones">
            <Form.Label>Indicaciones para la entrega (opcional)</Form.Label>
            <Form.Control as="textarea" name="indicaciones" rows={2} maxLength={300} value={indicaciones} onChange={cambiarExtra} />
          </Form.Group>
        </fieldset>
        <div className="checkout-lateral">
          <ResumenPedido orden={cotizacion} carrito={carrito} />
          <section className="panel-tienda">
            <Form.Group className="mb-3" controlId="pago-simulado">
              <Form.Label>Resultado del pago simulado</Form.Label>
              <Form.Select disabled={enviando} value={pagoSimulado} onChange={e => setPagoSimulado(e.target.value)} aria-describedby="ayuda-pago">
                <option value="APROBADO">Aprobar pago</option>
                <option value="RECHAZADO">Rechazar pago</option>
              </Form.Select>
              <Form.Text id="ayuda-pago">Simulación académica. No ingreses datos bancarios.</Form.Text>
            </Form.Group>
            <Button type="submit" className="btn-primario w-100" disabled={enviando || !completa}>
              {enviando ? 'Procesando…' : 'Confirmar compra'}
            </Button>
            <Link to="/carrito" className="volver mt-3"><Icono nombre="atras" size={16} /> Volver al carrito</Link>
          </section>
        </div>
      </Form>}
    </Container>
  )
}
