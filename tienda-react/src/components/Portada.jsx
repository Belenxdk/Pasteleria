import FondoMovil from './FondoMovil.jsx'
import { Link } from 'react-router-dom'
import Carrusel from './Carrusel.jsx'
import Icono from './Icono.jsx'
import { formatearPrecio } from '../utils/formato.js'
import './portada.css'

export default function Portada({ productos = [] }) {
  return <FondoMovil id="inicio">
    <Carrusel nombre="Portada" portada>
      {(productos.length ? productos : [null]).map((p, i) =>
        <div className="banner" key={p?.id ?? 'tienda'}>
          <div className="mensaje-portada">
            <span className="antetitulo">Repostería artesanal · Desde 1950</span>
            {i === 0 ? <h1>Endulzamos tus momentos <em>especiales</em></h1> :
              <h2>{p.nombre}</h2>}
            <p>{i === 0 ? 'Tortas, pasteles y postres para celebrar y compartir.' : p.descripcion}</p>
            <Link className="btn btn-primario" to={i === 0 ? '/productos' : '/productos/' + encodeURIComponent(p.id)}>
              {i === 0 ? 'Ver productos' : 'Ver producto'} <Icono nombre="siguiente" size={18} />
            </Link>
          </div>
          <div className="foto-portada">
            <img src={p?.imagen || '/img/productos/tienda.jpg'} alt="" fetchPriority={i === 0 ? 'high' : 'low'} />
            {p && <Link to={'/productos/' + encodeURIComponent(p.id)} className="etiqueta-portada">
              {p.nombre} <strong>{formatearPrecio(p.precio)}</strong>
            </Link>}
          </div>
        </div>)}
    </Carrusel>
  </FondoMovil>
}
