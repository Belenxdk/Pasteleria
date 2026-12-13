import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App.jsx'
import api from '../servicios/api.js'
import { cerrarSesion, iniciarSesion } from '../data/auth.js'
import { cerrarIntento, guardarIntento, leerIntento } from '../utils/intentoCompra.js'

const producto = { id: 'torta', nombre: 'Torta de prueba', categoria: 'Tortas', stock: 6,
  precio: 9000, precioAnterior: 10000, imagen: '/torta.jpg', activo: true }
const cliente = { id: 500, nombre: 'Ana', email: 'ana@gmail.com', rol: 'CLIENTE',
  venceEn: new Date(Date.now() + 3600000).toISOString() }
const desglose = { items: [{ productoId: producto.id, nombre: producto.nombre,
  precioUnitario: 9000, cantidad: 1, subtotal: 9000, descuento: 1000 }],
  total: 9000, subtotal: 10000, descuento: 1000 }
const orden = { ...desglose, id: 'orden-123456789', cliente: cliente.nombre,
  fecha: '2026-01-10T13:00:00', direccion: 'Calle Dulce 25', estado: 'PENDIENTE',
  estadoPago: 'APROBADO', siguientesEstados: ['EN_PREPARACION'] }
const vencimiento = { response: { status: 401 } }
const sinIntento = { response: { status: 404 } }

function mostrar(ruta, state) {
  return render(<MemoryRouter initialEntries={[{ pathname: ruta, state }]}><App /></MemoryRouter>)
}
const titulo = (nombre) => screen.findByRole('heading', { level: 1, name: nombre })
const escribir = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const pulsar = nombre => fireEvent.click(screen.getByRole('button', { name: nombre }))

