# Frontend · Pastelería Mil Sabores

React, Vite, React Bootstrap y React Router. Se conecta a la API Spring Boot incluida en el repositorio.

## Desarrollo

1. Inicia el backend según el [README](../README.md) de la entrega.
2. Ejecuta `npm ci` en esta carpeta.
3. Ejecuta `npm run dev` y abre `http://localhost:5173`.

`.env.development` apunta a `http://localhost:8081/api/v1`. Define `VITE_API_URL` en `.env.local` si tu API usa otro puerto. `npm run build` genera el sitio en `dist/`. La configuración de producción apunta a `/api/v1` en el mismo origen.

## Funciones

El catálogo y el carrito mantienen la identidad visual original. El checkout cotiza con la API, pide la dirección y simula un pago aprobado o rechazado. Mis compras permite a cada cliente consultar su historial. El ingreso obtiene la identidad y el rol actual con `GET /auth/me`. El vendedor puede consultar productos y órdenes. El administrador gestiona usuarios, catálogo y estados de las órdenes. El registro valida región y comuna. La fecha de nacimiento es opcional. El administrador consulta el stock crítico y los mensajes de contacto. El checkout ofrece la dirección registrada o una alternativa.

## Pruebas

- `npm test` ejecuta Jasmine, Karma y Testing Library. Para especificar Chrome o Edge, usa `CHROME_BIN`.
- `npm run informe:cobertura` genera el informe HTML a partir del resultado de Istanbul.
- `npm run test:e2e` ejecuta Playwright contra Vite y el JAR de la API en H2. Compila primero el backend con `mvnw.cmd -B package` e instala Chromium con `npx playwright install chromium`.
- Consulta el [documento de cobertura](docs/Informe_testing_Pasteleria.md).
