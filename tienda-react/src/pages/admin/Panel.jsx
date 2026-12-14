import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Offcanvas } from 'react-bootstrap'
import { useSesion } from '../../context/SesionContext.jsx'
import { cerrarSesion } from '../../data/auth.js'
import Icono from '../../components/Icono.jsx'
import './admin.css'

export default function Panel() {
  const { usuario } = useSesion()
  const admin = usuario.rol === 'ADMIN'
  const [abierto, abrir] = useState(false)
  const navegar = useNavigate()
  const secciones = [
    ['', 'panel', 'Resumen', 'Resumen'],
    ['/productos', 'torta', 'Productos', admin ? 'Administrar productos' : 'Ver productos'],
    ['/ordenes', 'bolsa', 'Órdenes', admin ? 'Administrar órdenes' : 'Ver órdenes'],
    ...(admin ? [['/usuarios', 'personas', 'Usuarios', 'Administrar usuarios'],
      ['/mensajes', 'correo', 'Mensajes', 'Mensajes de contacto']] : []),
  ]
  return <div className="gestion">
    <Offcanvas responsive="lg" show={abierto} onHide={() => abrir(false)}
      aria-label="Menú de gestión" id="navegacion-panel" className="lateral">
      <Offcanvas.Body>
        <div className="marca-panel">
          Mil Sabores
          <button className="d-lg-none" aria-label="Cerrar menú" onClick={() => abrir(false)}>×</button>
        </div>
        <nav aria-label="Áreas del panel">
          {secciones.map(([ruta, icono, titulo, etiqueta]) =>
            <NavLink end key={ruta} to={'/admin' + ruta} aria-label={etiqueta} onClick={() => abrir(false)}>
              <Icono nombre={icono} />{titulo}
            </NavLink>)}
        </nav>
        <div className="salidas">
          <Link to="/"><Icono nombre="casa" />Volver a la tienda</Link>
          <button onClick={() => { cerrarSesion(); navegar('/', { replace: true }) }}><Icono nombre="salir" />Cerrar sesión</button>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
    <div className="area-panel">
      <header>
        <button className="d-lg-none" aria-label="Abrir menú administrativo" aria-controls="navegacion-panel"
          aria-expanded={abierto} onClick={() => abrir(true)}><Icono nombre="menu" /></button>
        <span className="antetitulo">Gestión <span className="d-none d-sm-inline">de la tienda</span></span>
        <div className="cuenta-panel">
          <strong>{usuario.nombre}</strong>
          <small>{admin ? 'Administrador' : 'Vendedor · Solo lectura'}</small>
        </div>
        <span className="avatar"><Icono nombre="perfil" /></span>
      </header>
      <Outlet />
    </div>
  </div>
}
