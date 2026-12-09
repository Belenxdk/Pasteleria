import { Link, Navigate, useLocation } from 'react-router-dom'
import { Alert, Button, Container } from 'react-bootstrap'
import { DetalleOrden } from '../../components/DetalleOrden.jsx'

export default function PagoCorrecto() {
  const { state } = useLocation()
  const orden = state?.orden
  if (orden?.estadoPago !== 'APROBADO') return <Navigate to="/mis-compras" replace />

  return <Container as="main" className="py-4">
    <Alert variant="success" className="text-center">
      <h1 className="h2">¡Compra realizada!</h1>
      <p className="mb-0">El pago simulado fue aprobado.</p>
    </Alert>
    <DetalleOrden orden={orden} />
    <div className="d-flex justify-content-center flex-wrap gap-2">
      <Button as={Link} to="/mis-compras" className="btn-agregar">Mis compras</Button>
      <Button as={Link} to="/productos" className="btn-primario">Seguir comprando</Button>
    </div>
  </Container>
}
