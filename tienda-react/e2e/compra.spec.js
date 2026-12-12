import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { apiLogin, ingresar, verificarVista } from './fixtures.js'

const api = process.env.EFT_API_URL
const evidencias = process.env.EFT_EVIDENCIAS
const producto = 'brownies'

async function captura(page, nombre) {
  if (evidencias) await page.screenshot({ path: `${evidencias}/${nombre}.png`, fullPage: true })
}

test('Compra real en navegador, rechazo, historial propio y cambio de estado', async ({ page, browser, request }) => {
  const sku = async () => (await request.get(`${api}/productos/${producto}`)).json()
  const original = await sku()
  const tokenAdmin = await apiLogin(request, 'ADMIN')
  const oferta = await request.put(`${api}/productos/${producto}`, {
    headers: { Authorization: `Bearer ${tokenAdmin}` },
    data: { ...original, precioAnterior: original.precio + 1500 },
  })
  expect(oferta.status()).toBe(200)
  const inicial = await sku()
  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto(`/productos/${producto}`)
  await page.getByRole('button', { name: 'Agregar al carrito' }).click()
  await page.goto('/checkout')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByLabel('Correo electrónico').fill('cliente@milsabores.cl')
  await page.getByLabel('Contraseña').fill(process.env.EFT_TEST_CLIENTE)
  await page.getByRole('button', { name: 'Ingresar' }).click()
  await expect(page).toHaveURL(/\/checkout$/)
  const direccion = page.getByLabel('Dirección de entrega')
  await direccion.fill('Av. Dulce 25')
  await page.getByLabel('Región').selectOption({ label: 'Región Metropolitana de Santiago' })
  await page.getByLabel('Comuna').selectOption({ label: 'Santiago' })
  await captura(page, '01-checkout-movil')
  await page.getByLabel('Resultado del pago simulado').selectOption('RECHAZADO')
  await page.getByRole('button', { name: 'Confirmar compra' }).click()
  await expect(page.getByRole('heading', { name: 'Pago simulado rechazado' })).toBeVisible()
  expect((await sku()).stock).toBe(inicial.stock)
  await page.getByRole('button', { name: 'Volver al carrito' }).click()
  await expect(page.getByText(inicial.nombre, { exact: true })).toBeVisible()
  await page.goto('/checkout')
  await direccion.fill('Av. Dulce 25')
  await page.getByLabel('Región').selectOption({ label: 'Región Metropolitana de Santiago' })
  await page.getByLabel('Comuna').selectOption({ label: 'Santiago' })
  const res = page.waitForResponse(r => r.url() === `${api}/ordenes` && r.request().method() === 'POST')
  await page.getByRole('button', { name: 'Confirmar compra' }).click()
  const aprobada = await (await res).json()
  await expect(page.getByRole('heading', { name: '¡Compra realizada!' })).toBeVisible()
  expect(aprobada.estadoPago).toBe('APROBADO')
  expect(aprobada.descuento).toBe(1500)
  expect(aprobada.total).toBe(inicial.precio)
  expect((await sku()).stock).toBe(inicial.stock - 1)

  await page.goto('/mis-compras')
  await expect(page.getByText('Intento sin cargo')).toBeVisible()
  const enlaceDetalle = page.getByRole('link', { name: `Ver detalle de la orden ${aprobada.id.slice(0, 8)}` })
  await expect(enlaceDetalle).toBeVisible()
  await expect(page.locator('.rechazado .seguimiento')).toHaveCount(0)
  await expect(page.locator('.seguimiento [aria-current="step"]').first()).toHaveText('Pendiente')
  await captura(page, '02-historial-movil')
  await enlaceDetalle.click()
  await expect(page.getByRole('heading', { name: 'Detalle de mi compra' })).toBeVisible()
  await expect(page.getByText('#' + aprobada.id.slice(0, 8))).toBeVisible()
  await expect(page.getByText('Av. Dulce 25, Santiago')).toBeVisible()
  await verificarVista(page)

  const contexto = await browser.newContext({ baseURL: page.url(), viewport: { width: 1440, height: 900 } })
  const panel = await contexto.newPage()
  try {
    await ingresar(panel, 'ADMIN')
    await panel.goto('/admin/ordenes')
    await panel.getByRole('row').filter({ hasText: aprobada.id.slice(0, 8) }).getByRole('button', { name: 'Ver detalle' }).click()
    await panel.getByRole('button', { name: 'Cambiar a en preparación' }).click()
    await expect(panel.getByRole('status')).toHaveText('Estado actualizado.')
    await captura(panel, '03-orden-administrador')
  } finally {
    await contexto.close()
  }
  await page.reload()
  await expect(page.locator('.seguimiento [aria-current="step"]')).toHaveText('En preparación')
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: /Copiar UUID/ }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(aprobada.id)
  await page.setViewportSize({ width: 1280, height: 850 })
  await captura(page, 'detalle-pedido')
})

