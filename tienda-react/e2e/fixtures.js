import { expect } from '@playwright/test'

export async function ingresar(page, rol) {
  await page.goto('/login')
  await page.getByLabel('Correo electrónico').fill(`${rol.toLowerCase()}@milsabores.cl`)
  await page.getByLabel('Contraseña').fill(process.env[`EFT_TEST_${rol}`])
  await page.getByRole('button', { name: 'Ingresar' }).click()
  await expect(page).toHaveURL(rol === 'CLIENTE' ? /\/$/ : /\/admin$/)
}

export async function apiLogin(request, rol) {
  const respuesta = await request.post(`${process.env.EFT_API_URL}/auth/login`, {
    data: { email: `${rol.toLowerCase()}@milsabores.cl`, password: process.env[`EFT_TEST_${rol}`] },
  })
  expect(respuesta.status()).toBe(200)
  return (await respuesta.json()).token
}

export async function verificarVista(page) {
  await expect(page.locator('main'), page.url()).toHaveCount(1)
  await expect(page.locator('main h1')).toHaveCount(1)
  await expect(page.locator('main h1')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
  ), { message: `Desborde en ${page.url()} a ${page.viewportSize().width}px` }).toBeLessThanOrEqual(1)
}
