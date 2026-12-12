import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { apiLogin, ingresar, verificarVista } from './fixtures.js'

test('La historia se abre solo por decisión del visitante y se puede cerrar de cinco formas', async ({ page }) => {
  await page.goto('/')
  const errores = []
  page.on('pageerror', error => errores.push(error.message))
  const boton = page.getByRole('button', { name: 'Nuestra historia' })
  const panel = page.locator('#historia-panel')
  await expect(panel).toBeHidden()
  for (const cerrar of [
    () => boton.click(),
    () => page.getByLabel('Cerrar historia').click(),
    () => page.keyboard.press('Escape'),
    () => page.mouse.click(10, 250),
    () => page.mouse.wheel(0, 300),
  ]) {
    await boton.click()
    await expect(panel).toHaveCSS('opacity', '1')
    await cerrar()
    await expect(panel).toBeHidden()
  }
  await boton.click()
  await panel.getByRole('link').click()
  await expect(page).toHaveURL('/nosotros')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nuestra Historia')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  expect(errores).toEqual([])
})

test('Nosotros permite recorrer la historia con teclado y continuar hacia productos o contacto', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/nosotros')
  await verificarVista(page)
  const main = page.getByRole('main')
  const foto = page.locator('.nosotros-panorama img')
  const transformacion = await foto.evaluate(el => getComputedStyle(el).transform)
  await main.getByRole('link', { name: 'Recorre nuestra historia' }).click()
  await expect(page.locator('#recorrido')).toBeFocused()
  await expect(page.locator('#recorrido')).toBeInViewport({ ratio: .6 })
  await expect(foto).toHaveCSS('transform', transformacion)
  await page.keyboard.press('Tab')
  await expect(main.getByRole('radio', { name: '1950' })).toBeFocused()
  const valores = main.getByRole('region', { name: 'Nuestros valores' })
  const posicion = await valores.evaluate(el => el.offsetTop)
  for (const etapa of ['En familia', 'Hoy']) {
    await page.keyboard.press('ArrowRight')
    await expect(main.getByRole('radio', { name: etapa })).toBeChecked()
    expect(await valores.evaluate(el => el.offsetTop)).toBe(posicion)
  }
  await main.getByRole('link', { name: 'Descubrir nuestros productos' }).click()
  await expect(page).toHaveURL('/productos')
  await page.goBack()
  await main.getByRole('link', { name: 'Contáctanos' }).click()
  await expect(page).toHaveURL('/contacto')
})

test('Búsqueda rápida, filtros combinados y favoritos persistentes', async ({ page, request }) => {
  // La base H2 recién iniciada no tiene ofertas. No depender del orden de compra.spec.js.
  const url = `${process.env.EFT_API_URL}/productos/cupcakes`
  const producto = await (await request.get(url)).json()
  const headers = { Authorization: `Bearer ${await apiLogin(request, 'ADMIN')}` }
  const actualizar = data => request.put(url, { headers, data })
  await expect(await actualizar({ ...producto, precioAnterior: producto.precio + 500 })).toBeOK()
  try {
    await comprobarFavoritos(page, producto.nombre)
  } finally {
    await expect(await actualizar(producto)).toBeOK()
  }
})

async function comprobarFavoritos(page, nombre) {
  await page.goto('/productos')
  const busqueda = page.getByLabel('Buscar productos')
  const tarjetas = page.locator('.tarjeta-producto')
  await busqueda.pressSequentially('azucar')
  await expect(busqueda).toHaveValue('azucar')
  await expect(tarjetas.first()).toContainText('Azúcar')
  await busqueda.fill('producto inexistente')
  await expect(page.getByText('Sin resultados')).toBeVisible()
  await page.getByText('Limpiar filtros').click()
  await page.getByLabel('En oferta').click()
  await expect(page.getByLabel('En oferta')).toBeChecked()
  await page.getByLabel('En stock').click()
  await expect(page.getByLabel('En stock')).toBeChecked()
  const oferta = tarjetas.filter({ hasText: nombre })
  await expect(oferta.locator('.sello')).toHaveText('Oferta')
  const favorito = oferta.locator('.favorito')
  await favorito.click()
  await page.reload()
  await expect(favorito).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('Menú de perfil').click()
  await page.locator('.perfil').getByText('Favoritos').click()
  await expect(tarjetas).toHaveCount(1)
  await expect(tarjetas.first()).toContainText(nombre)
  await favorito.click()
  await expect(page.getByText('Guarda aquí tus favoritos')).toBeVisible()
}

