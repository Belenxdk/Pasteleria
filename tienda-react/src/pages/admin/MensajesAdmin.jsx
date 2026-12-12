import { useEffect, useState } from 'react'
import api from '../../servicios/api.js'
import { Buscador } from './Herramientas.jsx'
import { normalizar } from '../../utils/busqueda.js'

export default function MensajesAdmin() {
  const [mensajes, setMensajes] = useState(null)
  const [error, setError] = useState(false)
  const [texto, cambiar] = useState('')
  const [filtro, elegir] = useState('')
  const [revision, revisar] = useState(0)
  useEffect(() => {
    const control = new AbortController()
    api.get('/contacto', { signal: control.signal }).then(({ data }) => setMensajes(data))
      .catch(() => { if (!control.signal.aborted) setError(true) })
    return () => control.abort()
  }, [revision])
  const consulta = normalizar(texto)
  const visibles = (mensajes ?? []).filter(m =>
    normalizar([m.nombre, m.correo, m.telefono, m.asunto, m.mensaje].join(' ')).includes(consulta)
    && (!filtro || (filtro === 'correo' ? m.correo : m.telefono)))
  return <main className="container py-4">
    <h1 className="h2">Mensajes de contacto</h1>
    <Buscador etiqueta="Buscar remitente o mensaje" texto={texto} cambiar={cambiar}
      opciones={{ '': 'Todos los mensajes', correo: 'Con correo', telefono: 'Con teléfono' }}
      filtro={filtro} elegir={elegir} total={visibles.length} />
    {error ? <div className="alert alert-danger" role="alert">
      <p>No se pudieron cargar los mensajes.</p>
      <button className="btn btn-secondary" onClick={() => { setError(false); revisar(n => n + 1) }}>Reintentar</button>
    </div> : !mensajes ? <p role="status">Cargando…</p> :
      !visibles.length ? <p className="vacio">{mensajes.length ? 'No hay coincidencias con estos filtros.' : 'No hay mensajes.'}</p> :
        <div className="bandeja">{visibles.map(m => <article key={m.id} className="panel-datos">
          <time dateTime={m.fecha}>{new Date(m.fecha).toLocaleString('es-CL')}</time>
          <h2>{m.asunto || 'Sin asunto'}</h2>
          <p>{m.mensaje}</p>
          <footer><strong>{m.nombre}</strong> {[m.correo, m.telefono].filter(Boolean).join(' · ')}</footer>
        </article>)}</div>}
  </main>
}
