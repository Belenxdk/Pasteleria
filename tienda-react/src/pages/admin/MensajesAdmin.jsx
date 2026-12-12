import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../servicios/api.js'

export default function MensajesAdmin() {
  const [mensajes, setMensajes] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    const control = new AbortController()
    api.get('/contacto', { signal: control.signal }).then(({ data }) => setMensajes(data))
      .catch(() => { if (!control.signal.aborted) setError(true) })
    return () => control.abort()
  }, [])
  return <main className="container py-4">
    <h1 className="h2">Mensajes de contacto</h1>
    <Link to="/admin">Volver al panel</Link>
    {error ? <p role="alert">No se pudieron cargar los mensajes.</p> :
      !mensajes ? <p role="status">Cargando…</p> :
      !mensajes.length ? <p>No hay mensajes.</p> :
        mensajes.map(m => <article key={m.id} className="card card-body my-3 text-break">
          <h2 className="h5">{m.asunto || 'Sin asunto'}</h2>
          <p>{[m.nombre, m.correo, m.telefono].filter(Boolean).join(' · ')}</p>
          <p>{m.mensaje}</p>
          <time dateTime={m.fecha}>{new Date(m.fecha).toLocaleString('es-CL')}</time>
        </article>)}
  </main>
}
