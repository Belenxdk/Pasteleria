# Informe de pruebas · Examen transversal DSY1104

Pastelería Mil Sabores · Eduardo Aguirre Flores y Belén Conalef.

## Configuración

Jasmine, Karma, Testing Library e Istanbul ejecutan pruebas unitarias en navegador. Los dobles de Axios aíslan componentes, vistas y servicios. `src/tests/cobertura.spec.js` carga el punto de entrada para incluir módulos que podrían quedar fuera por falta de un caso directo. Las pruebas de integración usan Playwright con Vite, Spring Boot y H2 real, en puertos separados de la instalación local.

## Resultados

| Batería | Ejecución |
| --- | --- |
| Jasmine y Karma | 50 aprobadas. 88,61 % de líneas y 73,34 % de ramas. |
| Playwright | 11 aprobadas. Compra aprobada y rechazada, carrito, historial, roles, sesión manipulada e inválida, registro y compra en Swagger. |
| JUnit, Mockito y API HTTP | 19 aprobadas. Rectificación de stock, validación, JWT, transiciones y datos históricos. |

Playwright comprobó 360, 390, 768, 1024, 1440 y 1920 px. Las vistas comprobadas incluyen catálogo, detalle, blog, carrito, checkout, historial, login, registro y paneles de administración y vendedor.

## Reproducir

1. Compila el backend con `.\mvnw.cmd -B clean verify` desde `pasteleria-api/`.
2. Instala dependencias con `npm.cmd ci` desde `tienda-react/`.
3. Ejecuta `npm.cmd test`, luego `npm.cmd run informe:cobertura`. Configura `CHROME_BIN` con Chrome o Edge si Karma lo solicita.
4. Instala Chromium con `npx.cmd playwright install chromium` y ejecuta `npm.cmd run test:e2e`.
5. Revisa las capturas de la [carpeta de evidencias](../../docs/evidencias/) y el [informe general](../../INFORME_CORRECCIONES_EFT.md).
