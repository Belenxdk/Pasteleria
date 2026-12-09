import api from './api.js'

export async function cotizarOrden(items) {
  return (await api.post('/ordenes/cotizacion', { items })).data
}

export async function enviarOrden(pedido) {
  return (await api.post('/ordenes', pedido)).data
}

export async function listarOrdenes() {
  return (await api.get('/ordenes')).data
}

export async function obtenerOrden(id) {
  return (await api.get(`/ordenes/${encodeURIComponent(id)}`)).data
}

export async function listarMisCompras() {
  return (await api.get('/ordenes/mis-compras')).data
}

export async function obtenerMiCompra(id) {
  return (await api.get(`/ordenes/mis-compras/${encodeURIComponent(id)}`)).data
}

export async function recuperarIntento(clave) {
  try {
    return (await api.get(`/ordenes/mis-compras/solicitudes/${encodeURIComponent(clave)}`)).data
  } catch (error) {
    if (error.response?.status === 404) return null
    throw error
  }
}

export async function cambiarEstadoOrden(id, estado) {
  return (await api.patch(`/ordenes/${encodeURIComponent(id)}/estado`, { estado })).data
}
