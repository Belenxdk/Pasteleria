# Pastelería Mil Sabores · DSY1104

Eduardo Aguirre Flores y Belén Conalef. Entrega del examen transversal.

- `tienda-react/` contiene la tienda React y Vite, el carrito y los paneles protegidos.
- `pasteleria-api/` contiene la API Java 21, Spring Boot, Spring Security, JPA y Maven Wrapper.
- `Pasteleria/` conserva el sitio HTML de las evaluaciones iniciales.

## Iniciar en Windows

Con Java 21 y Node.js 20.19 o superior abre dos terminales PowerShell en la raíz. En la primera inicia la API en H2. Los datos de demostración se descartan al detener el servidor.

```powershell
Set-Location pasteleria-api
$env:SERVER_PORT = '8081'
$env:SERVER_ADDRESS = '127.0.0.1'
$env:DB_URL = 'jdbc:h2:mem:pasteleria;MODE=MySQL;DB_CLOSE_DELAY=-1'
$env:DB_USER = 'sa'
$env:DB_PASSWORD = ''
$env:DB_DDL_AUTO = 'create-drop'
$env:JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
foreach ($rol in 'ADMIN','VENDEDOR','CLIENTE') {
  $clave = [guid]::NewGuid().ToString('N')
  Set-Item "Env:PASTELERIA_${rol}_PASSWORD" $clave
  Write-Host "$rol@milsabores.cl $clave"
}
.\mvnw.cmd spring-boot:run
```

En la segunda terminal inicia la tienda.

```powershell
Set-Location tienda-react
npm.cmd ci
npm.cmd run dev
```

Abre [la tienda](http://localhost:5173) y [Swagger](http://localhost:8081/swagger-ui/index.html). Usa Ctrl+C en cada terminal para detener los servicios.

Para MySQL utiliza una terminal nueva, crea la base y configura `DB_URL`, `DB_USER`, `DB_PASSWORD` y `JWT_SECRET` con valores privados. Mantén `DB_DDL_AUTO=update` y ejecuta `.\mvnw.cmd spring-boot:run` desde pasteleria-api. En el primer arranque puedes proporcionar `PASTELERIA_ADMIN_PASSWORD`, `PASTELERIA_VENDEDOR_PASSWORD` y `PASTELERIA_CLIENTE_PASSWORD` para crear o rehabilitar las cuentas iniciales. Esas variables son opcionales para cuentas ya configuradas. Requieren al menos 12 caracteres y un máximo de 72 bytes. La API exige `JWT_SECRET` de 32 bytes o más.

## Verificar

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

Karma puede usar Chrome o Edge mediante `CHROME_BIN`. El backend de Playwright exige el JAR anterior e inicia una base H2 aislada. Detén la API local antes de ejecutar Playwright. Las pruebas usan 8081 y 15173. Para ejecutar los dos ZIP juntos, extrae las carpetas `tienda-react` y `pasteleria-api` en el mismo directorio.

## Entrega DSY1104

- [Frontend en GitHub](https://github.com/Belenxdk/Pasteleria/tree/edu-correcciones-eft/tienda-react)
- [Backend en GitHub](https://github.com/Belenxdk/Pasteleria/tree/edu-correcciones-eft/pasteleria-api)
- [Pruebas y cobertura](tienda-react/docs/Informe_testing_Pasteleria.md) e [informe de Istanbul](tienda-react/docs/Informe_cobertura_actualizado.html).

## Documentos

- [Manual técnico](docs/MANUAL_TECNICO.md)
- [Catálogo REST](docs/API_REST.md)
- [Matriz de indicadores](docs/MATRIZ_EFT.md)
- [ERS](docs/ERS_Pasteleria_Mil_Sabores_EFT.docx), [Anexo 2](docs/Anexo_2_Documentacion_APIs_e_Integracion_EFT.docx), [Anexo 3](docs/Anexo_3_Catalogo_API_EFT.xlsx) y [manual de usuario](docs/Anexo_4_Manual_de_Usuario_EFT.docx).
- [Capturas de la ejecución](docs/evidencias/).
