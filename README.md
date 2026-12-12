# Pastelería Mil Sabores · DSY1104

Proyecto de Eduardo Aguirre Flores y Belén Conalef para la Evaluación Final Transversal.

## Cómo iniciar la tienda en Windows

Vas a usar **XAMPP** para la base de datos y **dos terminales de VS Code** para encender el servidor y la tienda. Si ya lo instalaste todo, empieza en el paso 1 y omite los apartados de la primera vez.

### Antes de empezar · Solo la primera vez

- Instala XAMPP, Visual Studio Code, Java **JDK 21** y Node.js **22.12 o superior**. También sirve Node.js 20 desde la versión 20.19. El proyecto incluye Maven.
- Si lo descargas desde [GitHub](https://github.com/Belenxdk/Pasteleria/tree/edu-correcciones-eft), selecciona **Code → Download ZIP** y descomprime el archivo. Si recibiste dos ZIP separados, deja las carpetas `pasteleria-api` y `tienda-react` una al lado de la otra.
- Necesitarás internet para descargar las dependencias la primera vez.

### 1. Enciende XAMPP

Abre **XAMPP Control Panel** y pulsa **Start** junto a **MySQL**. Espera a que se ponga verde.

**Solo la primera vez**, crea la base de datos si todavía no existe.

1. Pulsa **Start** junto a **Apache** y abre [phpMyAdmin](http://localhost/phpmyadmin/).
2. Busca `pasteleria` en la lista de la izquierda. Si ya aparece, puedes cerrar phpMyAdmin.
3. Si falta, pulsa **Nueva**, escribe `pasteleria` y pulsa **Crear**. El servidor creará las tablas al arrancar.

Apache solo hace falta para abrir phpMyAdmin. Mantén MySQL encendido mientras uses la tienda.

### 2. Abre el proyecto en VS Code

En **Archivo → Abrir carpeta**, elige la carpeta que contiene `pasteleria-api` y `tienda-react`. Debes ver ambas en el explorador de VS Code.

Si tu MySQL tiene contraseña o quieres crear una cuenta de administrador, consulta [Opciones adicionales](#opciones-adicionales) antes del paso 3.

### 3. Enciende el servidor · Terminal 1

Abre **Terminal → Nueva terminal**. Selecciona **PowerShell** y pega estas tres líneas.

```powershell
Set-Location pasteleria-api
$env:JWT_SECRET = node -p "require('crypto').randomBytes(32).toString('hex')"
.\mvnw.cmd spring-boot:run
```

La segunda línea genera una clave privada para esta sesión. No tienes que inventarla ni copiarla. Al generar otra clave, tendrás que volver a iniciar sesión en la tienda.

Espera a que aparezca **`Started PasteleriaApiApplication`**. Puedes comprobarlo abriendo [la lista de productos](http://localhost:8081/api/v1/productos). **Deja esta terminal abierta.**

### 4. Enciende la tienda · Terminal 2

Pulsa **+** en el panel de la terminal para abrir otra desde la carpeta del proyecto. Entra en la carpeta de la tienda.

```powershell
Set-Location tienda-react
```

**Solo la primera vez** o cuando cambien las dependencias, ejecuta este comando y espera a que termine.

```powershell
npm.cmd ci
```

Para encender la tienda, ejecuta lo siguiente.

```powershell
npm.cmd run dev
```

### 5. Abre la tienda

Entra en **[http://localhost:5173](http://localhost:5173)**. Si la terminal muestra otra dirección junto a `Local`, abre la que aparece allí. Para crear una cuenta de cliente, pulsa el icono de perfil y elige **Crear cuenta**.

### Cómo apagarla

Pulsa **Ctrl + C** en cada terminal. Si te pide confirmación, acepta. Después pulsa **Stop** en MySQL y en Apache si lo encendiste para esta sesión. Tus datos quedan guardados en `pasteleria`.

## Si algo falla

| Qué aparece | Qué hacer |
| --- | --- |
| `Port 8081 was already in use` | Abre [la lista de productos](http://localhost:8081/api/v1/productos). Si es tu servidor y ya responde, pasa al paso 4. Para reiniciarlo, pulsa **Ctrl + C** en su terminal antes de repetir el paso 3. |
| `Unknown database 'pasteleria'` | Crea la base de datos como indica el paso 1. |
| `Access denied` al conectar con MySQL | Revisa el usuario y la contraseña en el apartado de configuración de MySQL de abajo. |
| No se reconoce `mvnw.cmd` o falta `package.json` | Comprueba la carpeta de cada terminal. La primera debe terminar en `pasteleria-api` y la segunda en `tienda-react`. |
| La tienda abre, pero no carga productos | Comprueba que MySQL esté en verde y que la lista de productos del paso 3 responda. |

## Opciones adicionales

<details>
<summary>Mi instalación de MySQL tiene contraseña o usa otro puerto</summary>

El proyecto usa por defecto `localhost:3306`, el usuario `root` y una contraseña vacía. Si cambiaste esos datos, ejecuta las líneas que necesites en la terminal 1 **antes** de iniciar el servidor. Sustituye `3306` por tu puerto si es distinto.

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/pasteleria'
$env:DB_USER = Read-Host 'Usuario de MySQL'
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'Contraseña de MySQL' -AsSecureString)).Password
```

</details>

<details>
<summary>Crear cuentas de administrador, vendedor y cliente para probar la tienda</summary>

Si necesitas estas cuentas, ejecuta este bloque en la terminal 1 **antes** de `.\mvnw.cmd spring-boot:run`. Escribe una contraseña distinta para cada cuenta, de al menos 12 caracteres y hasta 72 bytes. Guarda las claves en privado.

```powershell
foreach ($rol in 'ADMIN','VENDEDOR','CLIENTE') {
  $clave = Read-Host "Contraseña para $rol@milsabores.cl" -AsSecureString
  Set-Item "Env:PASTELERIA_${rol}_PASSWORD" ([System.Net.NetworkCredential]::new('', $clave).Password)
}
```

Los correos son `admin@milsabores.cl`, `vendedor@milsabores.cl` y `cliente@milsabores.cl`. Las cuentas que ya funcionan conservan sus contraseñas.

</details>

<details>
<summary>Probar la tienda sin XAMPP con una base temporal H2</summary>

Abre el proyecto como en el paso 2. En una terminal PowerShell nueva ejecuta este bloque en lugar del paso 3. Si quieres probar las cuentas anteriores, configúralas antes de iniciar el servidor.

```powershell
Set-Location pasteleria-api
$env:DB_URL = 'jdbc:h2:mem:pasteleria;MODE=MySQL;DB_CLOSE_DELAY=-1'
$env:DB_USER = 'sa'
$env:DB_PASSWORD = ''
$env:DB_DDL_AUTO = 'create-drop'
$env:JWT_SECRET = node -p "require('crypto').randomBytes(32).toString('hex')"
.\mvnw.cmd spring-boot:run
```

Continúa en el paso 4. **Al cerrar el servidor se borran los datos de esta demostración.** Para volver a MySQL, usa una terminal nueva.

</details>

<details>
<summary>Consultar la API y ejecutar las pruebas</summary>

Con el servidor encendido puedes consultar [Swagger](http://localhost:8081/swagger-ui/index.html). Antes de ejecutar las pruebas, detén ambos servicios y abre una terminal PowerShell en la carpeta del proyecto.

```powershell
Set-Location pasteleria-api
.\mvnw.cmd -B clean verify
Set-Location ..\tienda-react
npm.cmd ci
npm.cmd run build
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run informe:cobertura
```

Karma puede usar Chrome o Edge mediante `CHROME_BIN`. Playwright usa el JAR generado por Maven y una base H2 aislada en las pruebas. Reserva los puertos 8081 y 15173 para esta ejecución.

</details>

## Entrega DSY1104

La aplicación actual usa `tienda-react/` y `pasteleria-api/`. La subcarpeta `Pasteleria/` conserva el sitio HTML de las evaluaciones iniciales.

- [Frontend en GitHub](https://github.com/Belenxdk/Pasteleria/tree/edu-correcciones-eft/tienda-react)
- [Backend en GitHub](https://github.com/Belenxdk/Pasteleria/tree/edu-correcciones-eft/pasteleria-api)
- [Pruebas y cobertura](tienda-react/docs/Informe_testing_Pasteleria.md) e [informe de Istanbul](tienda-react/docs/Informe_cobertura_actualizado.html).

## Documentos

- [Manual técnico](docs/MANUAL_TECNICO.md)
- [Catálogo REST](docs/API_REST.md)
- [Matriz de indicadores](docs/MATRIZ_EFT.md)
- [ERS](docs/ERS_Pasteleria_Mil_Sabores_EFT.docx), [Anexo 2](docs/Anexo_2_Documentacion_APIs_e_Integracion_EFT.docx), [Anexo 3](docs/Anexo_3_Catalogo_API_EFT.xlsx) y [manual de usuario](docs/Anexo_4_Manual_de_Usuario_EFT.docx).
- [Capturas de la ejecución](docs/evidencias/).
