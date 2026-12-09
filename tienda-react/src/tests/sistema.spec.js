import api from '../servicios/api.js'
import { iniciarSesion, registrarse, obtenerSesion, cerrarSesion } from '../data/auth.js'
import { obtenerToken } from '../data/token.js'
import { limpiarUsuariosAnteriores } from '../utils/almacenamiento.js'
import { validarRun } from '../utils/registro.js'
import * as Productos from '../servicios/productos.js'
import * as Ordenes from '../servicios/ordenes.js'
import * as Usuarios from '../servicios/usuarios.js'

const perfil = { id: 9, nombre: 'Eva', email: 'eva@gmail.com', rol: 'CLIENTE',
  venceEn: new Date(Date.now() + 60000).toISOString() }

describe('Sesión y servicios conectados a la API', () => {
  let adaptador
  beforeEach(() => { adaptador = api.defaults.adapter; cerrarSesion() })
  afterEach(() => { api.defaults.adapter = adaptador; cerrarSesion() })

  it('verifica el rol en /me y guarda únicamente el token', async () => {
    sessionStorage.setItem('milsabores_sesion', JSON.stringify({ rol: 'ADMIN' }))
    const post = spyOn(api, 'post').and.resolveTo({ data: { token: 'jwt-prueba', rol: 'ADMIN' } })
    const get = spyOn(api, 'get').and.resolveTo({ data: perfil })
    expect(await iniciarSesion(' EVA@GMAIL.COM ', 'cualquiera')).toEqual(perfil)
    expect(post).toHaveBeenCalledWith('/auth/login', { email: perfil.email, password: 'cualquiera' })
    expect(get).toHaveBeenCalledWith('/auth/me')
    expect(obtenerSesion().usuario.rol).toBe('CLIENTE')
    expect(sessionStorage.getItem('milsabores_token')).toBe('jwt-prueba')
    cerrarSesion()
    sessionStorage.removeItem('milsabores_sesion')
    expect(obtenerToken()).toBeNull()
    expect(obtenerSesion().usuario).toBeNull()
  })

  it('muestra un error comprensible para credenciales incorrectas', async () => {
    spyOn(api, 'post').and.rejectWith({ response: { status: 401 } })
    await expectAsync(iniciarSesion(perfil.email, 'incorrecta')).toBeRejectedWithError('Correo o contraseña incorrectos.')
    expect(obtenerSesion().usuario).toBeNull()
  })

  it('envía fecha y datos limpios en el registro y excluye el rol', async () => {
    const post = spyOn(api, 'post').and.resolveTo({ data: { token: 'nuevo' } })
    spyOn(api, 'get').and.resolveTo({ data: perfil })
    const datos = { nombre: ' Eva ', apellidos: ' Prueba ', email: ' EVA@GMAIL.COM ',
      run: '123456785', password: 'cualquiera', direccion: ' Calle 10 ', fechaNacimiento: '1998-03-02', rol: 'ADMIN' }
    expect(await registrarse(datos)).toEqual(perfil)
    expect(post).toHaveBeenCalledWith('/auth/registro', {
      nombre: 'Eva', apellidos: 'Prueba', email: perfil.email, run: datos.run,
      password: datos.password, direccion: 'Calle 10', fechaNacimiento: '1998-03-02',
    })
  })

  it('conserva el detalle de validación enviado por el servidor', async () => {
    spyOn(api, 'post').and.rejectWith({ response: { status: 400, data: {
      mensaje: 'Revisa los datos marcados', campos: { run: 'Dígito incorrecto' },
    } } })
    try {
      await registrarse({ nombre: 'Eva', apellidos: 'Prueba', email: perfil.email, password: 'cualquiera',
        run: '123456784', direccion: 'Calle 10', fechaNacimiento: '1998-03-02' })
      fail('Se esperaba un error de registro')
    } catch (error) {
      expect(error.campos.run).toBe('Dígito incorrecto')
      expect(error.message).toBe('Revisa los datos marcados')
    }
  })

  it('adjunta Bearer a la sesión y la invalida si la API devuelve 401', async () => {
    const autorizaciones = []
    api.defaults.adapter = async config => {
      autorizaciones.push(config.headers.get('Authorization'))
      if (config.url === '/auth/login') return { data: { token: 'vence' }, config }
      if (config.url === '/auth/me') return { data: perfil, config }
      throw { config, response: { status: 401 } }
    }
    await iniciarSesion(perfil.email, 'cualquiera')
    await expectAsync(Ordenes.listarMisCompras()).toBeRejected()
    expect(autorizaciones).toEqual([undefined, 'Bearer vence', 'Bearer vence'])
    expect(obtenerSesion().estado).toBe('invalida')
    expect(obtenerToken()).toBeNull()
  })

  it('limpia el almacenamiento antiguo sin afectar al carrito', () => {
    localStorage.setItem('milsabores_usuarios', '[]')
    localStorage.setItem('carrito-mil-sabores', '[]')
    limpiarUsuariosAnteriores()
    expect(localStorage.getItem('milsabores_usuarios')).toBeNull()
    expect(localStorage.getItem('carrito-mil-sabores')).toBe('[]')
    localStorage.removeItem('carrito-mil-sabores')
  })

  it('valida el dígito del RUN y rechaza formatos erróneos', () => {
    expect(validarRun('123456785')).toBeTrue()
    expect(validarRun('123456784')).toBeFalse()
    expect(validarRun('12.345.678-5')).toBeFalse()
    expect(validarRun()).toBeFalse()
  })

  it('usa el CRUD remoto de productos, incluido el precio actualizado', async () => {
    const get = spyOn(api, 'get').and.resolveTo({ data: { id: 'torta', precio: 12000 } })
    const post = spyOn(api, 'post').and.resolveTo({ data: { id: 'torta' } })
    const put = spyOn(api, 'put').and.resolveTo({ data: { precio: 12500 } })
    const borrar = spyOn(api, 'delete').and.resolveTo({})
    expect(await Productos.listarProductos()).toEqual({ id: 'torta', precio: 12000 })
    expect(await Productos.obtenerProducto('torta')).toEqual({ id: 'torta', precio: 12000 })
    await Productos.crearProducto({ nombre: 'Torta' })
    expect(await Productos.actualizarProducto('torta', { precio: 12500 })).toEqual({ precio: 12500 })
    await Productos.eliminarProducto('torta')
    expect(get).toHaveBeenCalledWith('/productos/torta')
    expect(post).toHaveBeenCalledWith('/productos', { nombre: 'Torta' })
    expect(put).toHaveBeenCalledWith('/productos/torta', { precio: 12500 })
    expect(borrar).toHaveBeenCalledWith('/productos/torta')
  })

  it('propaga el rechazo del servidor al actualizar precio', async () => {
    spyOn(api, 'put').and.rejectWith(new Error('Precio inválido'))
    await expectAsync(Productos.actualizarProducto('torta', { precio: -1000 })).toBeRejectedWithError('Precio inválido')
  })

  it('usa el CRUD remoto de usuarios y propaga duplicados', async () => {
    const get = spyOn(api, 'get').and.resolveTo({ data: [perfil] })
    const post = spyOn(api, 'post').and.rejectWith(new Error('Correo duplicado'))
    const put = spyOn(api, 'put').and.resolveTo({ data: perfil })
    const borrar = spyOn(api, 'delete').and.resolveTo({})
    expect(await Usuarios.listarUsuarios()).toEqual([perfil])
    await expectAsync(Usuarios.crearUsuario(perfil)).toBeRejectedWithError('Correo duplicado')
    await Usuarios.actualizarUsuario(9, perfil)
    await Usuarios.eliminarUsuario(9)
    expect(get).toHaveBeenCalledWith('/usuarios')
    expect(post).toHaveBeenCalledWith('/usuarios', perfil)
    expect(put).toHaveBeenCalledWith('/usuarios/9', perfil)
    expect(borrar).toHaveBeenCalledWith('/usuarios/9')
  })

  it('consulta importes y conserva el resultado del pago del backend', async () => {
    const items = [{ productoId: 'torta', cantidad: 2 }]
    const resultado = { total: 20000, subtotal: 24000, descuento: 4000, estadoPago: 'RECHAZADO' }
    const post = spyOn(api, 'post').and.resolveTo({ data: resultado })
    expect(await Ordenes.cotizarOrden(items)).toEqual(resultado)
    const pedido = { direccion: 'Calle 10', claveSolicitud: 'clave', pagoSimulado: 'RECHAZADO', items }
    expect(await Ordenes.enviarOrden(pedido)).toEqual(resultado)
    expect(post).toHaveBeenCalledWith('/ordenes/cotizacion', { items })
    expect(post).toHaveBeenCalledWith('/ordenes', pedido)
  })

  it('distingue historial propio de listado administrativo y envía cambios de estado', async () => {
    const orden = { id: 'orden-1', estado: 'EN_PREPARACION' }
    const get = spyOn(api, 'get').and.resolveTo({ data: orden })
    const patch = spyOn(api, 'patch').and.resolveTo({ data: orden })
    await Ordenes.listarOrdenes()
    await Ordenes.obtenerOrden(orden.id)
    await Ordenes.listarMisCompras()
    await Ordenes.obtenerMiCompra(orden.id)
    await Ordenes.recuperarIntento('clave')
    expect(get.calls.allArgs()).toEqual([
      ['/ordenes'], ['/ordenes/orden-1'], ['/ordenes/mis-compras'],
      ['/ordenes/mis-compras/orden-1'], ['/ordenes/mis-compras/solicitudes/clave'],
    ])
    expect(await Ordenes.cambiarEstadoOrden(orden.id, orden.estado)).toEqual(orden)
    expect(patch).toHaveBeenCalledWith('/ordenes/orden-1/estado', { estado: 'EN_PREPARACION' })
  })

  it('permite reintentar un intento no registrado y propaga otros errores', async () => {
    const get = spyOn(api, 'get').and.rejectWith({ response: { status: 404 } })
    expect(await Ordenes.recuperarIntento('clave')).toBeNull()
    get.and.rejectWith(new Error('Sin conexión'))
    await expectAsync(Ordenes.recuperarIntento('clave')).toBeRejectedWithError('Sin conexión')
  })
})
