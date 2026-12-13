export function calcularVentas(aprobadas) {
  return aprobadas.reduce((suma, o) => suma + Math.round(o.total * 100), 0) / 100
}

// Las fechas de la API son locales, sin conversión a UTC.
export function serieVentas(aprobadas, periodo, hoy = new Date()) {
  const dias = periodo === 'dias'
  const cantidad = dias ? 7 : 6
  const formato = new Intl.DateTimeFormat('es-CL', dias ? { day: 'numeric', month: 'short' } : { month: 'short' })
  const clave = d => [d.getFullYear(), d.getMonth(), dias ? d.getDate() : 1].join('-')
  const grupos = new Map()
  for (let i = cantidad - 1; i >= 0; i--) {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - (dias ? 0 : i), dias ? hoy.getDate() - i : 1)
    grupos.set(clave(fecha), { nombre: formato.format(fecha), ordenes: [] })
  }
  aprobadas.forEach(o => grupos.get(clave(new Date(o.fecha)))?.ordenes.push(o))
  return Array.from(grupos.values(), g => ({ nombre: g.nombre, total: calcularVentas(g.ordenes) }))
}
