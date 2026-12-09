import { randomBytes } from 'node:crypto'
import { defineConfig } from '@playwright/test'

const puertoApi = process.env.EFT_API_PORT || '18081'
const puertoWeb = process.env.EFT_WEB_PORT || '15173'
const baseURL = `http://127.0.0.1:${puertoWeb}`
const api = `http://127.0.0.1:${puertoApi}/api/v1`

process.env.EFT_API_URL = api
for (const rol of ['ADMIN', 'VENDEDOR', 'CLIENTE']) {
  process.env[`EFT_TEST_${rol}`] ||= randomBytes(24).toString('hex')
}

export default defineConfig({
  testDir: './e2e',
  workers: 2,
  timeout: 90_000,
  outputDir: 'test-results',
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: [
    {
      command: 'node scripts/api-e2e.mjs',
      url: `${api}/productos`,
      timeout: 70_000,
      reuseExistingServer: false,
      env: {
        SERVER_PORT: puertoApi, SERVER_ADDRESS: '127.0.0.1',
        DB_URL: 'jdbc:h2:mem:pasteleria_e2e;MODE=MySQL;DB_CLOSE_DELAY=-1',
        DB_USER: 'sa', DB_PASSWORD: '', DB_DDL_AUTO: 'create-drop',
        CORS_ORIGINS: baseURL,
        JWT_SECRET: randomBytes(48).toString('base64'),
        PASTELERIA_ADMIN_PASSWORD: process.env.EFT_TEST_ADMIN,
        PASTELERIA_VENDEDOR_PASSWORD: process.env.EFT_TEST_VENDEDOR,
        PASTELERIA_CLIENTE_PASSWORD: process.env.EFT_TEST_CLIENTE,
      },
    },
    {
      command: `npm run dev -- --host 127.0.0.1 --port ${puertoWeb} --strictPort`,
      url: baseURL,
      reuseExistingServer: false,
      env: { VITE_API_URL: api },
    },
  ],
})
