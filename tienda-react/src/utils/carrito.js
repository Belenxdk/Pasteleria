export function agregarProducto(carrito, producto, unidades = 1) {
  const existe = carrito.find((item) => item.id === producto.id)
  if (existe) {
    return carrito.map((item) =>
      item.id === producto.id ? { ...item, ...producto, cantidad: item.cantidad + unidades } : item,
    )
  }
  return [...carrito, { ...producto, cantidad: unidades }]
}

export function cambiarCantidad(carrito, id, cantidad) {
  if (cantidad <= 0) return eliminarItem(carrito, id)
  return carrito.map((item) => (item.id === id ? { ...item, cantidad } : item))
}

export function eliminarItem(carrito, id) {
  return carrito.filter((item) => item.id !== id)
}

export function calcularTotal(carrito) {
  return carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
}

export function cantidadTotal(carrito) {
  return carrito.reduce((suma, item) => suma + item.cantidad, 0)
}

export function armarItemsOrden(carrito) {
  return carrito.map((item) => ({ productoId: item.id, cantidad: item.cantidad }))
}
