import { useState } from 'react';
import Icono from './Icono.jsx';
import { useCarrito } from '../context/CartContext.jsx';
import { useSesion } from "../context/SesionContext.jsx";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { cerrarSesion } from "../data/auth.js";

function Encabezado() {
    const [abierto, setAbierto] = useState(false);
    const { cantidad } = useCarrito();
    const { usuario: sesion } = useSesion();
    const navegar = useNavigate();

    const puedeAdministrar = sesion?.rol === "ADMIN" || sesion?.rol === "VENDEDOR";

    function salir() {
        setAbierto(false);
        cerrarSesion();
        navegar("/");
    }

    return (
        <Navbar as="nav" aria-label="Navegación principal" bg="white" expand="xl" sticky="top" className="encabezado"
            expanded={abierto} onToggle={setAbierto}
            onClick={e => { if (e.target.closest('a')) setAbierto(false); }}>
            <Container fluid className="px-4">
                <Navbar.Brand as={Link} to="/" className="logo">
                    Pastelería <span>Mil Sabores</span>
                </Navbar.Brand>
                <Navbar.Toggle aria-expanded={abierto} aria-controls="menu-principal" label="Abrir o cerrar menú" />
                <Navbar.Collapse id="menu-principal">
                    <Nav className="mx-auto">
                        <Nav.Link as={NavLink} to="/" end>Inicio</Nav.Link>
                        <Nav.Link as={NavLink} to="/productos">Productos</Nav.Link>
                        <Nav.Link as={NavLink} to="/nosotros">Nosotros</Nav.Link>
                        <Nav.Link as={NavLink} to="/ofertas">Ofertas</Nav.Link>
                        <Nav.Link as={NavLink} to="/blog">Blog</Nav.Link>
                        <Nav.Link as={NavLink} to="/contacto">Contacto</Nav.Link>
                        {puedeAdministrar && (
                            <Nav.Link as={NavLink} to="/admin">Administración</Nav.Link>
                        )}
                    </Nav>
                    {sesion ? (
                        <>
                            {sesion.rol !== "VENDEDOR" && <Nav.Link as={NavLink} to="/mis-compras" className="me-3">Mis compras</Nav.Link>}
                            <span className="me-3 text-break saludo">Hola, {sesion.nombre}</span>
                            <Button variant="outline-dark" className="btn-login me-3" onClick={salir}>
                                Cerrar sesión
                            </Button>
                        </>
                    ) : (
                        <>
                            <Nav.Link as={Link} to="/registro" className="me-3">Crear cuenta</Nav.Link>
                            <Button as={Link} to="/login" variant="outline-dark" className="btn-login me-3">
                                Iniciar sesión
                            </Button>
                        </>
                    )}
                </Navbar.Collapse>
                <Link to="/carrito" className="carrito" aria-label={`Carrito, ${cantidad} productos`}>
                    <Icono nombre="bolsa" size={23} /><span>{cantidad}</span>
                </Link>
            </Container>
        </Navbar>
    )
}

export default Encabezado
