import { test, expect } from '@playwright/test'
import { ingresar, verificarVista } from './fixtures.js'

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`Páginas públicas, compra, administración y vendedor a ${width}px`, async ({ page, browser }) => {
    const viewport = { width, height: 900 }
    await page.setViewportSize(viewport)
    const errores = []
    page.on('console', msg => { if (msg.type() === 'error') errores.push(msg.text()) })
    page.on('pageerror', error => errores.push(error.message))

    for (const ruta of ['/', '/productos', '/productos/torta-chocolate', '/ofertas', '/blog',
      '/blog/1', '/blog/no-existe', '/nosotros', '/contacto', '/login', '/registro', '/carrito', '/ruta-inexistente']) {
      await page.goto(ruta)
      await verificarVista(page)
    }
    await page.goto('/')
    if (width < 1200) {
      await page.getByRole('button', { name: 'Abrir o cerrar menú' }).click()
      await expect(page.getByRole('link', { name: 'Productos', exact: true }).first()).toBeVisible()
    }

    await ingresar(page, 'CLIENTE')
    await page.goto('/productos/torta-chocolate')
    await page.getByRole('button', { name: 'Agregar al carrito' }).click()
    await page.goto('/carrito')
    await expect(page.getByText('Torta de Chocolate', { exact: true })).toBeVisible()
    await verificarVista(page)
    await page.goto('/checkout')
    await expect(page.getByLabel('Dirección de entrega')).toBeVisible()
    await verificarVista(page)
    await page.goto('/mis-compras')
    await verificarVista(page)

    for (const rol of ['ADMIN', 'VENDEDOR']) {
      const contexto = await browser.newContext({ viewport, baseURL: page.url() })
      const panel = await contexto.newPage()
      panel.on('console', msg => { if (msg.type() === 'error') errores.push(msg.text()) })
      panel.on('pageerror', error => errores.push(error.message))
      try {
        await ingresar(panel, rol)
        await verificarVista(panel)
        for (const ruta of ['/admin/productos', '/admin/ordenes', '/admin/usuarios', '/admin/mensajes']) {
          await panel.goto(ruta)
          await verificarVista(panel)
          if (rol === 'VENDEDOR' && ['/admin/usuarios', '/admin/mensajes'].includes(ruta)) {
            await expect(panel.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible()
          }
        }
      } finally {
        await contexto.close()
      }
    }
    expect(errores).toEqual([])
  })
}
