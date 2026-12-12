import { useState } from 'react'
import { Row, Col, Button } from 'react-bootstrap'
import { useSearchParams } from 'react-router-dom'
import { normalizar } from '../utils/busqueda.js'
import { estaEnOferta, porcentajeOferta } from '../utils/ofertas.js'
import Icono from './Icono.jsx'
import TarjetaProducto from './TarjetaProducto.jsx'
import './catalogo.css'

const ordenes = {
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
  menor: (a, b) => a.precio - b.precio,
  mayor: (a, b) => b.precio - a.precio,
  ofertas: (a, b) => porcentajeOferta(b) - porcentajeOferta(a),
}

export default function Catalogo({ productos, soloOfertas }) {
  const [params, setParams] = useSearchParams()
  const categorias = [...new Set(productos.map(p => p.categoria).filter(Boolean))]
  const categoria = params.get('categoria') || ''
  const [buscar, setBuscar] = useState('')
  const orden = params.get('orden') || ''
  const disponibles = params.has('disponibles')
  const ofertas = params.has('ofertas')
  const texto = normalizar(buscar)
  const visibles = productos.filter(p => (!categoria || p.categoria === categoria)
    && normalizar(p.nombre).includes(texto) && (!disponibles || p.stock > 0)
    && (!ofertas || estaEnOferta(p)))
  if (Object.hasOwn(ordenes, orden)) visibles.sort(ordenes[orden])

  function filtrar(clave, valor) {
    const consulta = new URLSearchParams(params)
    if (valor) consulta.set(clave, valor)
    else consulta.delete(clave)
    setParams(consulta, { replace: true })
  }

  return <>
    <section className="filtros" aria-label="Filtrar productos">
      <div className="busqueda">
        <Icono nombre="buscar" />
        <input type="search" className="form-control" aria-label="Buscar productos" placeholder="Buscar por nombre"
          value={buscar} onChange={e => setBuscar(e.target.value)} />
      </div>
      <select className="form-select" aria-label="Ordenar por" value={orden} onChange={e => filtrar('orden', e.target.value)}>
        <option value="">Ordenar por</option>
        <option value="menor">Menor precio</option>
        <option value="mayor">Mayor precio</option>
        <option value="nombre">Nombre A – Z</option>
        <option value="ofertas">Mayor descuento</option>
      </select>
      <div className="categorias" role="group" aria-label="Categorías">
        {['', ...categorias].map(cat => <Button key={cat} aria-pressed={categoria === cat}
          className={'btn-filtro' + (cat === categoria ? ' activo' : '')}
          onClick={() => filtrar('categoria', cat)}>{cat || 'Todos'}</Button>)}
      </div>
      <div className="opciones">
        <label><input type="checkbox" checked={disponibles} onChange={() => filtrar('disponibles', !disponibles)} /> En stock</label>
        {!soloOfertas && <label><input type="checkbox" checked={ofertas} onChange={() => filtrar('ofertas', !ofertas)} /> En oferta</label>}
      </div>
    </section>
    <div className="resultados">
      <span role="status">{visibles.length} {visibles.length === 1 ? 'producto' : 'productos'}</span>
      <button className="volver" disabled={!params.size && !buscar} onClick={() => { setBuscar(''); setParams({}, { replace: true }) }}>Limpiar filtros</button>
    </div>
    {!visibles.length ? <div className="sin-resultados">
      <Icono nombre="buscar" size={32} />
      <h2>Sin resultados</h2>
      <p>{productos.length ? 'Prueba con otro nombre o cambia los filtros.' : 'No hay productos disponibles en esta sección.'}</p>
    </div> : <Row xs={1} sm={2} lg={3} xxl={4} className="g-4">
      {visibles.map(p => <Col key={p.id}><TarjetaProducto producto={p} /></Col>)}
    </Row>}
  </>
}
