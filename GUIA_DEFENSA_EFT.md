# Guía de defensa individual · Examen transversal DSY1104

**Eduardo Aguirre Flores** · Equipo Eduardo Aguirre y Belén Conalef · Pastelería Mil Sabores

## P1. ¿Qué guarda cada tabla y cómo se relacionan?

| Tabla | Datos que puedo mostrar | Relación |
| --- | --- | --- |
| `usuarios` | ID numérico, RUN único, nombre, apellidos, email único, dirección, fecha de nacimiento, rol y hash BCrypt | `ordenes.comprador_id` identifica a la cuenta. La columna de nacimiento admite nulos en cuentas antiguas. |
| `producto` | ID, nombre, descripción, categoría, imagen, precio actual, precio anterior, stock y activo | Los ítems guardan el ID del producto comprado y una copia de su nombre y precio. |
| `ordenes` | UUID, comprador, dirección, fecha, subtotal, descuento, total, estados de orden y pago, UUID de solicitud y huella | La combinación comprador y UUID de solicitud es única. `comprador_id` es una referencia lógica para conservar el histórico si se elimina la cuenta. |
| `orden_items` | ID de orden, ID de producto, nombre, unidades, precio unitario, importe y descuento de línea | JPA crea la tabla de colección desde `@ElementCollection`. Una orden contiene varias líneas. |

Abre `pasteleria-api/src/main/java/cl/duoc/pasteleria/modelo/Usuario.java`, `Producto.java`, `Orden.java` e `ItemOrden.java`. En `Orden.java` señala `@ElementCollection` y el `@UniqueConstraint`. Si cambia el precio en el catálogo, `ItemOrden` conserva el valor al momento de la compra. La entidad `Orden` conserva el nombre y correo del comprador para el detalle del pedido y el ID numérico para controlar acceso.

**¿Qué pasa con registros antiguos?** `pasteleria-api/src/main/java/cl/duoc/pasteleria/config/VincularOrdenesAnteriores.java` asocia las filas de la EP3 al ID cuando coincide el correo registrado. Si no existe la cuenta se conserva para administración. El pago aparece como «Sin registro» y el subtotal histórico usa el total guardado.

## P12. ¿Dónde crean la conexión con la API? ¿De dónde sale la URL?

Abre `tienda-react/src/servicios/api.js` y señala la instancia compartida.

```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
})
```

Vite lee `tienda-react/.env.development` al iniciar. Por defecto apunta a `http://localhost:8081/api/v1`. `Iniciar-Pasteleria.ps1` define la URL usando el puerto recibido. Conviene mostrar en Red de DevTools la URL que efectivamente usó `GET /api/v1/productos`. El build de producción lee `tienda-react/.env.production` y usa `/api/v1` en el mismo origen. Si la API se aloja aparte, define `VITE_API_URL` al compilar y permite el origen en la API mediante `CORS_ORIGINS`.

`tienda-react/src/servicios/productos.js` usa `api.get('/productos')`. Axios combina ruta y raíz. `tienda-react/src/servicios/ordenes.js` tiene `cotizarOrden`, `enviarOrden`, `listarMisCompras` y `cambiarEstadoOrden`. El interceptor de solicitud adjunta `Authorization: Bearer <JWT>` a las solicitudes de sesión. Si la respuesta es 401 y corresponde al token actual, el interceptor de respuesta invalida la sesión. Ante 403, vuelve a consultar permisos. `tienda-react/src/context/SesionContext.jsx` verifica sesiones restauradas y redirige al login al vencer.

## P22. ¿Qué contiene su token JWT?

| Segmento | Qué explico |
| --- | --- |
| Header | Identifica el algoritmo HMAC elegido por JJWT según el tamaño de la clave. En la demostración con la clave aleatoria del script puede verse `HS512`. |
| Payload | `iss=pasteleria-api`, `sub` con el ID numérico convertido a texto, `iat` con la emisión y `exp` con el vencimiento. Los tiempos se representan como segundos Unix. |
| Signature | HMAC de los segmentos codificados del header y del payload, usando la clave del servidor. |

Base64url se puede decodificar localmente para la defensa. La firma es lo que permite detectar cambios. El rol vigente se consulta en `UsuarioRepository.findById` para cada solicitud autenticada. El token conserva el mismo ID si cambia el correo. Un token vencido, alterado o de una cuenta eliminada pierde acceso a las rutas privadas.

Abre `pasteleria-api/src/main/java/cl/duoc/pasteleria/servicio/JwtService.java`, métodos `generar` y `leer`. Luego abre `pasteleria-api/src/main/java/cl/duoc/pasteleria/config/JwtFilter.java`, método `doFilterInternal`.

```java
return Jwts.builder().issuer(EMISOR).subject(usuario.getId().toString())
        .issuedAt(Date.from(ahora)).expiration(Date.from(ahora.plusMillis(expiracionMs)))
        .signWith(clave).compact();
```

**¿Cómo se renueva?** Al vencer se pide iniciar sesión de nuevo. Se retiró la renovación que emitía JWT nuevos a partir del mismo tipo de token de acceso: un JWT robado podía prolongar su vida mientras siguiera vigente. El cierre de sesión local elimina el token del navegador. La API valida firma, vencimiento y cuenta actual.

## ¿Cómo explico el flujo de compra en el código?

