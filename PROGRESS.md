# Progreso EFT

- [x] Inventario de las tres aplicaciones. Árbol inicial limpio. Ramas remotas comprobadas con `git ls-remote`.
- [x] Creada `edu-correcciones-eft` desde `4cdf26a`. Los tres commits divergentes de las ramas antiguas se revisaron antes de elegir la base.
- [x] Fuentes de EP3 localizadas. El ZIP local incluye ERS, Anexos 2 y 3, manual y evidencias. Se confirmó el descuento por oferta con precio anterior. El umbral de edad, porcentajes, códigos, vigencia y acumulación del enunciado oficial siguen por confirmar.
- [x] Backend implementado y compilado. Pagos, cotización, bloqueo de stock, idempotencia, historial, transiciones, autenticación y fecha de nacimiento.
- [x] React conectado al backend para verificación de sesión, compra e historial. Eliminada la escritura del listado de cuentas locales.
- [x] JUnit y Jasmine completados. Playwright ejecutó las seis resoluciones, los roles, cambios de sesión y compra mediante Swagger.
- [x] Recuperado el formato de ERS, anexos y manual para los documentos EFT. Guía individual preparada en Markdown y HTML.
- [x] Confirmada la compatibilidad del bloqueo y la migración sobre MariaDB aislada. Capturas finales generadas, con un descuento de catálogo comprobado en Playwright.
- [x] Script de Windows verificado de punta a punta. Rama publicada y [PR #16 en borrador](https://github.com/Belenxdk/Pasteleria/pull/16).
- [x] Entrega preparada para exportar desde el commit final con `git archive --format=zip --output=Pasteleria_Mil_Sabores_EFT.zip HEAD`.
- [ ] Incorporar las promociones especiales cuando esté disponible el enunciado oficial con porcentajes, vigencia y acumulación.