describe('Rutas, checkout, registro y panel con API unitaria', () => {
  let perfil
  let get
  let post
  let dataOrden
  let guardadas

  beforeEach(() => {
    cerrarSesion()
    cerrarIntento(cliente.id)
    localStorage.removeItem('carrito-mil-sabores')
    perfil = cliente
    dataOrden = orden
    guardadas = []
    get = spyOn(api, 'get').and.callFake(async ruta => {
      if (ruta === '/auth/me') return { data: perfil }
      if (ruta.includes('/solicitudes/')) throw sinIntento
      if (ruta === '/ordenes' || ruta === '/ordenes/mis-compras') return { data: guardadas }
      if (ruta === '/usuarios') return { data: [cliente] }
      if (ruta.includes('/ordenes/')) return { data: dataOrden }
      if (ruta === '/productos') return { data: [producto] }
      return { data: producto }
    })
    post = spyOn(api, 'post').and.callFake(async (ruta, datos) => {
      if (ruta === '/auth/login' || ruta === '/auth/registro') return { data: { token: 'token-de-test' } }
      if (ruta === '/ordenes/cotizacion') return { data: desglose }
      if (ruta === '/usuarios') return { data: cliente }
      if (ruta === '/productos') return { data: producto }
      if (datos.pagoSimulado === 'RECHAZADO') return { data: {
        ...orden, estado: 'PAGO_RECHAZADO', estadoPago: 'RECHAZADO', siguientesEstados: [],
      } }
      return { data: orden }
    })
  })

  afterEach(() => {
    cleanup()
    cerrarSesion()
    cerrarIntento(cliente.id)
    localStorage.removeItem('carrito-mil-sabores')
  })

  async function sesion(rol = 'CLIENTE') {
    perfil = { ...cliente, rol }
    await iniciarSesion(cliente.email, 'cualquiera')
  }

  function cargarCarrito() {
    localStorage.setItem('carrito-mil-sabores', JSON.stringify([{ ...producto, cantidad: 1 }]))
  }

  it('permite renovar con contraseña antes de expirar y vuelve a consultar el perfil', async () => {
    perfil = { ...cliente, venceEn: new Date(Date.now() + 60000).toISOString() }
    await iniciarSesion(cliente.email, 'cualquiera')
    mostrar('/nosotros')
    await screen.findByLabelText('Contraseña actual')
    perfil = cliente
    post.and.resolveTo({ data: { token: 'renovado' } })
    escribir('Contraseña actual', 'cualquiera')
    pulsar('Renovar sesión')
    await waitFor(() => {
      if (screen.queryByLabelText('Contraseña actual')) throw new Error('La renovación no terminó')
    })
    expect(post).toHaveBeenCalledWith('/auth/renovar', { password: 'cualquiera' })
  })

  it('redirecciona al checkout solicitado después de iniciar sesión', async () => {
    cargarCarrito()
    mostrar('/checkout')
    await titulo('Iniciar sesión')
    escribir('Correo electrónico', cliente.email)
    escribir('Contraseña', 'cualquiera')
    pulsar('Ingresar')
    await titulo('Confirmar compra')
    await screen.findByLabelText('Dirección de entrega')
  })

  it('bloquea un panel de administración para un rol previamente alterado en sessionStorage', async () => {
    sessionStorage.setItem('milsabores_sesion', JSON.stringify({ rol: 'ADMIN' }))
    await sesion()
    mostrar('/admin/usuarios')
    await titulo('Acceso denegado')
    expect(get).not.toHaveBeenCalledWith('/usuarios')
    sessionStorage.removeItem('milsabores_sesion')
  })

  it('espera a verificar el usuario sin montar la pantalla protegida', async () => {
    let resolver
    get.and.returnValue(new Promise(resolve => { resolver = resolve }))
    const promesa = iniciarSesion(cliente.email, 'cualquiera')
    try {
      await new Promise(resolve => setTimeout(resolve, 0))
      mostrar('/admin/usuarios')
      await titulo('Verificando sesión')
      expect(screen.queryByText('Administración de usuarios')).toBeNull()
    } finally {
      await act(async () => { resolver({ data: cliente }); await promesa })
    }
  })

  it('conserva registro e informa errores por campo', async () => {
    mostrar('/registro')
    await titulo('Crear cuenta')
    pulsar('Registrarme')
    expect(screen.getByText('Ingresa un RUN válido, sin puntos ni guion')).toBeTruthy()
    for (const [label, value] of [
      ['RUN sin puntos ni guion', '123456785'], ['Nombre', 'Ana'], ['Apellidos', 'Prueba'],
      ['Fecha de nacimiento', '1998-04-05'], ['Dirección', 'Calle Dulce 25'],
      ['Correo electrónico', 'ana@gmail.com'], ['Contraseña (mínimo 6 caracteres)', 'cualquiera'],
      ['Confirmar contraseña', 'cualquiera'],
    ]) escribir(label, value)
    escribir('Región', 'Valparaíso')
    escribir('Comuna', 'Valparaíso')
    post.and.rejectWith({ response: { status: 400, data: { mensaje: 'Revisa los datos marcados',
      campos: { run: 'El RUN no está disponible' } } } })
    pulsar('Registrarme')
    await screen.findByText('El RUN no está disponible')
    expect(screen.getByLabelText('RUN sin puntos ni guion').getAttribute('aria-invalid')).toBe('true')
  })

  it('presenta credenciales incorrectas en el login', async () => {
    post.and.rejectWith(vencimiento)
    mostrar('/login')
    escribir('Correo electrónico', cliente.email)
    escribir('Contraseña', 'incorrecta')
    pulsar('Ingresar')
    await screen.findByText('Correo o contraseña incorrectos.')
  })

  for (const pago of ['APROBADO', 'RECHAZADO']) {
    it(`simula ${pago} y conserva el resultado real del servicio`, async () => {
      await sesion()
      cargarCarrito()
      mostrar('/checkout')
      await screen.findByLabelText('Dirección de entrega')
      escribir('Dirección de entrega', 'Calle Dulce 25')
      escribir('Región', 'Valparaíso')
      escribir('Comuna', 'Valparaíso')
      escribir('Resultado del pago simulado', pago)
      pulsar('Confirmar compra')
      await titulo(pago === 'APROBADO' ? '¡Compra realizada!' : 'Pago simulado rechazado')
      expect(post).toHaveBeenCalledWith('/ordenes', jasmine.objectContaining({
        direccion: 'Calle Dulce 25, Valparaíso, Valparaíso', totalEsperado: 9000, pagoSimulado: pago,
        items: [{ productoId: 'torta', cantidad: 1 }], claveSolicitud: jasmine.any(String),
      }))
      await waitFor(() => expect(JSON.parse(localStorage.getItem('carrito-mil-sabores')).length)
        .toBe(pago === 'APROBADO' ? 0 : 1))
    })
  }

  it('presenta y permite reintentar un error de cotización', async () => {
    await sesion()
    cargarCarrito()
    post.and.rejectWith({ response: { status: 409, data: { mensaje: 'Stock insuficiente' } } })
    mostrar('/checkout')
    await screen.findByText('Stock insuficiente')
    pulsar('Actualizar cotización')
    await waitFor(() => expect(post.calls.count()).toBe(3))
  })

  it('presenta una compra recuperada sin enviar un pago adicional', async () => {
    await sesion()
    cargarCarrito()
    await guardarIntento(cliente.id, { items: [{ productoId: 'torta', cantidad: 1 }] })
    get.and.resolveTo({ data: orden })
    mostrar('/checkout')
    await titulo('¡Compra realizada!')
    expect(post.calls.allArgs().some(([ruta]) => ruta === '/ordenes')).toBeFalse()
    expect(leerIntento(cliente.id)).toBeNull()
  })

  it('muestra historial vacío, listado y detalle propio', async () => {
    await sesion()
    const vista = mostrar('/mis-compras')
    await screen.findByText(/Aún no tienes compras/)
    vista.unmount()
    guardadas = [orden]
    mostrar('/mis-compras')
    fireEvent.click(await screen.findByRole('link', { name: /Ver detalle de la orden/ }))
    await titulo('Detalle de mi compra')
    await screen.findByText('Calle Dulce 25')
  })

  it('presenta error de historial y permite reintentar', async () => {
    await sesion()
    get.and.rejectWith(new Error('API fuera de línea'))
    mostrar('/mis-compras')
    await screen.findByText('API fuera de línea')
    pulsar('Reintentar')
    await waitFor(() => expect(get.calls.count()).toBe(3))
  })

  it('renderiza inicio, catálogo, ofertas, historia y una ruta inexistente', async () => {
    for (const [ruta, nombre] of [
      ['/', 'Endulzamos tus momentos especiales'],
      ['/productos', 'Nuestros Productos'],
      ['/ofertas', 'Ofertas'],
      ['/nosotros', 'Nuestra Historia'],
      ['/inexistente', 'Página no encontrada'],
    ]) {
      const vista = mostrar(ruta)
      await titulo(nombre)
      if (['/productos', '/ofertas'].includes(ruta)) await screen.findByText(producto.nombre)
      vista.unmount()
    }
  })

  it('muestra una etapa de la historia a la vez y conserva misión y visión', () => {
    mostrar('/nosotros')
    const historia = within(screen.getByRole('main'))
    for (const [etapa, titulo] of [
      ['1950', 'Un pequeño local en Santiago'],
      ['En familia', 'Recetas de familia'],
      ['Hoy', 'La tradición sigue en tu mesa'],
    ]) {
      const opcion = historia.getByRole('radio', { name: etapa })
      if (etapa !== '1950') fireEvent.click(opcion)
      expect(opcion.checked).toBeTrue()
      expect(historia.getByRole('heading', { level: 3 }).textContent).toBe(titulo)
    }
    expect(historia.getByRole('heading', { name: 'Misión' })).toBeTruthy()
    expect(historia.getByRole('heading', { name: 'Visión' })).toBeTruthy()
  })

  it('muestra las opciones autorizadas en el panel de cada rol', async () => {
    await sesion('ADMIN')
    const vista = mostrar('/admin')
    await titulo('Panel de administración')
    expect(screen.getByRole('link', { name: 'Administrar usuarios' })).toBeTruthy()
    vista.unmount()
    await sesion('VENDEDOR')
    mostrar('/admin')
    expect(screen.getByRole('link', { name: 'Ver órdenes' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Administrar usuarios' })).toBeNull()
  })

  it('excluye los pagos rechazados de ingresos y agrupa ventas por día y por mes', async () => {
    await sesion('ADMIN')
    const fecha = new Date().toISOString()
    guardadas = [
      { ...orden, fecha },
      { ...orden, fecha, id: 'otra', estado: 'PAGO_RECHAZADO', estadoPago: 'RECHAZADO' },
    ]
    mostrar('/admin')
    await screen.findByText('Ingresos aprobados')
    expect(document.querySelector('.indicador strong').textContent).toBe('$9.000')
    expect(document.querySelector('.ventas strong').textContent).toBe('$9.000')
    expect(document.querySelectorAll('.barras li').length).toBe(7)
    escribir('Periodo de ventas', 'meses')
    expect(document.querySelectorAll('.barras li').length).toBe(6)
    expect(document.querySelector('.barras li:last-child b').textContent).toBe('$9.000')
    expect(screen.getByLabelText('Pago rechazado').value).toBe(1)
    expect(screen.getByLabelText('Pendiente').value).toBe(1)
  })

  it('distingue las opciones de perfil y los favoritos del visitante y del cliente', async () => {
    const visita = mostrar('/productos')
    pulsar('Menú de perfil')
    expect(screen.getByText('Contactar soporte').getAttribute('href')).toBe('/contacto')
    expect(screen.queryByText('Administración')).toBeNull()
    pulsar('Menú de perfil')
    const nombre = 'Favorito: ' + producto.nombre
    fireEvent.click(await screen.findByRole('button', { name: nombre }))
    visita.unmount()
    await sesion('CLIENTE')
    const cuenta = mostrar('/favoritos')
    await screen.findByText('Guarda aquí tus favoritos')
    pulsar('Mi perfil')
    expect(within(document.querySelector('.perfil')).getByText('Mis compras').getAttribute('href')).toBe('/mis-compras')
    expect(screen.getByText(cliente.email)).toBeTruthy()
    pulsar('Cerrar sesión')
    cuenta.unmount()
    mostrar('/favoritos')
    fireEvent.click(await screen.findByRole('button', { name: nombre }))
    await screen.findByText('Guarda aquí tus favoritos')
  })

  it('distingue bandeja vacía, mensajes y error de lectura', async () => {
    await sesion('ADMIN')
    get.and.resolveTo({ data: [] })
    const vacia = mostrar('/admin/mensajes')
    await screen.findByText('No hay mensajes.')
    vacia.unmount()
    get.and.resolveTo({ data: [{ id: 8, nombre: 'Ana', mensaje: 'Pedido especial', fecha: '2026-11-08' }] })
    const llena = mostrar('/admin/mensajes')
    await screen.findByText('Pedido especial')
    expect(screen.getByText('Sin asunto')).toBeTruthy()
    llena.unmount()
    get.and.rejectWith(new Error())
    mostrar('/admin/mensajes')
    await screen.findByText('No se pudieron cargar los mensajes.')
  })

  it('valida la ubicación, crea un vendedor y elimina una cuenta ajena', async () => {
    await sesion('ADMIN')
    get.and.resolveTo({ data: [{ ...cliente, id: 72 }] })
    const eliminar = spyOn(api, 'delete').and.resolveTo({})
    mostrar('/admin/usuarios')
    await titulo('Administración de usuarios')
    pulsar('Nuevo usuario')
    for (const [campo, valor] of [
      ['RUN sin puntos ni guion', '123456785'], ['Nombre', 'Ana'], ['Apellidos', 'Prueba'],
      ['Dirección', 'Calle 25'], ['Correo electrónico', 'ana@example.org'], ['Contraseña', 'cualquiera'],
      ['Rol', 'VENDEDOR'], ['Región', 'Valparaíso'], ['Comuna', 'Valparaíso'],
    ]) escribir(campo, valor)
    pulsar('Crear usuario')
    await screen.findByText(/Usa un correo/)
    escribir('Correo electrónico', 'ana@duoc.cl')
    pulsar('Crear usuario')
    await screen.findByText('Usuario creado correctamente.')
    expect(post).toHaveBeenCalledWith('/usuarios', jasmine.objectContaining({
      rol: 'VENDEDOR', region: 'Valparaíso', comuna: 'Valparaíso',
    }))
    pulsar('Eliminar')
    pulsar('Confirmar eliminación')
    await screen.findByText('Usuario eliminado correctamente.')
    expect(eliminar).toHaveBeenCalledWith('/usuarios/72')
  })

  it('permite editar usuarios y envía la fecha al servicio administrativo', async () => {
    await sesion('ADMIN')
    const otra = { ...cliente, id: 123, nombre: 'Cuenta de prueba', apellidos: 'Prueba',
      direccion: 'Calle 10', run: '123456785', fechaNacimiento: '1990-06-07', rol: 'VENDEDOR' }
    get.and.resolveTo({ data: [otra] })
    const put = spyOn(api, 'put').and.resolveTo({ data: otra })
    mostrar('/admin/usuarios')
    fireEvent.click(await screen.findByRole('button', { name: 'Editar' }))
    escribir('Fecha de nacimiento', '1990-06-08')
    escribir('Rol', 'CLIENTE')
    pulsar('Guardar cambios')
    await screen.findByText('Usuario actualizado correctamente.')
    expect(put).toHaveBeenCalledWith('/usuarios/123', jasmine.objectContaining({
      rol: 'CLIENTE', fechaNacimiento: '1990-06-08',
    }))
  })

  it('permite consultar productos como vendedor y editar precio como administrador', async () => {
    await sesion('VENDEDOR')
    const lectura = mostrar('/admin/productos')
    await titulo('Productos')
    await screen.findByText(producto.nombre)
    expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull()
    lectura.unmount()
    await sesion('ADMIN')
    const put = spyOn(api, 'put').and.resolveTo({ data: { ...producto, precio: 8500 } })
    mostrar('/admin/productos')
    fireEvent.click(await screen.findByRole('button', { name: 'Editar' }))
    escribir('Precio en pesos', '8500')
    pulsar('Guardar cambios')
    await waitFor(() => expect(put).toHaveBeenCalledWith('/productos/torta',
      jasmine.objectContaining({ precio: 8500 })))
  })

  it('valida una oferta y permite crear, cancelar y eliminar productos', async () => {
    await sesion('ADMIN')
    const borrar = spyOn(api, 'delete').and.resolveTo({})
    mostrar('/admin/productos')
    await titulo('Administración de productos')
    pulsar('Nuevo producto')
    escribir('Código comercial', 'EFT-2')
    escribir('Stock crítico (opcional)', '2')
    escribir('Nombre', 'Torta de temporada')
    escribir('Precio en pesos', '8000')
    escribir('Stock', '2')
    escribir('Precio anterior (opcional, para ofertas)', '7000')
    pulsar('Crear producto')
    await screen.findByText('El precio anterior debe ser mayor que el precio actual.')
    escribir('Precio anterior (opcional, para ofertas)', '10000')
    pulsar('Crear producto')
    await screen.findByText('Producto creado correctamente.')
    expect(post).toHaveBeenCalledWith('/productos', jasmine.objectContaining({ codigo: "EFT-2", stockCritico: 2, precio: 8000, precioAnterior: 10000 }))
    fireEvent.click(await screen.findByRole('button', { name: 'Editar' }))
    pulsar('Cancelar edición')
    fireEvent.click(await screen.findByRole('button', { name: 'Eliminar' }))
    pulsar('Confirmar eliminación')
    await screen.findByText('Producto eliminado correctamente.')
    expect(borrar).toHaveBeenCalledWith('/productos/torta')
  })

  it('el administrador puede avanzar una orden y el vendedor solamente consultarla', async () => {
    await sesion('ADMIN')
    guardadas = [orden]
    const patch = spyOn(api, 'patch').and.resolveTo({
      data: { ...orden, estado: 'EN_PREPARACION', siguientesEstados: ['EN_DESPACHO'] },
    })
    const vista = mostrar('/admin/ordenes')
    fireEvent.click(await screen.findByRole('button', { name: 'Ver detalle' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Cambiar a en preparación' }))
    await screen.findByText('Estado actualizado.')
    expect(patch).toHaveBeenCalledWith('/ordenes/orden-123456789/estado', { estado: 'EN_PREPARACION' })
    vista.unmount()
    await sesion('VENDEDOR')
    mostrar('/admin/ordenes')
    fireEvent.click(await screen.findByRole('button', { name: 'Ver detalle' }))
    await screen.findByText('Calle Dulce 25')
    expect(screen.queryByRole('button', { name: /Cambiar a/ })).toBeNull()
  })
})
