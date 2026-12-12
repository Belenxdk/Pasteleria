# Matriz de indicadores · DSY1104

| Indicador | Peso | Evidencia verificable |
| --- | --- | --- |
| IE1.1.1 · HTML semántico | 4 % | `tienda-react/e2e/responsivo.spec.js` verifica un `main` y un `h1` visible en rutas públicas y protegidas. Los estados de espera y denegación también tienen estructura semántica. |
| IE1.2.1 · Registro | 4 % | `Registro.jsx`, `RegistroRequest.java` y `UsuarioService.java` validan ubicación, nacimiento opcional, correo y RUN. Prueba HTTP del dígito verificador y prueba unitaria de visualización del error por campo. |
| IE1.3.1 · Ramas y PR | 5 % | Rama `edu-correcciones-eft` y commits por alcance. Historial público de GitHub. |
| IE2.1.1 · Responsividad | 6 % | Playwright ejecuta 360, 390, 768, 1024, 1440 y 1920 px. Capturas reales en `docs/evidencias/`. |
| IE2.3.1 · Pruebas y cobertura | 5 % | Karma, Istanbul, JUnit, Mockito, JaCoCo y Playwright. Incluye páginas, componentes, contextos, repositorios, controladores y servicios. |
| IE3.1.1 · Lógica de negocio | 6 % | `OrdenService.java` procesa ambos resultados, impide duplicados, maneja stock concurrente y separa el estado. Beneficios adicionales del caso pendientes de la fuente oficial. |
| IE3.2.1 · Swagger | 6 % | `OpenApiConfig.java`, controladores con resúmenes y catálogo REST. Prueba browser de login, Authorize y compra. |
| IE3.3.1 · JWT y roles | 4 % | `JwtFilter.java` consulta el rol actual y `RutaAdmin.jsx` espera a `/auth/me`. Pruebas de manipulación del rol, renovación con contraseña y revocación. |
| IE3.1.2 · Backend y base de datos | 10 % | Modelo y transacciones en el manual técnico, verificación de persistencia, bloqueo, rollback e historial. |
| IE2.1.2 · Frontend y responsividad | 9 % | Checkout, historia de compras y roles en `tienda-react/e2e/`. |
| IE3.2.2 · Integración | 9 % | `servicios/api.js`, raíz de Vite, CORS, interceptor Bearer y verificación E2E contra Spring Boot real. |
| IE1.1.2 · Estructura HTML | 5 % | Rutas de React y pruebas del contenido principal. |
| IE1.2.2 · Validaciones | 5 % | Formularios, DTO y errores HTTP por campo. |
| IE1.3.2 · Control de versiones | 7 % | Historial de la rama del equipo. |
| IE2.3.2 · Testing | 7 % | Documento de cobertura e informes de Istanbul y JaCoCo. |
| IE3.3.2 · Acceso | 8 % | Sesión verificada, cambios de rol y control de titularidad de órdenes. |

Los indicadores terminados en .1 corresponden al encargo (40 %). Los terminados en .2 corresponden a la presentación individual (60 %). La matriz identifica material disponible para comprobarlos. La exposición y las respuestas se evalúan presencialmente.
