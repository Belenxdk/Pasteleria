# Manual técnico · Pastelería Mil Sabores

## Arquitectura

```mermaid
flowchart LR
    UI["React · Router · Contexto del carrito"] --> AX["Axios · VITE_API_URL"]
    AX --> JWT["Spring Security · JWT y rol vigente"]
    JWT --> CT["Controladores · Bean Validation · Swagger"]
    CT --> SV["Servicios · reglas y transacciones"]
    SV --> JPA["Repositorios JPA · bloqueos de escritura"]
    JPA --> DB["MySQL · H2 en pruebas"]
```

## Modelo de datos

```mermaid
erDiagram
    USUARIOS ||--o{ ORDENES : "comprador_id (referencia lógica)"
    ORDENES ||--|{ ORDEN_ITEMS : "colección persistida"
    PRODUCTO ||--o{ ORDEN_ITEMS : "producto_id (referencia histórica)"
    USUARIOS {
        bigint id PK
        string run UK
        string email UK
        string region
        string comuna
        string version_sesion
        date fecha_nacimiento
        string password "hash BCrypt"
        string rol
    }
    PRODUCTO {
        string id PK
        string codigo
        integer stock_critico
        integer stock
        decimal precio
        decimal precio_anterior
        boolean activo
    }
    MENSAJE {
        bigint id PK
        string nombre
        string correo
        string telefono
        string asunto
        string mensaje
        datetime fecha
    }
    ORDENES {
        string id PK
        bigint comprador_id
        string clave_solicitud
        string huella_solicitud
        string estado
        string estado_pago
        string direccion
        decimal subtotal
        decimal descuento
        decimal total
    }
    ORDEN_ITEMS {
        string orden_id FK
        string producto_id
        integer cantidad
        decimal precio_unitario
        decimal descuento
    }
```

La colección de líneas conserva una copia de sus valores de compra. El índice único de la orden incluye comprador y UUID de solicitud. El correo de la orden es una instantánea. Al ejecutar la migración de compatibilidad se intenta relacionar el correo de cada orden anterior con el ID existente. Si se reutilizó una dirección de correo antes de la actualización, valida la correspondencia histórica con el respaldo antes de habilitar acceso de clientes. La API presenta como «Sin registro» el pago de órdenes previas.

## Flujo de compra

```mermaid
flowchart TD
    A["Checkout solicita cotización"] --> B["Usuario confirma dirección y simulación"]
    B --> C["Servidor autentica, valida y bloquea la fila del comprador"]
    C --> D{"UUID de solicitud ya registrado"}
    D -->|Mismo contenido| E["Devuelve la orden anterior"]
    D -->|Contenido distinto| F["409 por colisión"]
    D -->|Nuevo| G["Ordena los ID y bloquea productos"]
    G --> H["Valida activo y stock, recalcula importes"]
    H --> I{"Cálculo y solicitud válidos"}
    I -->|Error| J["Rollback y respuesta de error"]
    I -->|Sí| K{"Simulación aprobada"}
    K -->|Sí| L["Reduce stock y guarda orden pendiente"]
    K -->|No| M["Guarda intento rechazado con stock intacto"]
    L --> N["Confirma la transacción"]
    M --> N
```

## Configuración y mantenibilidad

La raíz de Axios se resuelve al arrancar Vite o crear el build. En producción `/api/v1` exige que la infraestructura enrute ese prefijo hacia Spring Boot. El backend decide roles y estado en cada solicitud. No usa cookies de autenticación. Las cuentas iniciales migradas requieren una contraseña suministrada externamente. Las cuentas existentes mantienen el hash y admiten fecha de nacimiento opcional.

Spring está configurado con `DB_DDL_AUTO=update` para ampliar la base académica. Antes del primer arranque sobre una base existente, conserva un respaldo. Para pruebas usa H2 y `create-drop`. Para los secretos se usan variables de entorno. Configura los orígenes de desarrollo mediante `CORS_ORIGINS`. El inicio de demostración del README limita el backend a la máquina local.

## Decisiones de implementación

El anexo propone contraseñas de 4 a 10 caracteres. Para conservar la protección existente, las altas y cambios exigen de 6 a 50 caracteres con un máximo de 72 bytes UTF-8 por BCrypt. La configuración inicial requiere al menos 12 caracteres. El ingreso admite credenciales existentes. La API consulta el rol vigente en cada petición. Cinco minutos antes del vencimiento se ofrece renovar con la contraseña. El JWT vigente por sí solo no permite prolongar la sesión. Renovar o cambiar la clave invalida los JWT anteriores de la cuenta.

Los dos archivos `zonas.json` se obtienen de `Tienda/data/zonas.js` del Anexo 2. Se distribuyen en ambos proyectos para permitir su ejecución independiente. Las columnas nuevas del perfil admiten nulos históricos. El checkout guarda una instantánea de la dirección completa de hasta 900 caracteres. La dirección alternativa no cambia el perfil ni aplica recargos.

Los precios CLP se guardan con BigDecimal y dos decimales para admitir el caso del anexo sin redondear cada línea. La entrada permite hasta doce dígitos enteros. Los importes enteros se muestran sin fracción. La compra es simulada. El descuento corresponde a la diferencia entre precio anterior y actual multiplicada por la cantidad. No se han definido edad, cupones ni acumulación en los anexos revisados.

## Mapa de archivos

- `tienda-react/src/App.jsx` registra rutas y guardas, `servicios/api.js` concentra los interceptores.
- `tienda-react/src/pages/tienda/Checkout.jsx` conecta cotización y pago, `MisCompras.jsx` muestra historial.
- `pasteleria-api/src/main/java/cl/duoc/pasteleria/config/SecurityConfig.java` declara la matriz de permisos HTTP.
- `pasteleria-api/src/main/java/cl/duoc/pasteleria/servicio/OrdenService.java` controla compra e historial.
- `pasteleria-api/src/main/java/cl/duoc/pasteleria/servicio/DescuentoService.java` centraliza las ofertas confirmadas.
- `docs/API_REST.md` documenta contratos y demostración con Swagger.
