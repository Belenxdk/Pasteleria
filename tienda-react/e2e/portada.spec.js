import { test, expect } from '@playwright/test'
import { ingresar, verificarVista } from './fixtures.js'

// Se demora la respuesta real sin cambiar el catálogo ni sustituir imágenes.
function pausar(page, ruta) {
  let liberar
  const espera = new Promise(resolve => { liberar = resolve })
  return page.route(ruta, async peticion => {
    await espera
    await peticion.continue()
  }).then(() => liberar)
}

test('El parallax acompaña el scroll y mantiene cubiertas las fotos de Inicio y Nosotros', async ({ page }) => {
  const medir = foto => foto.evaluate(img => {
    const marco = img.parentElement.getBoundingClientRect()
    const rect = img.getBoundingClientRect()
    return {
      y: new DOMMatrixReadOnly(getComputedStyle(img).transform).m42,
      cubierta: rect.top <= marco.top + .5 && rect.bottom >= marco.bottom - .5,
    }
  })
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    for (const [ruta, selector] of [['/', '.banner:not([inert]) img'], ['/nosotros', '.nosotros-panorama img']]) {
      await page.goto(ruta)
      const foto = page.locator(selector)
      await expect(foto).toBeVisible()
      await page.evaluate(() => scrollTo({ top: 100, behavior: 'instant' }))
      await expect.poll(async () => (await medir(foto)).y).toBeGreaterThan(width === 390 ? 16 : 25)
      expect((await medir(foto)).cubierta).toBe(true)
    }
    const interior = page.locator('.proposito-foto img')
    await interior.evaluate(img => img.parentElement.scrollIntoView({ block: 'end', behavior: 'instant' }))
    await expect.poll(async () => (await medir(interior)).y).toBeLessThan(-15)
    expect((await medir(interior)).cubierta).toBe(true)
    await interior.evaluate(img => img.parentElement.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await expect.poll(async () => (await medir(interior)).y).toBeGreaterThan(15)
    expect((await medir(interior)).cubierta).toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(() => medir(interior)).toEqual({ y: 0, cubierta: true })
  }
})

test('Con caché fría la portada reserva el espacio y espera la foto correcta', async ({ page, request }) => {
  const sesion = await page.context().newCDPSession(page)
  await sesion.send('Network.enable')
  await sesion.send('Network.setCacheDisabled', { cacheDisabled: true })
  const respuesta = await request.get(process.env.EFT_API_URL + '/productos/torta-chocolate')
  expect(respuesta.ok()).toBeTruthy()
  const producto = await respuesta.json()
  const catalogo = await pausar(page, '**/api/v1/productos')
  const foto = await pausar(page, '**' + producto.imagen)
  const portada = page.locator('.portada')
  const activa = portada.locator('.banner:not([inert])')
  const puntos = portada.locator('.puntos button')
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(portada).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const alto = (await portada.boundingBox()).height
    await expect(portada.locator('img')).toHaveCount(0)
    catalogo()
    await expect(activa.locator('img')).toHaveAttribute('src', producto.imagen)
    await expect(activa.locator('img')).toBeHidden()
    await expect(activa.locator('.etiqueta-portada')).toHaveCount(0)
    await expect(puntos).toHaveCount(0)
    foto()
    await expect(activa.locator('img')).toBeVisible()
    await expect(activa.locator('.etiqueta-portada')).toContainText(producto.nombre)
    await expect(puntos.first()).toHaveAttribute('aria-current', 'true')
    expect(Math.abs((await portada.boundingBox()).height - alto)).toBeLessThan(1)
  } finally {
    catalogo()
    foto()
  }

  for (let i = 0; i < 3; i++) {
    await page.getByLabel('Siguiente en Portada').click()
    await expect(puntos.nth(1)).toHaveAttribute('aria-current', 'true')
    const titulo = await activa.getByRole('heading').innerText()
    await expect(activa.locator('.etiqueta-portada')).toContainText(titulo)
    await activa.getByText('Ver producto', { exact: true }).click()
    await expect(page.locator('.ficha h1')).toHaveText(titulo)
    await page.locator('.encabezado .logo').click()
    await expect(activa.locator('img')).toBeVisible()
    await expect(activa.locator('img')).toHaveAttribute('src', producto.imagen)
    await expect(puntos.first()).toHaveAttribute('aria-current', 'true')
  }
})

test('La postal admite teclado, respeta movimiento reducido y no cubre el botón principal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const sello = page.getByRole('button', { name: 'Nuestra historia' })
  const panel = page.locator('#historia-panel')
  const postal = page.locator('.postal')
  await expect(page.locator('.portada [aria-current]')).toBeVisible()
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(sello).toHaveAttribute('aria-expanded', 'false')
    expect(await page.locator('.historia').evaluate(n => n.getBoundingClientRect().right))
      .toBe(await page.evaluate(() => document.documentElement.clientWidth))
    await sello.focus()
    await page.keyboard.press('Enter')
    await expect(panel).toBeVisible()
    await expect(panel).toHaveCSS('transition-duration', '0s')
    await expect(postal).toHaveCSS('animation-name', 'none')
    const caja = await postal.boundingBox()
    const boton = await page.locator('.portada').getByText('Ver productos', { exact: true }).boundingBox()
    const barra = await page.locator('.encabezado').boundingBox()
    expect(caja.x).toBeGreaterThanOrEqual(0)
    expect(caja.x + caja.width).toBeLessThanOrEqual(width)
    expect(caja.y).toBeGreaterThanOrEqual(barra.y + barra.height)
    expect(caja.x > boton.x + boton.width || caja.y + caja.height < boton.y).toBeTruthy()
    await verificarVista(page)
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(sello).toBeFocused()
  }
})

test('Desde el pie se vuelve arriba y se abre el menú según el rol', async ({ page }) => {
  const pie = page.locator('.pie')
  await page.goto('/productos')
  await expect(pie).toContainText('© ' + new Date().getFullYear())
  await expect(pie.getByText('Iniciar sesión')).toHaveAttribute('href', '/login')
  await pie.getByRole('button', { name: 'Volver arriba' }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(page.locator('.encabezado .logo')).toBeFocused()
  for (const rol of ['CLIENTE', 'ADMIN', 'VENDEDOR']) {
    await ingresar(page, rol)
    if (rol !== 'CLIENTE') await page.getByText('Volver a la tienda').click()
    await expect(pie.getByText('Mis compras')).toHaveCount(rol === 'VENDEDOR' ? 0 : 1)
    await pie.getByText('Mi perfil').click()
    const perfil = page.locator('.perfil .dropdown-menu')
    await expect(perfil).toBeVisible()
    await expect(perfil).toContainText(rol.toLowerCase() + '@milsabores.cl')
    await perfil.getByText('Cerrar sesión').click()
    await expect(pie.getByText('Iniciar sesión')).toBeVisible()
  }
})