1. `tienda-react/src/pages/tienda/Checkout.jsx` convierte el carrito a ID y cantidad. Envía esas líneas a `POST /api/v1/ordenes/cotizacion` para mostrar importes vigentes.
2. Al confirmar envía una dirección, líneas, resultado de la simulación, UUID y total esperado. El total esperado sirve para detectar cambios desde la cotización. El comprador lo obtiene el controller de la sesión autenticada.
3. `pasteleria-api/src/main/java/cl/duoc/pasteleria/controlador/OrdenController.java`, método `crear`, usa `@Valid` y llama así al servicio.

```java
return OrdenRespuesta.de(servicio.crear(sesion.id(), solicitud));
```

4. En `pasteleria-api/src/main/java/cl/duoc/pasteleria/servicio/OrdenService.java`, `crear` empieza una transacción. Bloquea al comprador y busca una orden con su UUID de solicitud. Devuelve la fila existente al repetir el contenido o falla con 409 si el UUID ya representa otros datos.
5. Agrupa cantidades, bloquea productos por ID ordenado y valida existencia, activo y stock. `DescuentoService.calcularLinea` toma el precio actual de la base y aplica la diferencia válida frente al precio anterior. Persiste los importes de cada línea.
6. En pago aprobado descuenta stock y guarda `PENDIENTE` con pago `APROBADO`. En rechazo conserva stock y registra el intento con orden `PAGO_RECHAZADO` y pago `RECHAZADO`. Un error de validación o persistencia revierte los cambios de la transacción.
7. El administrador puede avanzar `PENDIENTE → EN_PREPARACION → EN_DESPACHO → ENTREGADA`. El valor del pago se conserva. El comprador ve su propio detalle en `/mis-compras/:id`.
8. Si se interrumpe la conexión, el checkout recupera el intento por UUID mediante `GET /api/v1/ordenes/mis-compras/solicitudes/{clave}`. La clave está acotada al usuario autenticado.

**¿Por qué tres capas?** El controller traduce HTTP, Bean Validation, autenticación y DTO. El service decide reglas y límites transaccionales. Los repositories consultan JPA y aplican bloqueos. Abre `repositorio/ProductoRepository.java` y señala la consulta nativa `SELECT … FOR UPDATE`, compatible con MariaDB 10.4. Abre `repositorio/OrdenRepository.java` y señala `findByIdAndCompradorId`, que exige ambos valores.

## ¿Cómo demuestro los tres roles?

En PowerShell ejecuta `powershell -ExecutionPolicy Bypass -File .\Iniciar-Pasteleria.ps1 -Demo`. El script genera contraseñas desechables para los tres roles en H2. Utiliza tres perfiles de navegador o cierra sesión antes de cambiar.

| Rol | Demostración |
| --- | --- |
| CLIENTE | Entra al checkout desde el carrito. El login recupera la ruta solicitada. Rechaza un pago y verifica que el carrito queda disponible. Aprueba otro pago y abre Mis compras. Visita `/admin/usuarios` y muestra «Acceso denegado». |
| ADMIN | El ingreso dirige a `/admin`. Visita productos y usuarios. Abre Órdenes, muestra el estado de pago y avanza una compra aprobada a En preparación. |
| VENDEDOR | El ingreso dirige a `/admin`. Consulta productos y órdenes. En Órdenes puede abrir el detalle. Las acciones de escritura requieren rol administrador y la API responde 403 si se solicitan como vendedor. |

**¿Cómo explico la observación de DevTools?** En Application agrega `milsabores_sesion` con `{"rol":"ADMIN"}` mientras ingresaste como cliente y navega a `/admin/usuarios`. El guard sigue el perfil devuelto por `/auth/me` y muestra acceso denegado. En `tienda-react/src/pages/admin/RutaAdmin.jsx` señala dónde queda bloqueado el montaje y en `SecurityConfig.java` muestra el matcher de `/api/v1/usuarios/**`.

## Swagger, pruebas y cobertura

Swagger abre en `http://127.0.0.1:8081/swagger-ui/index.html`. Ejecuta `POST /auth/login`, copia el token e ingrésalo en **Authorize**. Ejecuta `POST /ordenes` con dirección, el ID de un producto del catálogo, cantidad, `pagoSimulado` y un UUID nuevo en `claveSolicitud`. Obtén el UUID con `[guid]::NewGuid()` en PowerShell. Verifica rango 201, pago, orden y total. Ejecuta `GET /ordenes/mis-compras`. Las anotaciones de cada operación están en `pasteleria-api/src/main/java/cl/duoc/pasteleria/controlador/` y el esquema Bearer en `config/OpenApiConfig.java`.

- JUnit y Mockito en `pasteleria-api/src/test/java/cl/duoc/pasteleria/servicio/`. El test HTTP sobre Spring Boot y H2 está en `pasteleria-api/src/test/java/cl/duoc/pasteleria/ApiEftIntegrationTest.java`. Muestra la carrera por la última unidad y la reversión de una orden con dos líneas.
- Jasmine y Karma en `tienda-react/src/tests/`. Prueban formularios, guardas, carrito y servicios con dobles de pruebas. Las pruebas Playwright en `tienda-react/e2e/` ejecutan React y Spring Boot con H2 aislada y verifican la API real, Swagger y los seis anchos.
- JaCoCo genera `pasteleria-api/target/site/jacoco/index.html`. Istanbul genera `tienda-react/coverage/html/index.html`. Los porcentajes y los pasos reproducibles se registran en `INFORME_CORRECCIONES_EFT.md`.
- Descuento confirmado en el ERS de EP3: oferta con precio anterior. Ante una pregunta sobre beneficio por edad o cupón, muestra `DescuentoService.java` y explica qué condiciones, vigencia y acumulación del enunciado siguen pendientes de comprobar.
