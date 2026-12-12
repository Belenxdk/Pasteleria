import zonas from '../data/zonas.json'

export default function Ubicacion({ datos, cambiar, obligatorio, errores = {} }) {
  return ['region', 'comuna'].map(campo => {
    const region = campo === 'region'
    const opciones = region ? Object.keys(zonas) : zonas[datos.region] || []
    return <div key={campo} className="col-12 mb-3">
      <label className="form-label" htmlFor={campo}>{region ? 'Región' : 'Comuna'}</label>
      <select id={campo} name={campo} className="form-select" value={datos[campo]}
        onChange={cambiar} required={obligatorio || Boolean(datos.region)}
        disabled={!region && !datos.region}>
        <option value="">Selecciona una opción</option>
        {opciones.map(opcion => <option key={opcion}>{opcion}</option>)}
      </select>
      {errores[campo] && <div className="text-danger" role="alert">{errores[campo]}</div>}
    </div>
  })
}