test('Modificar sessionStorage no habilita administración y un JWT inválido cierra la sesión', async ({ page }) => {
  await ingresar(page, 'CLIENTE')
  await page.evaluate(() => {
    const token = sessionStorage.getItem('milsabores_token')
    sessionStorage.setItem('milsabores_sesion', JSON.stringify({ token, rol: 'ADMIN' }))
    localStorage.setItem('milsabores_usuarios', '[]')
  })
  await page.goto('/admin/usuarios')
  await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible()
  await expect(page.getByText('Administración de usuarios')).toHaveCount(0)
  const respaldoBorrado = await page.evaluate(() => localStorage.getItem('milsabores_usuarios'))
  expect(respaldoBorrado).toBeNull()
  const respuesta = await page.evaluate(async (url) => {
    const token = sessionStorage.getItem('milsabores_token')
    return (await fetch(url, { headers: { Authorization: `Bearer ${token}` } })).status
  }, `${api}/usuarios`)
  expect(respuesta).toBe(403)
  await captura(page, '04-acceso-denegado')

  await page.evaluate(() => sessionStorage.setItem('milsabores_token', 'firma.invalida.token'))
  await page.goto('/mis-compras')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText(/La sesión venció/)).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('milsabores_token'))).toBeNull()
})

test('Vendedor puede leer órdenes y productos y no puede escribir', async ({ page, request }) => {
  await ingresar(page, 'VENDEDOR')
  await page.goto('/admin/productos')
  await expect(page.getByRole('heading', { name: 'Productos', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Editar' })).toHaveCount(0)
  await expect(page.getByText('Agregar producto', { exact: true })).toHaveCount(0)
  await captura(page, '05-vendedor-solo-lectura')
  const token = await apiLogin(request, 'VENDEDOR')
  const intento = await request.delete(`${api}/productos/torta-chocolate`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  expect(intento.status()).toBe(403)
})

test('Registro muestra el RUN inválido y verifica la sesión de una cuenta nueva', async ({ page }) => {
  await page.goto('/registro')
  const datos = [
    ['RUN sin puntos ni guion', '137654320'], ['Nombre', 'Eva'], ['Apellidos', 'Prueba'],
    ['Fecha de nacimiento', '1995-03-25'], ['Correo electrónico', `eft-${randomUUID()}@gmail.com`],
    ['Dirección', 'Calle Dulce 25'],
  ]
  for (const [campo, valor] of datos) await page.getByLabel(campo, { exact: true }).fill(valor)
  await page.getByLabel('Región').selectOption({ label: 'Valparaíso' })
  await page.getByLabel('Comuna').selectOption({ label: 'Valparaíso' })
  await page.getByLabel('Región').selectOption({ label: 'Región Metropolitana de Santiago' })
  await expect(page.getByLabel('Comuna')).toHaveValue('')
  await page.getByLabel('Comuna').selectOption({ label: 'Santiago' })
  const clave = randomUUID().slice(0, 10)
  await page.getByLabel('Contraseña (mínimo 6 caracteres)', { exact: true }).fill(clave)
  await page.getByLabel('Confirmar contraseña', { exact: true }).fill(clave)
  await page.getByRole('button', { name: 'Registrarme' }).click()
  await expect(page.getByText(/Ingresa un RUN válido/)).toBeVisible()
  await captura(page, '06-registro-validacion')
  // Se calcula un RUN de prueba válido sin depender de datos de personas.
  const cuerpo = '13765432'
  const suma = [...cuerpo].reverse().reduce((n, d, i) => n + Number(d) * (2 + i % 6), 0)
  const dv = 11 - suma % 11
  await page.getByLabel('RUN sin puntos ni guion').fill(cuerpo + (dv === 11 ? '0' : dv === 10 ? 'K' : dv))
  await page.getByRole('button', { name: 'Registrarme' }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/mis-compras')
  await expect(page.getByText('Aún no tienes compras.', { exact: false })).toBeVisible()
  await page.goto('/productos/brownies')
  await page.getByRole('button', { name: 'Agregar al carrito' }).click()
  await page.goto('/checkout')
  await expect(page.getByRole('radio', { name: 'Mi dirección' })).toBeChecked()
  await expect(page.locator('.entrega address')).toContainText('Calle Dulce 25')
  await captura(page, 'checkout-perfil')
  await expect(page.getByLabel('Dirección de entrega')).toHaveCount(0)
  await page.getByLabel('Departamento (opcional)').fill('42')
  await page.getByRole('radio', { name: 'Otra dirección' }).check()
  await expect(page.getByLabel('Departamento (opcional)')).toHaveValue('')
  await page.getByRole('radio', { name: 'Mi dirección' }).check()
  await expect(page.getByLabel('Departamento (opcional)')).toHaveValue('42')
  await page.getByRole('radio', { name: 'Otra dirección' }).check()
  await expect(page.getByLabel('Dirección de entrega')).toHaveValue('')
})

test('Swagger permite login, autorizar un Bearer y simular una compra', async ({ page }) => {
  await page.goto(api.replace('/api/v1', '/swagger-ui/index.html'))
  async function ejecutar(summary, ruta, solicitud, codigo) {
    const operacion = page.locator('.opblock').filter({ has: page.getByText(summary, { exact: true }) })
    await operacion.locator('.opblock-summary-control').click()
    await operacion.getByRole('button', { name: 'Try it out' }).click()
    await operacion.locator('textarea').first().fill(JSON.stringify(solicitud))
    const respuesta = page.waitForResponse(r => r.url() === api + ruta && r.request().method() === 'POST')
    await operacion.getByRole('button', { name: 'Execute' }).click()
    const resultado = await respuesta
    expect(resultado.status()).toBe(codigo)
    await expect(operacion.locator('.live-responses-table')).toContainText(String(codigo))
    return { cuerpo: await resultado.json(), operacion }
  }
  const entrada = await ejecutar('Iniciar sesión', '/auth/login',
    { email: 'cliente@milsabores.cl', password: process.env.EFT_TEST_CLIENTE }, 200)
  await entrada.operacion.locator('.opblock-summary-control').click()
  await page.locator('.auth-wrapper').getByRole('button', { name: /Authorize/ }).click()
  const dialogo = page.locator('.dialog-ux')
  await dialogo.locator('input').fill(entrada.cuerpo.token)
  await dialogo.getByRole('button', { name: 'Apply credentials', exact: true }).click()
  await dialogo.getByRole('button', { name: /Close/ }).click()
  const resultado = await ejecutar('Simular pago y registrar la orden', '/ordenes', {
    direccion: 'Calle Dulce 30', items: [{ productoId: 'macarons', cantidad: 1 }],
    pagoSimulado: 'APROBADO', claveSolicitud: randomUUID(),
  }, 201)
  expect(resultado.cuerpo.estadoPago).toBe('APROBADO')
  // Captura la respuesta HTTP sin incluir la petición con sus credenciales.
  if (evidencias) {
    await resultado.operacion.locator('.live-responses-table').screenshot({
      path: evidencias + '/07-swagger-compra.png',
    })
  }
})

test('Catálogo completo, alerta en el umbral y consulta administrativa del contacto', async ({ page, request }) => {
  const errores = []
  page.on('console', msg => { if (msg.type() === 'error') errores.push(msg.text()) })
  page.on('pageerror', error => errores.push(error.message))
  const lista = await (await request.get(api + '/productos')).json()
  await page.goto('/productos')
  const imagenes = page.locator('.imagen-producto')
  await expect(imagenes).toHaveCount(lista.length)
  expect(lista.length).toBeGreaterThan(0)
  await imagenes.evaluateAll(imgs => Promise.all(imgs.map(i => i.decode())))
  await page.goto('/contacto')
  await page.getByLabel('Nombre completo').fill('Cliente de prueba')
  await page.getByLabel('Mensaje', { exact: true }).fill('Consulta sobre tortas individuales')
  await page.getByRole('button', { name: 'Enviar mensaje' }).click()
  await expect(page.getByText(/Gracias/)).toBeVisible()
  await ingresar(page, 'ADMIN')
  await page.getByRole('link', { name: 'Mensajes de contacto' }).click()
  await expect(page.getByText('Consulta sobre tortas individuales')).toBeVisible()
  await captura(page, '08-contacto')
  const p = lista.find(item => item.id === 'torta-chocolate')
  const token = await apiLogin(request, 'ADMIN')
  const r = await request.put(api + '/productos/' + p.id, {
    headers: { Authorization: 'Bearer ' + token }, data: { ...p, stockCritico: p.stock },
  })
  expect(r.status()).toBe(200)
  await page.goto('/admin')
  await expect(page.getByRole('alert')).toContainText(p.nombre)
  await captura(page, '09-stock')
  expect(errores).toEqual([])
})

test('El cliente puede adquirir una unidad gratuita con imagen predeterminada', async ({ request }) => {
  const admin = await apiLogin(request, 'ADMIN')
  const headers = { Authorization: 'Bearer ' + admin }
  const alta = await request.post(api + '/productos', { headers, data: {
    codigo: 'EFT-FREE', nombre: 'Muestra gratuita', categoria: 'Tortas', precio: 0, stock: 1,
  } })
  expect(alta.status()).toBe(201)
  const muestra = await alta.json()
  try {
    expect((await request.get(muestra.imagen)).ok()).toBeTruthy()
    const cliente = await apiLogin(request, 'CLIENTE')
    const pago = await request.post(api + '/ordenes', {
      headers: { Authorization: 'Bearer ' + cliente },
      data: { direccion: 'Calle 20', items: [{ productoId: muestra.id, cantidad: 1 }],
        totalEsperado: 0, pagoSimulado: 'APROBADO', claveSolicitud: randomUUID() },
    })
    expect(pago.status()).toBe(201)
    expect((await pago.json()).total).toBe(0)
    expect((await (await request.get(api + '/productos/' + muestra.id)).json()).stock).toBe(0)
  } finally {
    await request.delete(api + '/productos/' + muestra.id, { headers })
  }
})
