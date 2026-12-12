import { Link, useLocation } from 'react-router-dom'
import { Alert, Button, Container } from 'react-bootstrap'
import Pedido from '../../components/Pedido.jsx'

export default function PagoError() {
  const { state } = useLocation()
  const orden = state?.orden?.estadoPago === 'RECHAZADO' ? state.orden : null
  return <Container as="main" className="mis-compras">
    <Alert variant="danger" className="text-center">
      <h1 className="h2">{orden ? 'Pago simulado rechazado' : 'No se pudo completar la compra'}</h1>
      <p className="mb-0">{orden ? 'El carrito se conservó y el stock sigue disponible.' : 'Revisa tu carrito antes de continuar.'}</p>
    </Alert>
    {orden && <Pedido orden={orden} detalle />}
    <div className="mt-4 d-flex justify-content-center flex-wrap gap-2">
      <Button as={Link} to="/carrito" className="btn-primario">Volver al carrito</Button>
      <Button as={Link} to="/mis-compras" className="btn-agregar">Mis compras</Button>
    </div>
  </Container>
}
