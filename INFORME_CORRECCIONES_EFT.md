# Informe de correcciones · Examen transversal DSY1104

**Pastelería Mil Sabores** · Equipo Eduardo Aguirre Flores y Belén Conalef

Rama `edu-correcciones-eft` · Base `4cdf26a`

## Correcciones y evidencia

| Observación EP3 | Solución implementada | Evidencia |
| --- | --- | --- |
| Orden pendiente sin resultado de pago | El backend registra APROBADO o RECHAZADO por separado. El rechazo conserva stock y carrito. El administrador puede avanzar el despacho. | `OrdenService.java`, `OrdenesAdmin.jsx`, capturas 01 y 03. |
| Dirección no requerida, riesgo de duplicado y stock | Dirección obligatoria, validación de líneas y stock, transacción con rollback y bloqueo de filas, UUID único por comprador y huella de reintento. | `PedidoRequest.java`, repositorios, pruebas HTTP sobre H2. |
| Cliente sin historial | Listado descendente, detalle propio y recuperación por UUID de solicitud. El servidor impone la propiedad con el ID autenticado. | `OrdenController.java`, `MisCompras.jsx`, captura 02. |
| Descuentos no aplicados | Se implementó el descuento de oferta confirmado por el ERS de EP3. El servidor calcula y conserva precio anterior implícito en el subtotal, descuento y precio vigente. | `DescuentoService.java`, pruebas unitarias, cotización, captura 01. |
| Rol manipulable desde sessionStorage | Axios conserva solo el JWT de sesión. `/auth/me` confirma identidad, expiración y rol de base de datos. La guarda espera esa confirmación. | `JwtFilter.java`, `SecurityConfig.java`, `RutaAdmin.jsx`, prueba Playwright y captura 04. |
| Registro sin nacimiento y error de RUN genérico | Fecha persistida, obligatoria al crear. Validación de RUN y fecha. El formulario asocia la respuesta del servidor al campo. BCrypt y compatibilidad con cuentas previas. | `RegistroRequest.java`, `UsuarioService.java`, `Registro.jsx`, captura 06. |
| Persistencia de claves de EP2 | Eliminado el código de cuentas locales y su precarga. Se limpia la clave de usuarios antigua y se preserva el carrito. Las cuentas predeterminadas de servidor exigen una contraseña externa nueva si aún conservaban la credencial original. | `main.jsx`, `utils/almacenamiento.js`, `DatosUsuarios.java`. |
| Login sin redirección | Cliente vuelve a la ruta solicitada o a la tienda. Administrador y vendedor llegan a su panel. Expiración e invalidez conducen al login. | `Login.jsx`, `SesionContext.jsx`, pruebas Playwright. |
| Swagger sin documentación | Los controladores documentan propósito, roles, parámetros, datos y respuestas. La compra se ejecutó desde la interfaz de Swagger con Bearer JWT. | `OpenApiConfig.java`, [catálogo](docs/API_REST.md), captura 07. |
| Semántica y responsividad | Se revisó un contenido principal con un título de nivel 1, etiquetas, foco y tablas desplazables por teclado. Se mantuvieron imágenes y estilos de marca. | React verificado en los seis anchos. Once páginas HTML históricas validadas estructuralmente. |
| Cobertura de EP2 reducida a lógica local | Se instrumentó el grafo de módulos React desde su punto de entrada y se sustituyeron pruebas del sistema local por pruebas de servicios y componentes conectados. H2 aísla JUnit y Playwright. | `karma.conf.cjs`, `pom.xml` del backend, informes de cobertura. |

## Áreas modificadas y archivos creados

- **API**. Se modificaron los cuatro controladores REST y `DatosUsuarios`, las configuraciones JWT, seguridad, OpenAPI y CORS, las entidades `Orden`, `ItemOrden` y `Usuario`, los repositorios, DTO de registro y pedido, servicios y pruebas. Se crearon `DescuentoService`, `VincularOrdenesAnteriores`, `EstadoOrden`, `EstadoPago`, DTO de cotización, sesión, respuesta de orden y transición, `CampoInvalidoException` y pruebas HTTP.
- **Frontend**. Se modificaron `App.jsx`, `main.jsx`, encabezado, guardas, servicios Axios, formularios, checkout, páginas de resultados, panel, estilos y configuración de pruebas. Se crearon `MisCompras.jsx`, `DetalleOrden.jsx`, `SesionContext.jsx`, `token.js`, `intentoCompra.js`, `registro.js` y pruebas de rutas y compra. Se retiraron cinco módulos sin uso del flujo React, incluidos los datos y el alta administrativa local.
- **Entrega**. Se crearon el script PowerShell, la guía de defensa en dos formatos, la matriz EFT, los diagramas, el catálogo de API y los documentos Word y Excel con el formato de la EP3. Se renovaron los README y los informes de pruebas y cobertura.

El listado por archivo se obtiene con `git diff --name-status 4cdf26a..HEAD`. Las pruebas y definiciones usan las rutas finales del repositorio.

## Pruebas y cobertura

