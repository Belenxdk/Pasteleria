# Informe de pruebas · Examen transversal DSY1104

Pastelería Mil Sabores · Eduardo Aguirre Flores y Belén Conalef.

## Configuración

Jasmine, Karma, Testing Library e Istanbul ejecutan pruebas unitarias en navegador. Los dobles de Axios aíslan componentes, vistas y servicios. `src/tests/cobertura.spec.js` carga el punto de entrada para incluir módulos que podrían quedar fuera por falta de un caso directo. Las pruebas de integración usan Playwright con Vite, Spring Boot y H2 real, en puertos separados de la instalación local.

## Resultados

| Batería | Ejecución |
| --- | --- |
| Jasmine y Karma en Edge | 53 aprobadas. Registro, carrito, cotización, contacto, renovación de sesión, usuarios y paneles. |
| Playwright en Chromium | 13 aprobadas. Pagos, compra gratuita, historial, acceso por rol, imágenes, contacto, alertas y Swagger. |
| JUnit, Mockito y HTTP con H2 | 22 aprobadas. Incluye concurrencia, rollback, validaciones, revocación de JWT, permisos y órdenes históricas. |
| MariaDB local aislada | Migración de esquema anterior, perfil y contacto persistidos, lectura del importe decimal tras la compra, stock, rechazo, aprobación y reintento con el mismo UUID. |

## Cobertura medida

| Herramienta | Líneas | Ramas | Otras métricas |
| --- | --- | --- | --- |
| Istanbul | 717/799 (89,73 %) | 520/678 (76,69 %) | 816/931 sentencias y 228/251 funciones |
| JaCoCo | 572/609 (93,92 %) | 125/196 (63,78 %) | 3213/3479 instrucciones y 226/244 métodos |

El [desglose del frontend](Informe_cobertura_actualizado.html) procede de Karma. JaCoCo genera el detalle de Java en `target/site/jacoco/index.html`. La cobertura de ramas muestra que aún quedan caminos condicionales sin ejecutar. Playwright y la verificación de MariaDB se ejecutaron por separado y no se suman a estos porcentajes.

Playwright comprobó 360, 390, 768, 1024, 1440 y 1920 px. Las vistas comprobadas incluyen catálogo, detalle, blog, carrito, checkout, historial, login, registro y paneles de administración y vendedor.

## Reproducir

1. Compila el backend con `.\mvnw.cmd -B clean verify` desde `pasteleria-api/`.
2. Instala dependencias con `npm.cmd ci` desde `tienda-react/`.
3. Ejecuta `npm.cmd test`, luego `npm.cmd run informe:cobertura`. Configura `CHROME_BIN` con Chrome o Edge si Karma lo solicita.
4. Instala Chromium con `npx.cmd playwright install chromium`.
5. Con 8081 libre ejecuta `npm.cmd run test:e2e` en tienda-react. Revisa las capturas de la [carpeta de evidencias](../../docs/evidencias/).
