# Catálogo de la API REST · Anexo 2

Raíz de la API `/api/v1` · JSON · importes en CLP · `Authorization: Bearer <JWT>` en rutas privadas.

| Método y ruta desde la raíz | Roles | Entrada y resultado | Respuestas |
| --- | --- | --- | --- |
| POST /auth/login | Pública | Correo y contraseña. Emite JWT. | 200, 400, 401 |
| POST /auth/registro | Pública | RUN, nombre, apellidos, email, dirección, nacimiento ISO y contraseña. Asigna CLIENTE. | 201, 400, 409 |
| GET /auth/me | Autenticado | ID, nombre, correo, rol vigente y vencimiento. | 200, 401 |
| GET /productos | Pública | Catálogo. | 200 |
| GET /productos/{id} | Pública | Detalle por ID. | 200, 404 |
| POST /productos | ADMIN | Campos de producto, stock y precio opcional anterior. | 201, 400, 401, 403 |
| PUT /productos/{id} | ADMIN | Cambios del catálogo. | 200, 400, 401, 403, 404 |
| DELETE /productos/{id} | ADMIN | Retira un producto. Se preserva el detalle de las órdenes anteriores. | 204, 401, 403, 404 |
| POST /ordenes/cotizacion | CLIENTE, ADMIN | `items` con IDs y cantidades. Devuelve importes vigentes. | 200, 400, 401, 403, 404, 409 |
| POST /ordenes | CLIENTE, ADMIN | Dirección, ítems, UUID de solicitud, simulación y total esperado opcional. Devuelve orden y resultado. | 201, 400, 401, 403, 404, 409 |
| GET /ordenes/mis-compras | CLIENTE, ADMIN | Lista las órdenes propias por fecha descendente. | 200, 401, 403 |
| GET /ordenes/mis-compras/{id} | CLIENTE, ADMIN | Detalle por ID de orden. | 200, 401, 403, 404 |
| GET /ordenes/mis-compras/solicitudes/{clave} | CLIENTE, ADMIN | Recuperación del intento propio por UUID de solicitud. | 200, 400, 401, 403, 404 |
| GET /ordenes | ADMIN, VENDEDOR | Todas las órdenes. | 200, 401, 403 |
| GET /ordenes/{id} | ADMIN, VENDEDOR | Detalle administrativo. | 200, 401, 403, 404 |
| PATCH /ordenes/{id}/estado | ADMIN | Objeto `{"estado":"EN_PREPARACION"}`. Avanza la orden o repite el estado actual. | 200, 400, 401, 403, 404, 409 |
| GET /usuarios | ADMIN | Listado sin hash. | 200, 401, 403 |
| GET /usuarios/{id} | ADMIN | Perfil por ID. | 200, 401, 403, 404 |
| POST /usuarios | ADMIN | Alta con rol, RUN y nacimiento. | 201, 400, 401, 403, 409 |
| PUT /usuarios/{id} | ADMIN | Cambios del perfil y rol. Fecha y contraseña opcionales en edición. | 200, 400, 401, 403, 404, 409 |
| DELETE /usuarios/{id} | ADMIN | Elimina un usuario cuando las reglas lo permiten. | 204, 401, 403, 404, 409 |

El objeto de error de la API incluye `status`, `mensaje` y `campos`. Un 409 de compra puede indicar stock insuficiente, cambio de importe, reutilización de UUID con otros datos o competencia en la base. Un pago rechazado devuelve 201 porque la API registró el intento. El resultado está en `estadoPago`.

## Compra desde Swagger

1. Abre `/swagger-ui/index.html`. Ingresa en POST `/auth/login` con una cuenta cliente de la demo.
2. Pega el JWT en **Authorize**. El diálogo agrega el prefijo Bearer.
3. Envía POST `/ordenes` con un UUID nuevo. Repite el mismo ejemplo con el mismo UUID para verificar que el identificador de orden se conserva.
4. Cambia a `RECHAZADO` con otro UUID para comprobar el otro resultado. El historial será visible en `/ordenes/mis-compras`.

```json
{
  "direccion": "Calle Dulce 25, Santiago",
  "items": [{"productoId": "torta-chocolate", "cantidad": 1}],
  "pagoSimulado": "APROBADO",
  "claveSolicitud": "75d41dd0-099b-4cd3-8822-ff5eba815402"
}
```
