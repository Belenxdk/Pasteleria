import Carga from '../../components/Carga.jsx'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarProductos } from '../../servicios/productos.js'
import { listarUsuarios } from '../../servicios/usuarios.js'
import { listarOrdenes } from '../../servicios/ordenes.js'
import { mensajeDeError } from '../../servicios/errores.js'
import { useSesion } from '../../context/SesionContext.jsx'
import { EstadoOrden, etiquetaEstado } from '../../components/DetalleOrden.jsx'
import Icono from '../../components/Icono.jsx'
import { formatearPrecio } from '../../utils/formato.js'
import { calcularVentas, serieVentas } from './ventas.js'
import './dashboard.css'

function Ventas({ aprobadas }) {
  const [periodo, elegir] = useState('dias')
  const serie = serieVentas(aprobadas, periodo)
  const max = Math.max(1, ...serie.map(p => p.total))
  return <section className="panel-datos ventas">
    <div className="cabecera-ventas">
      <h2>Ventas aprobadas</h2>
      <select className="form-select" aria-label="Periodo de ventas" value={periodo} onChange={e => elegir(e.target.value)}>
        <option value="dias">Últimos 7 días</option>
        <option value="meses">Últimos 6 meses</option>
      </select>
    </div>
    <strong>{formatearPrecio(serie.reduce((suma, p) => suma + p.total, 0))}</strong>
    <ul className="barras">
      {serie.map(({ nombre, total }) => <li key={nombre}>
        <div><span style={{ '--porcentaje': total * 100 / max + '%' }} /></div>
        <small>{nombre}</small>
        <b>{formatearPrecio(total)}</b>
      </li>)}
    </ul>
  </section>
}

function Indicador({ nombre, valor, icono }) {
  return <div className="indicador panel-datos">
    <span><Icono nombre={icono} />{nombre}</span>
    <strong>{valor}</strong>
  </div>
}

function Resumen({ productos, usuarios, ordenes }) {
  const criticos = productos.filter(p => p.stockCritico != null && p.stock <= p.stockCritico)
  const aprobadas = ordenes.filter(o => o.estadoPago === 'APROBADO')
  const recientes = [...ordenes].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 5)
  const estados = ['PENDIENTE','EN_PREPARACION','EN_DESPACHO','ENTREGADA','PAGO_RECHAZADO']
  const conteo = ordenes.reduce((suma, o) => {
    suma[o.estado] = (suma[o.estado] || 0) + 1
    return suma
  }, {})
  return <>
    <div className="indicadores">
      {usuarios && <Indicador nombre="Ingresos aprobados" valor={formatearPrecio(calcularVentas(aprobadas))} icono="bolsa" />}
      <Indicador nombre="Pedidos" valor={ordenes.length} icono="reloj" />
      <Indicador nombre="Productos" valor={productos.length} icono="torta" />
      {usuarios && <Indicador nombre="Usuarios" valor={usuarios.length} icono="personas" />}
    </div>
    <div className="analitica">
      {usuarios && <Ventas aprobadas={aprobadas} />}
      <section className="panel-datos distribucion">
        <h2>Estado de pedidos</h2>
        {estados.map(estado => <div key={estado}>
          <span>{etiquetaEstado[estado]}</span><strong>{conteo[estado] || 0}</strong>
          <progress aria-label={etiquetaEstado[estado]} max={ordenes.length || 1} value={conteo[estado] || 0} />
        </div>)}
      </section>
      <section className="panel-datos recientes">
        <h2>Pedidos recientes</h2>
        {!recientes.length ? <p>Aún no hay pedidos.</p> :
          <div className="table-responsive">
            <table className="table"><thead><tr>
              <th>Pedido</th><th>Fecha</th><th>Estado</th><th>Total</th>
            </tr></thead>
              <tbody>{recientes.map(o => <tr key={o.id}>
                <td data-campo="Pedido">#{o.id.slice(0,8)}</td>
                <td data-campo="Fecha">{new Date(o.fecha).toLocaleDateString('es-CL')}</td>
                <td data-campo="Estado"><EstadoOrden estado={o.estado} /></td>
                <td data-campo="Total">{formatearPrecio(o.total)}</td>
              </tr>)}</tbody>
            </table>
          </div>}
        <Link className="volver" to="/admin/ordenes">Ver todos los pedidos <Icono nombre="siguiente" /></Link>
      </section>
      <section className="panel-datos inventario">
        <h2>Inventario</h2>
        <p>Productos sin stock <strong>{productos.filter(p => p.stock === 0).length}</strong></p>
        <p>Stock crítico <strong>{criticos.length}</strong></p>
        {criticos.length > 0 && <ul role="alert">{criticos.map(p =>
          <li key={p.id}>{p.nombre} · {p.stock} de {p.stockCritico} unidades</li>)}</ul>}
        <Link className="volver" to="/admin/productos">Revisar inventario <Icono nombre="siguiente" /></Link>
      </section>
    </div>
  </>
}

function Datos({ admin }) {
  const [datos, guardar] = useState(null)
  const [error, avisar] = useState('')
  const [revision, revisar] = useState(0)
  useEffect(() => {
    let vigente = true
    Promise.all([listarProductos(), listarOrdenes(), admin ? listarUsuarios() : null])
      .then(([productos, ordenes, usuarios]) => {
        if (vigente) guardar({ productos, ordenes, usuarios })
      })
      .catch(e => { if (vigente) avisar(mensajeDeError(e)) })
    return () => { vigente = false }
  }, [admin, revision])

  return <main className="container py-4 tablero">
    <h1 className="h2">Panel de administración</h1>
    {error ? <div className="alert alert-danger" role="alert">
      <p>{error}</p>
      <button className="btn" onClick={() => { avisar(''); revisar(n => n + 1) }}>Reintentar</button>
    </div> : datos ? <Resumen {...datos} /> : <Carga mensaje="Cargando indicadores…" />}
  </main>
}

export default function Dashboard() {
  const { usuario } = useSesion()
  return <Datos key={usuario.id + usuario.rol} admin={usuario.rol === 'ADMIN'} />
}