| Verificación | Resultado |
| --- | --- |
| `mvnw.cmd -B clean verify` | 19 pruebas backend superadas, 0 fallas. JaCoCo 93,08 % de líneas (498/535) y 65,13 % de ramas (99/152). |
| `npm.cmd test` | 50 pruebas Jasmine superadas, 0 fallas. Istanbul 88,61 % de líneas, 86,63 % de sentencias, 91,22 % de funciones y 73,34 % de ramas. |
| `npm.cmd run test:e2e` | 11 pruebas Playwright en Chromium superadas contra Vite, Spring Boot y H2. |
| `npm.cmd run build` y `npm.cmd run lint` | Build y lint ejecutados. Lint devuelve avisos de hooks y recarga rápida. |
| `npm.cmd audit --omit=dev` | 0 avisos de seguridad para dependencias de producción en la consulta realizada. |
| Script de Windows | Se comprobó en modo demo con dos puertos alternativos. La tienda y Swagger respondieron y el script cerró ambos servicios al salir. |
| MariaDB XAMPP 10.4.32 | Instancia de XAMPP aislada. Se comprobó la migración de un esquema de órdenes EP3 de prueba, el histórico, ambos pagos, el reintento, el stock, el historial y la transición mediante el conector real. |

Los casos HTTP incluyen aprobación, rechazo, dirección obligatoria, precio y comprador manipulados, reintento, stock insuficiente, carrera por la última unidad, registro, RUN, nacimiento, firma JWT, expiración, rol actual, aislamiento de historial y transiciones. Jasmine cubre autenticación, pagos, carrito, validación y panel. Playwright verificó 360, 390, 768, 1024, 1440 y 1920 px, comprueba un `main` y un `h1` e inspecciona desborde horizontal y errores de JavaScript en las vistas recorridas. `docs/evidencias/` contiene siete capturas reales con usuarios y datos de una base aislada.

Para repetir las pruebas, consulta [README](README.md). El detalle de cobertura se genera en `pasteleria-api/target/site/jacoco/index.html` y `tienda-react/coverage/html/index.html`. Se incluye el [informe HTML de frontend](tienda-react/docs/Informe_cobertura_actualizado.html) y la [matriz de indicadores](docs/MATRIZ_EFT.md).

## Decisiones y pendientes

- El ZIP académico local de EP3, su ERS, los anexos y el manual confirman la oferta con precio anterior. La retroalimentación indica que existen descuentos del caso, pero el material revisado no contiene los umbrales de edad, beneficios concretos, porcentajes, textos de cupones, vigencia ni orden de acumulación. `DescuentoService` concentra el cálculo y la fecha de nacimiento queda persistida para incorporar esas reglas cuando se reciba el enunciado.
- Para el registro público se conservaron los dominios de correo de la EP2 (`duoc.cl`, `profesor.duoc.cl`, `gmail.com`) y el mínimo de seis caracteres informado en el manual EP3, con el máximo existente del backend y el límite de bytes de BCrypt. Las cuentas previas conservan su acceso, salvo las cuentas iniciales con contraseñas históricas que requieren reconfiguración.
- Las órdenes anteriores conservan los importes registrados y el estado se interpreta como pendiente si esa era su etiqueta. El resultado del pago se presenta como «Sin registro». La migración vincula el correo histórico a la cuenta existente cuando coincide. Un respaldo ayuda a detectar correos que ya se hubieran reasignado antes de migrar.
- El JWT usa el ID estable y requiere volver a autenticar al vencer. Las sesiones emitidas antes del cambio deben iniciar sesión nuevamente.
- Permanecen avisos moderados en herramientas de desarrollo de Karma. Aplicar la remediación forzada propuesta por npm cambiaría una versión mayor del integrador Karma–Webpack.
- La integración y las resoluciones se comprobaron en navegador local. La conectividad de la red del campus queda dependiente del entorno de la presentación. La configuración usa 8081 por defecto y permite otro puerto.

## Ejecutar y defender

```powershell
powershell -ExecutionPolicy Bypass -File .\Iniciar-Pasteleria.ps1 -Demo
```

La demo levanta la API real con H2 y genera credenciales de un solo arranque. Abre Swagger y la tienda en las URL que imprime. Para MySQL o MariaDB, configura variables de entorno como se describe en el [manual técnico](docs/MANUAL_TECNICO.md). La [guía de defensa HTML](GUIA_DEFENSA_EFT.html) funciona sin conexión.

## Git y entrega

La rama `edu-correcciones-eft` se creó desde `4cdf26a`, que contiene las integraciones de EP3 y las correcciones posteriores. Se conservó el historial y se publicaron los commits de backend (`1d5b9bd` y `53e7bf2`), frontend (`8b4edca`) y documentación (`fc3305e`, más el cierre de entrega).

El [pull request en borrador #16](https://github.com/Belenxdk/Pasteleria/pull/16) usa `main` como base. El ZIP se genera desde el commit final con `git archive`. Los archivos de dependencias, compilación, sesiones y pruebas temporales quedan fuera del árbol versionado.
