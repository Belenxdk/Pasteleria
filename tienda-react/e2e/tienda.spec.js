import { test, expect } from '@playwright/test'
import { verificarVista } from './fixtures.js'

test('La ficha respeta el stock restante al editar, agregar y recargar', async ({ page, request }) => {
  const ruta = '/productos/torta-chocolate'
  const respuesta = await request.get(process.env.EFT_API_URL + ruta)
  expect(respuesta.ok()).toBeTruthy()
  const { stock } = await respuesta.json()
  expect(stock).toBeGreaterThan(2)
  await page.goto(ruta)
  const cantidad = page.getByLabel('Cantidad', { exact: true })
  const agregar = page.locator('.ficha').getByRole('button', { name: 'Agregar al carrito' })
  const aumentar = page.getByLabel('Aumentar cantidad')
  const disminuir = page.getByLabel('Disminuir cantidad')
  await expect(disminuir).toBeDisabled()
  await cantidad.fill('')
  await expect(cantidad).toHaveValue('')
  await expect(agregar).toBeDisabled()
  await cantidad.pressSequentially('2')
  await expect(cantidad).toHaveValue('2')
  await aumentar.click()
  await expect(cantidad).toHaveValue('3')
  await disminuir.click()
  await agregar.click()
  await expect(page.getByText('En tu carrito: 2')).toBeVisible()
  await page.reload()
  await expect(page.getByText('En tu carrito: 2')).toBeVisible()
  for (const valor of ['-1', '0', '1.5', '1e1', String(stock - 1)]) {
    await cantidad.fill(valor)
    await expect(agregar).toBeDisabled()
  }
  await cantidad.fill(String(stock - 2))
  await expect(aumentar).toBeDisabled()
  await agregar.click()
  await expect(cantidad).toBeDisabled()
  await expect(agregar).toBeDisabled()
  await expect(page.getByText('En tu carrito: ' + stock)).toBeVisible()
})

test('Las fotos de detalle conservan su proporción y los relacionados abren otra ficha', async ({ page, request }) => {
  const respuesta = await request.get(process.env.EFT_API_URL + '/productos')
  const productos = await respuesta.json()
  expect(productos.length).toBeGreaterThan(1)
  for (const { id, nombre } of productos) {
    await page.goto('/productos/' + id)
    const foto = page.locator('.detalle-imagen')
    await expect(foto).toHaveAttribute('alt', nombre)
    for (const width of [1440, 360]) {
      await page.setViewportSize({ width, height: 800 })
      await verificarVista(page)
      const diferencia = await foto.evaluate(async img => {
        await img.decode()
        const caja = img.getBoundingClientRect()
        return Math.abs(caja.width - caja.height * img.naturalWidth / img.naturalHeight)
      })
      expect(diferencia, nombre).toBeLessThan(1)
    }
  }
  const enlace = page.locator('.productos-destacados .foto-producto').first()
  const destino = await enlace.getAttribute('href')
  expect(destino).not.toBe(new URL(page.url()).pathname)
  const nombre = await enlace.locator('img').getAttribute('alt')
  await enlace.click()
  await expect(page).toHaveURL(destino)
  await expect(page.locator('h1')).toHaveText(nombre)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('Flechas, indicadores, gesto táctil y preferencia de movimiento en la portada', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const puntos = page.locator('.portada .puntos button')
  const pista = page.locator('.portada .pista')
  await page.getByLabel('Siguiente en Portada').click()
  await expect(puntos.nth(1)).toHaveAttribute('aria-current', 'true')
  await puntos.first().click()
  await expect.poll(() => pista.evaluate(el => el.scrollLeft)).toBe(0)
  const sesion = await page.context().newCDPSession(page)
  for (let x = 340; x >= 40; x -= 15) {
    await sesion.send('Input.dispatchTouchEvent', {
      type: x === 340 ? 'touchStart' : 'touchMove', touchPoints: [{ x, y: 200 }],
    })
  }
  await sesion.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(puntos.first()).not.toHaveAttribute('aria-current', 'true')
  const foto = page.locator('.foto-portada img').first()
  const desplazamiento = () => foto.evaluate(img => {
    const transform = getComputedStyle(img).transform
    return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42
  })
  await page.evaluate(() => window.scrollTo({ top: 270, behavior: 'instant' }))
  await expect.poll(desplazamiento).toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(desplazamiento).toBe(0)
  await expect(pista).toHaveCSS('scroll-behavior', 'auto')
  await page.getByLabel('Siguiente en Nuestros favoritos').click()
  const favoritos = page.getByRole('region', { name: 'Nuestros favoritos' })
  await expect(favoritos.locator('.puntos button').nth(1)).toHaveAttribute('aria-current', 'true')
  await verificarVista(page)
})

test('El menú móvil se cierra al navegar y el carrito sigue accesible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const barra = page.getByRole('navigation', { name: 'Navegación principal' })
  const boton = barra.getByRole('button', { name: 'Abrir o cerrar menú' })
  await boton.click()
  await expect(boton).toHaveAttribute('aria-expanded', 'true')
  await barra.getByRole('link', { name: 'Productos', exact: true }).click()
  await expect(page).toHaveURL('/productos')
  await expect(boton).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#menu-principal')).toBeHidden()
  await barra.getByRole('link', { name: /Carrito,/ }).click()
  await expect(page).toHaveURL('/carrito')
  await verificarVista(page)
})