test('El perfil admite nombres largos, se cierra y respeta los roles', async ({ page, request }) => {
  const nombre = 'A'.repeat(50)
  const email = randomUUID() + '@gmail.com'
  const alta = await request.post(process.env.EFT_API_URL + '/auth/registro', { data: {
    nombre, email, password: randomUUID(), run: '123456785', apellidos: 'Prueba',
    region: 'Valparaíso', comuna: 'Valparaíso', direccion: 'Calle 30',
  } })
  expect(alta.ok()).toBeTruthy()
  await page.goto('/')
  await page.evaluate(token => sessionStorage.setItem('milsabores_token', token), (await alta.json()).token)
  const sesion = page.waitForResponse(res => res.url().endsWith('/auth/me'))
  await page.reload()
  expect((await sesion).ok()).toBeTruthy()
  const menu = page.locator('.perfil .dropdown-menu')
  const perfil = page.getByLabel('Menú de perfil')
  for (const width of [360,390,768,1024,1440,1920]) {
    await page.setViewportSize({ width, height: 900 })
    await perfil.click()
    await expect(menu.getByText(nombre)).toBeVisible()
    await expect(menu.getByText(email)).toBeVisible()
    await expect(menu.getByText('Administración')).toHaveCount(0)
    await expect(menu.getByText('Mis compras')).toBeVisible()
    await expect(menu.getByText('Contactar soporte')).toHaveAttribute('href', '/contacto')
    expect(await menu.evaluate(n => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1)
    await verificarVista(page)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  }
  await perfil.click()
  await page.mouse.click(5, 300)
  await expect(menu).toBeHidden()
  await perfil.click()
  await menu.getByText('Cerrar sesión').click()
  await perfil.click()
  await expect(menu.getByText('Iniciar sesión')).toBeVisible()
})

test('El vendedor no descarga usuarios ni mensajes y puede consultar el inventario en móvil', async ({ page }) => {
  const restringidas = []
  page.on('request', req => {
    if (/api\/v1\/(usuarios|contacto)/.test(req.url())) restringidas.push(req.url())
  })
  await page.setViewportSize({ width: 360, height: 820 })
  await ingresar(page, 'VENDEDOR')
  await expect(page.locator('.indicador').first()).toBeVisible()
  await expect(page.getByText('Ingresos aprobados')).toHaveCount(0)
  await expect(page.locator('.pie,.encabezado')).toHaveCount(0)
  await page.getByLabel('Abrir menú administrativo').click()
  const menu = page.getByRole('dialog')
  await expect(menu.getByText('Usuarios')).toHaveCount(0)
  await menu.getByText('Productos').click()
  await expect(menu).toHaveCount(0)
  await page.getByRole('searchbox').fill('torta-chocolate')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.getByText('Editar')).toHaveCount(0)
  expect(restringidas).toEqual([])
})

test('El pie no se adelanta durante una respuesta lenta y se respeta el movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/carrito')
    const pie = page.locator('.pie')
    await expect(pie).toBeVisible()
    const caja = await pie.boundingBox()
    expect(caja.y + caja.height).toBeGreaterThanOrEqual(899)
    let continuar
    const espera = new Promise(resolve => { continuar = resolve })
    await page.route('**/api/v1/productos', async ruta => { await espera; await ruta.continue() })
    await pie.getByText('Productos').click()
    await expect(page.locator('.carga')).toBeVisible()
    expect((await pie.boundingBox()).y).toBeGreaterThanOrEqual(900)
    continuar()
    await expect(page.locator('.tarjeta-producto').first()).toBeVisible()
    await expect(page.locator('main')).toHaveCSS('animation-name','none')
    await page.unroute('**/api/v1/productos')
  }
})
