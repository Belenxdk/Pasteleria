import './carga.css'

export default function Carga({ tipo = 'lista', mensaje = 'Cargando…' }) {
  const tarjetas = tipo === 'catalogo' || tipo === 'inicio'
  return <div className={'carga carga-' + tipo} role="status">
    <span className="visually-hidden">{mensaje}</span>
    <div aria-hidden="true">
      {tarjetas && <div className="carga-titulo" />}
      <div className="carga-bloques">
        {Array.from({ length: tarjetas ? 8 : 2 }, (_, i) =>
          <div key={i}><i /><i /><i /></div>)}
      </div>
    </div>
  </div>
}
