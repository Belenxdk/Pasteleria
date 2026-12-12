import { Modal } from 'react-bootstrap'
import Icono from '../../components/Icono.jsx'

export function Buscador({ etiqueta, texto, cambiar, filtro, elegir, opciones, total, children }) {
  return <section className="barra-gestion" aria-label="Herramientas de consulta">
    <div className="busqueda">
      <Icono nombre="buscar" />
      <input className="form-control" type="search" placeholder={etiqueta} aria-label={etiqueta}
        value={texto} onChange={e => cambiar(e.target.value)} />
    </div>
    {opciones && <select className="form-select" aria-label="Filtrar listado" value={filtro}
      onChange={e => elegir(e.target.value)}>
      {Object.entries(opciones).map(([valor, titulo]) => <option key={valor} value={valor}>{titulo}</option>)}
    </select>}
    <small>{total} {total === 1 ? 'resultado' : 'resultados'}</small>
    {children}
  </section>
}

export function Editor({ titulo, cerrar, ocupado, error, children }) {
  return <Modal show onHide={() => !ocupado && cerrar()} size="lg" className="editor" aria-labelledby="titulo-editor" animation={false}>
    <Modal.Header closeButton={!ocupado}><h2 id="titulo-editor">{titulo}</h2></Modal.Header>
    <Modal.Body>
      {children}
      {error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}
    </Modal.Body>
  </Modal>
}

export function Confirmar({ nombre, cancelar, eliminar, ocupado }) {
  return <Modal show onHide={() => !ocupado && cancelar()} centered animation={false} className="editor" aria-labelledby="titulo-borrar">
    <Modal.Body>
      <h2 id="titulo-borrar">Confirmar eliminación</h2>
      <p>¿Quieres eliminar <strong>{nombre}</strong>?</p>
      <div className="d-flex justify-content-end gap-2 flex-wrap">
        <button className="btn btn-secondary" disabled={ocupado} onClick={cancelar}>Cancelar</button>
        <button className="btn btn-danger" disabled={ocupado} onClick={eliminar}>{ocupado ? 'Eliminando…' : 'Confirmar eliminación'}</button>
      </div>
    </Modal.Body>
  </Modal>
}
