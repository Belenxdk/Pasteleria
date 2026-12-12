import { Link } from 'react-router-dom'
import { useSesion } from '../context/SesionContext.jsx'
import Icono from './Icono.jsx'
import './pie.css'

const anio = new Date().getFullYear()

function volverArriba() {
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.querySelector('.encabezado .logo')?.focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: reducir ? 'instant' : 'smooth' })
}

export default function PiePagina({ perfil }) {
  const { usuario } = useSesion()

  function abrirPerfil() {
    perfil.current.focus({ preventScroll: true })
    perfil.current.click()
  }

  return <footer className="pie">
    <div className="franja-atributos">
      <ul>
        <li><Icono nombre="torta" size={26} />Repostería artesanal</li>
        <li><Icono nombre="reparto" size={28} />Entrega a domicilio</li>
        <li><Icono nombre="corazon" size={25} />Atención personalizada</li>
      </ul>
    </div>
    <div className="pie-contenido">
      <div className="pie-marca">
        <Link className="pie-logo" to="/">Pastelería <span>Mil Sabores</span></Link>
        <p>Desde 1950 acompañamos tus celebraciones con tortas, pasteles y recetas de familia.</p>
      </div>
      <nav aria-labelledby="pie-explora">
        <h2 id="pie-explora">Explora</h2>
        <Link to="/">Inicio</Link>
        <Link to="/productos">Productos</Link>
        <Link to="/ofertas">Ofertas</Link>
        <Link to="/blog">Blog</Link>
        <Link to="/nosotros">Nosotros</Link>
      </nav>
      <nav aria-labelledby="pie-cuenta">
        <h2 id="pie-cuenta">Mi cuenta</h2>
        {usuario ? <button type="button" onClick={abrirPerfil}>Mi perfil</button> : <Link to="/login">Iniciar sesión</Link>}
        {usuario?.rol !== 'VENDEDOR' && <Link to="/mis-compras">Mis compras</Link>}
        <Link to="/favoritos">Favoritos</Link>
      </nav>
      <section className="pie-ayuda">
        <h2>Ayuda y contacto</h2>
        <address>
          <a href="mailto:contacto@milsabores.cl"><Icono nombre="correo" size={17} />contacto@milsabores.cl</a>
          <a href="tel:+56912345678"><Icono nombre="telefono" size={17} />+56 9 1234 5678</a>
          <span><Icono nombre="ubicacion" size={17} />Av. Siempre Viva 123, Santiago</span>
        </address>
        <Link className="contactanos" to="/contacto">Contáctanos <Icono nombre="siguiente" size={16} /></Link>
      </section>
    </div>
    <div className="pie-cierre">
      <small>© {anio} Pastelería Mil Sabores</small>
      <button type="button" onClick={volverArriba} aria-label="Volver arriba">
        <span>Volver arriba</span><Icono nombre="arriba" size={19} />
      </button>
    </div>
  </footer>
}
