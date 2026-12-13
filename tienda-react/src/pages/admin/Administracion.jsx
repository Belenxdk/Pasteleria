import { Routes, Route, Link } from 'react-router-dom'
import Panel from './Panel.jsx'
import RutaAdmin from './RutaAdmin.jsx'
import Dashboard from './Dashboard.jsx'
import ProductosAdmin from './ProductosAdmin.jsx'
import MensajesAdmin from './MensajesAdmin.jsx'
import UsuariosAdmin from './UsuariosAdmin.jsx'
import OrdenesAdmin from './OrdenesAdmin.jsx'

export default function Administracion() {
  return <Routes>
    <Route element={<Panel />}>
      <Route index element={<Dashboard />} />
      <Route path="productos" element={<ProductosAdmin />} />
      <Route path="mensajes" element={<RutaAdmin><MensajesAdmin /></RutaAdmin>} />
      <Route path="usuarios" element={<RutaAdmin><UsuariosAdmin /></RutaAdmin>} />
      <Route path="ordenes" element={<OrdenesAdmin />} />
      <Route path="*" element={<main className="container py-4"><h1>Sección no encontrada</h1>
        <Link to="/admin">Volver al panel</Link></main>} />
    </Route>
  </Routes>
}
