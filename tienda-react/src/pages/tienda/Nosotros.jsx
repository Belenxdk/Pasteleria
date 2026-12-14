import { useState } from 'react'
import { Link } from 'react-router-dom'
import FondoMovil from '../../components/FondoMovil.jsx'
import Icono from '../../components/Icono.jsx'
import './nosotros.css'

const etapas = [
  {
    nombre: '1950',
    titulo: 'Un pequeño local en Santiago',
    texto: 'En el corazón de Santiago abrimos las puertas de nuestra pastelería familiar. Allí preparamos las primeras recetas de Mil Sabores.',
  },
  {
    nombre: 'En familia',
    titulo: 'Recetas de familia',
    texto: 'En nuestra familia, las recetas han pasado de mano en mano por más de tres generaciones. Así aprendimos a cuidar cada ingrediente y cada detalle.',
  },
  {
    nombre: 'Hoy',
    titulo: 'La tradición sigue en tu mesa',
    texto: 'Desde una torta de cumpleaños hasta unos macarons para compartir, combinamos las técnicas de siempre con nuevas ideas de repostería.',
  },
]

const valores = [
  { icono: 'espiga', titulo: 'Calidad', texto: 'Elegimos con cuidado los ingredientes de cada preparación.' },
  { icono: 'corazon', titulo: 'Tradición', texto: 'Conservamos las recetas que aprendimos en familia.' },
  { icono: 'destellos', titulo: 'Innovación', texto: 'Exploramos nuevas combinaciones de sabores y texturas.' },
]

function Recorrido() {
  const [actual, seleccionar] = useState(etapas[0])
  return <section className="relato" id="recorrido" tabIndex={-1} aria-labelledby="titulo-recorrido">
    <figure className="relato-foto">
      <img src="/img/productos/tienda.jpg" width="1402" height="1122" alt="Fachada iluminada de Pastelería Mil Sabores" />
      <span aria-hidden="true">Desde <strong>1950</strong></span>
      <figcaption>Santiago de Chile</figcaption>
    </figure>
    <div>
      <p className="rotulo">Nuestras raíces</p>
      <h2 id="titulo-recorrido">De generación <em>en generación</em></h2>
      <fieldset>
        <legend className="visually-hidden">Etapas de nuestra historia</legend>
        <div className="etapas">
          {etapas.map(etapa => <label key={etapa.nombre}>
            <input type="radio" name="etapa" checked={actual === etapa} onChange={() => seleccionar(etapa)} />
            {etapa.nombre}
          </label>)}
        </div>
      </fieldset>
      <div className="capitulos" aria-live="polite" aria-atomic="true">
        {etapas.map(etapa => <div key={etapa.nombre} aria-hidden={actual !== etapa}>
          <h3>{etapa.titulo}</h3>
          <p>{etapa.texto}</p>
        </div>)}
      </div>
    </div>
  </section>
}

export default function Nosotros() {
  return <main className="nosotros">
    <div className="nosotros-portada">
      <div>
        <h1 className="rotulo">Nuestra Historia</h1>
        <p className="lema">Una historia de <em>dulces momentos.</em></p>
        <p>Desde 1950, en Pastelería Mil Sabores acompañamos tus celebraciones con repostería artesanal.</p>
        <a href="#recorrido"><Icono nombre="siguiente" />Recorre nuestra historia</a>
      </div>
      <FondoMovil className="nosotros-panorama">
        <img className="imagen-parallax" src="/img/productos/cupcakes.jpg" fetchPriority="high" alt="Cupcakes con crema de chocolate y frutillas" />
      </FondoMovil>
    </div>

    <Recorrido />

    <section className="principios" aria-label="Nuestros valores">
      {valores.map(valor => <div key={valor.titulo}>
        <Icono nombre={valor.icono} size={36} />
        <h2>{valor.titulo}</h2>
        <p>{valor.texto}</p>
      </div>)}
    </section>

    <section className="proposito" aria-label="Misión y visión">
      <div>
        <p className="rotulo">Mil Sabores</p>
        <h2>Misión</h2>
        <p>Endulzar los momentos más importantes de nuestros clientes con productos de la más alta calidad, elaborados con dedicación y amor.</p>
        <h2>Visión</h2>
        <p>Ser la pastelería artesanal más reconocida de Chile, llevando nuestra tradición a nuevas generaciones de amantes de la repostería.</p>
      </div>
      <FondoMovil centrado className="proposito-foto">
        <img className="imagen-parallax" loading="lazy" src="/img/productos/ChescakedeFrutosRojos.jpg" alt="Cheesecake decorado con frutillas, moras y arándanos" />
      </FondoMovil>
    </section>

    <section className="invitacion">
      <h2>Sigamos creando <em>momentos dulces juntos.</em></h2>
      <div>
        <Link className="btn btn-primario" to="/productos">Descubrir nuestros productos <Icono nombre="siguiente" size={18} /></Link>
        <Link className="btn btn-filtro" to="/contacto">Contáctanos</Link>
      </div>
    </section>
  </main>
}
