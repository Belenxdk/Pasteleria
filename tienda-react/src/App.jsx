import { lazy, Suspense, useRef } from 'react'
import ScrollRuta from './components/ScrollRuta.jsx'
import Carga from './components/Carga.jsx'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Encabezado from './components/Encabezado.jsx'
import PiePagina from './components/PiePagina.jsx'
import Home from './pages/tienda/Home.jsx'
import Productos from './pages/tienda/Productos.jsx'
import DetalleProducto from './pages/tienda/DetalleProducto.jsx'
import Blog from './pages/tienda/Blog.jsx'
import BlogDetalle from './pages/tienda/BlogDetalle.jsx'
import Nosotros from './pages/tienda/Nosotros.jsx'
import Carrito from './pages/tienda/Carrito.jsx'
import Checkout from './pages/tienda/Checkout.jsx'
import MisCompras from './pages/tienda/MisCompras.jsx'
import { SesionProvider } from './context/SesionContext.jsx'
import PagoCorrecto from './pages/tienda/PagoCorrecto.jsx'
import PagoError from './pages/tienda/PagoError.jsx'
import Contacto from './pages/tienda/Contacto.jsx'
import Login from './pages/auth/Login.jsx'
import Registro from './pages/auth/Registro.jsx'
import RutaAdmin from './pages/admin/RutaAdmin.jsx'
import { CartProvider } from './context/CartContext.jsx'
const Administracion = lazy(() => import('./pages/admin/Administracion.jsx'))

export default function App() {
  const perfil = useRef(null)
  const { pathname } = useLocation()
  const administracion = /^\/admin(?:\/|$)/i.test(pathname)
  const compradores = ['CLIENTE', 'ADMIN']
  return <SesionProvider><CartProvider>
    <ScrollRuta />
    {!administracion && <Encabezado perfil={perfil} />}
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/productos" element={<Productos />} />
      <Route path="/productos/:id" element={<DetalleProducto />} />
      <Route path="/favoritos" element={<Productos soloFavoritos />} />
      <Route path="/ofertas" element={<Productos soloOfertas />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:id" element={<BlogDetalle />} />
      <Route path="/nosotros" element={<Nosotros />} />
      <Route path="/carrito" element={<Carrito />} />
      <Route path="/checkout" element={<RutaAdmin roles={compradores}><Checkout /></RutaAdmin>} />
      <Route path="/mis-compras" element={<RutaAdmin roles={compradores}><MisCompras /></RutaAdmin>} />
      <Route path="/mis-compras/:id" element={<RutaAdmin roles={compradores}><MisCompras /></RutaAdmin>} />
      <Route path="/pago-correcto" element={<RutaAdmin roles={compradores}><PagoCorrecto /></RutaAdmin>} />
      <Route path="/pago-error" element={<RutaAdmin roles={compradores}><PagoError /></RutaAdmin>} />
      <Route path="/contacto" element={<Contacto />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/admin/*" element={<RutaAdmin roles={['ADMIN','VENDEDOR']}>
        <Suspense fallback={<main className="container py-4"><h1>Administración</h1><Carga /></main>}>
          <Administracion />
        </Suspense>
      </RutaAdmin>} />
      <Route path="*" element={<main className="container py-4"><h1 className="h2">Página no encontrada</h1><Link to="/">Volver al inicio</Link></main>} />
    </Routes>
    {!administracion && <PiePagina perfil={perfil} />}
  </CartProvider></SesionProvider>
}
