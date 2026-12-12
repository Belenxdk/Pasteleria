import Carga from '../../components/Carga.jsx'
import { useEffect, useState } from 'react'
import { Alert } from 'react-bootstrap'
import Historia from '../../components/Historia.jsx'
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
      !catalogo && <Carga tipo="inicio" mensaje="Cargando productos…" />}
    <CarruselProductos titulo="Nuestros favoritos" productos={destacados} />
    <CarruselProductos titulo="Ofertas" productos={ofertas} />
    <Historia />
    <CarruselProductos titulo="Te recomendamos" productos={recomendaciones} />
  </main>
}
