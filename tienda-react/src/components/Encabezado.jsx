import { useState } from 'react'
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { Navbar, Nav, Container, Dropdown } from 'react-bootstrap'
import Icono from './Icono.jsx'
import { useCarrito } from '../context/CartContext.jsx'
import { useSesion } from '../context/SesionContext.jsx'
import { cerrarSesion } from '../data/auth.js'

const enlaces = [['/', 'Inicio'], ['/productos', 'Productos'], ['/nosotros', 'Nosotros'],
  ['/ofertas', 'Ofertas'], ['/blog', 'Blog'], ['/contacto', 'Contacto']]

export default function Encabezado({ perfil }) {
  const [menu, cambiar] = useState(null)
  const { cantidad } = useCarrito()
  const { usuario } = useSesion()
  const navegar = useNavigate()
  const { key } = useLocation()
  const abierto = menu?.ruta === key ? menu.tipo : null
  const alternar = (tipo, visible) => cambiar(visible ? { tipo, ruta: key } : null)
  const administra = ['ADMIN', 'VENDEDOR'].includes(usuario?.rol)

  return <Navbar as="nav" aria-label="Navegación principal" bg="white" expand="xl" sticky="top" className="encabezado"
    expanded={abierto === 'sitio'} onToggle={v => alternar('sitio', v)}
    onClick={e => { if (e.target.closest('a')) cambiar(null) }}>
    <Container fluid className="px-4">
      <Navbar.Brand as={Link} to="/" className="logo">Pastelería <span>Mil Sabores</span></Navbar.Brand>
      <Navbar.Toggle aria-expanded={abierto === 'sitio'} aria-controls="menu-principal" label="Abrir o cerrar menú" />
      <Navbar.Collapse id="menu-principal">
        <Nav className="mx-auto">
          {enlaces.map(([ruta, titulo]) => <Nav.Link key={ruta} as={NavLink} to={ruta} end={ruta === '/'}>{titulo}</Nav.Link>)}
        </Nav>
      </Navbar.Collapse>
      <Link to="/carrito" className="carrito" aria-label={'Carrito, ' + cantidad + ' productos'}>
        <Icono nombre="bolsa" size={23} /><span>{cantidad}</span>
      </Link>
      <Dropdown align="end" className="perfil" show={abierto === 'perfil'}
        onToggle={visible => alternar('perfil', visible)}>
        <Dropdown.Toggle ref={perfil} variant="link" aria-label="Menú de perfil" id="perfil">
          <Icono nombre="perfil" size={24} />
        </Dropdown.Toggle>
        <Dropdown.Menu renderOnMount={false}>
          {usuario ? <>
            <div className="identidad"><strong>{usuario.nombre}</strong><small>{usuario.email}</small></div>
            {usuario.rol !== 'VENDEDOR' && <Dropdown.Item as={Link} to="/mis-compras">Mis compras</Dropdown.Item>}
          </> : <>
            <Dropdown.Item as={Link} to="/login">Iniciar sesión</Dropdown.Item>
            <Dropdown.Item as={Link} to="/registro">Crear cuenta</Dropdown.Item>
          </>}
          <Dropdown.Item as={Link} to="/favoritos">{usuario ? 'Mis favoritos' : 'Favoritos'}</Dropdown.Item>
          <Dropdown.Item as={Link} to="/contacto">Contactar soporte</Dropdown.Item>
          {administra && <Dropdown.Item as={Link} to="/admin">Administración</Dropdown.Item>}
          {usuario && <>
            <Dropdown.Divider />
            <Dropdown.Item as="button" onClick={() => { cambiar(null); cerrarSesion(); navegar('/') }}>Cerrar sesión</Dropdown.Item>
          </>}
        </Dropdown.Menu>
      </Dropdown>
    </Container>
  </Navbar>
}
