import Carga from '../../components/Carga.jsx'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useSesion } from '../../context/SesionContext.jsx'
import { verificarSesion } from '../../data/auth.js'

export default function RutaAdmin({ children, roles = ['ADMIN'] }) {
  const { estado, usuario } = useSesion()
  const ubicacion = useLocation()

  if (estado === 'verificando') {
    return <main className="container py-4">
      <h1 className="h2">Verificando sesión</h1>
      <Carga mensaje="Comprobando los permisos de tu cuenta…" />
    </main>
  }

  if (estado === 'error') {
    return <main className="container py-4">
      <h1 className="h2">No se pudo verificar la sesión</h1>
      <p role="alert">Comprueba la conexión con la tienda.</p>
      <button type="button" className="btn btn-primario" onClick={verificarSesion}>Reintentar</button>
    </main>
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{
      destino: ubicacion.pathname + ubicacion.search, vencida: estado === 'invalida',
    }} />
  }

  if (!roles.includes(usuario.rol)) {
    return <main className="container py-4">
      <h1 className="h2">Acceso denegado</h1>
      <p className="alert alert-danger" role="alert">Tu cuenta no tiene permisos para ver esta página.</p>
      <Link to="/">Volver a la tienda</Link>
    </main>
  }

  return children
}
