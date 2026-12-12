import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Spinner, Alert } from 'react-bootstrap'
import FondoMovil from '../../components/FondoMovil.jsx'
import Portada from '../../components/Portada.jsx'
import { CarruselProductos } from '../../components/Carrusel.jsx'
import { listarProductos } from '../../servicios/productos.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { estaEnOferta } from '../../utils/ofertas.js'

const favoritos = ['torta-chocolate', 'cheesecake-frutos-rojos', 'macarons', 'cupcakes', 'torta-cumpleanos']

export default function Home() {
  const [catalogo, setCatalogo] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let vigente = true
    listarProductos().then(datos => {
      if (vigente) setCatalogo(datos.filter(p => p.activo !== false))
    }).catch(e => { if (vigente) setError(mensajeDeError(e)) })
    return () => { vigente = false }
  }, [])

  const productos = catalogo ?? []
  const seleccion = favoritos.map(id => productos.find(p => p.id === id)).filter(Boolean)
  const otros = productos.filter(p => !favoritos.includes(p.id))
  const destacados = [...seleccion, ...otros].slice(0, 6)
  const recomendaciones = [...otros, ...seleccion].filter(p => p.stock > 0 && !estaEnOferta(p)).slice(0, 6)
  const ofertas = productos.filter(estaEnOferta)

  return <main>
    <Portada productos={destacados.slice(0, 3)} />
    {error ? <Alert variant="danger">{error}</Alert> :
      !catalogo && <div className="text-center py-4"><Spinner role="status" /></div>}
    <CarruselProductos titulo="Nuestros favoritos" productos={destacados} />
    <CarruselProductos titulo="Ofertas" productos={ofertas} />
    <section className="historia">
      <FondoMovil className="foto-historia" origen={1}>
        <img src="/img/productos/tienda.jpg" alt="Fachada de la pastelería" loading="lazy" />
      </FondoMovil>
      <div>
        <h2>Nuestra historia</h2>
        <p>Desde 1950, Pastelería Mil Sabores acompaña los momentos más importantes de nuestros clientes.
          Comenzamos como un pequeño local familiar y hoy seguimos fieles a las mismas recetas artesanales.</p>
        <Button as={Link} to="/nosotros" className="btn-primario">Conócenos más</Button>
      </div>
    </section>
    <CarruselProductos titulo="Te recomendamos" productos={recomendaciones} />
  </main>
}
