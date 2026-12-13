import Carga from '../../components/Carga.jsx'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, Container } from 'react-bootstrap'
import { listarProductos, obtenerProducto } from '../../servicios/productos.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { useCarrito } from '../../context/CartContext.jsx'
import PrecioProducto from '../../components/PrecioProducto.jsx'
import Icono from '../../components/Icono.jsx'
import { CarruselProductos } from '../../components/Carrusel.jsx'
import './detalle.css'

export default function DetalleProducto() {
  const { id } = useParams()
  return <Ficha key={id} id={id} />
}

function Ficha({ id }) {
  const { carrito, agregarAlCarrito } = useCarrito()
  const [relacionados, setRelacionados] = useState(null)
  const [producto, setProducto] = useState(null)
  const [error, setError] = useState('')
  const [agregado, setAgregado] = useState(false)
  const [valor, setValor] = useState('1')

  useEffect(() => {
    let vigente = true
    obtenerProducto(id).then(p => {
      if (!vigente) return
      if (p.activo === false) setError('Producto no disponible.')
      else setProducto(p)
    }).catch(e => { if (vigente) setError(mensajeDeError(e)) })
    return () => { vigente = false }
  }, [id])

  useEffect(() => {
    if (!producto) return
    let vigente = true
    listarProductos().then(lista => {
      if (!vigente) return
      const otros = lista.filter(p => p.id !== id && p.activo !== false && p.stock > 0)
      const categoria = otros.filter(p => p.categoria === producto.categoria)
      setRelacionados(categoria.length ? categoria : otros.slice(0, 6))
    }).catch(() => { if (vigente) setRelacionados([]) })
    return () => { vigente = false }
  }, [id, producto])

  const enCarrito = carrito.find(i => i.id === id)?.cantidad ?? 0
  const disponibles = Math.max(0, (producto?.stock ?? 0) - enCarrito)
  const unidades = Number(valor)
  const valida = /^[0-9]+$/.test(valor) && unidades >= 1 && unidades <= disponibles
  function cambiar(texto) {
    setValor(texto.replace(/^0+(?=[0-9])/, ''))
    setAgregado(false)
  }
  function agregar(evento) {
    evento.preventDefault()
    if (!valida) return
    agregarAlCarrito(producto, unidades)
    setAgregado(true)
    setValor('1')
  }

  return <Container as="main" className="detalle">
    <Link className="volver" to="/productos"><Icono nombre="atras" size={17} /> Volver a productos</Link>
    {error ? <Alert variant="danger"><h1 className="h2">Producto no disponible</h1>{error}</Alert>
      : !producto ? <div className="py-5 text-center"><h1 className="h2">Detalle de producto</h1>
        <Carga tipo="detalle" mensaje="Cargando producto…" /></div>
      : <article className="ficha">
        <img className="detalle-imagen" src={producto.imagen} alt={producto.nombre} />
        <div className="ficha-info">
          <Link className="categoria-ficha" to={'/productos?categoria=' + encodeURIComponent(producto.categoria)}>
            {producto.categoria}
          </Link>
          <h1>{producto.nombre}</h1>
          <PrecioProducto producto={producto} />
          {producto.descripcion && <p className="descripcion-ficha">{producto.descripcion}</p>}
          <div className="stock-ficha">
            <span>Stock disponible: {producto.stock}</span>
            <Link to="/carrito">En tu carrito: {enCarrito}</Link>
          </div>
          <form onSubmit={agregar}>
            <label htmlFor="unidades-detalle" className="fw-bold mb-2">Cantidad</label>
            <div className="compra-ficha">
              <div className="cantidad-ficha">
                <button type="button" aria-label="Disminuir cantidad" disabled={!disponibles || !valida || unidades <= 1}
                  onClick={() => cambiar(String(unidades - 1))}><Icono nombre="menos" /></button>
                <input id="unidades-detalle" type="text" inputMode="numeric" autoComplete="off"
                  aria-describedby="limite" aria-invalid={Boolean(disponibles && !valida)}
                  value={disponibles ? valor : ''} disabled={!disponibles} onChange={e => cambiar(e.target.value)} />
                <button type="button" aria-label="Aumentar cantidad" disabled={!disponibles || (valida && unidades >= disponibles)}
                  onClick={() => cambiar(String(valida ? unidades + 1 : 1))}><Icono nombre="mas" /></button>
              </div>
              <Button className="btn-primario" type="submit" disabled={!valida}>
                <Icono nombre="bolsa" /> Agregar al carrito
              </Button>
            </div>
            <small id="limite" className={valida ? '' : 'aviso-cantidad'}>
              {!disponibles ? (producto.stock ? 'Ya tienes todas las unidades disponibles.' : 'Producto agotado')
                : !valida ? 'Ingresa un número entero de 1 a ' + disponibles + '.' : 'Puedes agregar hasta ' + disponibles + '.'}
            </small>
          </form>
          <div className="resultado-ficha">
            {agregado && <span role="status"><Icono nombre="listo" size={16} /> Producto agregado al carrito.</span>}
            <Link className="volver" to="/carrito">Ver carrito <Icono nombre="siguiente" size={17} /></Link>
          </div>
        </div>
      </article>}
    {producto && !error && (relacionados
      ? <CarruselProductos titulo="También te puede gustar" productos={relacionados} />
      : <Carga tipo="inicio" mensaje="Cargando productos relacionados…" />)}
  </Container>
}
