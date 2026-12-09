# Pastelería Mil Sabores · DSY1104

Eduardo Aguirre Flores y Belén Conalef. Entrega del examen transversal.

- `tienda-react/` contiene la tienda React y Vite, el carrito y los paneles protegidos.
- `pasteleria-api/` contiene la API Java 21, Spring Boot, Spring Security, JPA y Maven Wrapper.
- `Pasteleria/` conserva el sitio HTML de las evaluaciones iniciales.

## Iniciar en Windows

En la raíz, con Java 21 y Node.js 20.19 o superior instalados:

```powershell
powershell -ExecutionPolicy Bypass -File .\Iniciar-Pasteleria.ps1 -Demo
```

El modo demo usa una base H2 en memoria, la API real con el catálogo inicial y contraseñas generadas para los tres roles. Abre la tienda en `http://127.0.0.1:5173` y Swagger en `http://127.0.0.1:8081/swagger-ui/index.html`. Si se ocupa un puerto, usa `-PuertoApi 8082 -PuertoWeb 5174`. Para detener ambos servicios presiona Intro.

Para usar una base MySQL, crea la base antes del primer arranque y define `DB_URL`, `DB_USER`, `DB_PASSWORD` y `JWT_SECRET` en tu entorno. Ejecuta el script sin `-Demo`. En el primer arranque puedes proporcionar `PASTELERIA_ADMIN_PASSWORD`, `PASTELERIA_VENDEDOR_PASSWORD` y `PASTELERIA_CLIENTE_PASSWORD` para crear o rehabilitar las cuentas iniciales. Esas variables son opcionales para cuentas ya configuradas. Requieren al menos 12 caracteres y un máximo de 72 bytes. La API exige `JWT_SECRET` de 32 bytes o más.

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

Karma puede usar Chrome o Edge mediante `CHROME_BIN`. El backend de Playwright exige el JAR anterior e inicia una base H2 aislada. Los puertos E2E predeterminados son 18081 y 15173.

## Documentos

- [Informe de correcciones](INFORME_CORRECCIONES_EFT.md)
- [Guía de defensa](GUIA_DEFENSA_EFT.md) y [versión HTML sin conexión](GUIA_DEFENSA_EFT.html)
- [Manual técnico](docs/MANUAL_TECNICO.md)
- [Catálogo REST](docs/API_REST.md)
- [Matriz de indicadores](docs/MATRIZ_EFT.md)
- [ERS](docs/ERS_Pasteleria_Mil_Sabores_EFT.docx), [Anexo 2](docs/Anexo_2_Documentacion_APIs_e_Integracion_EFT.docx), [Anexo 3](docs/Anexo_3_Catalogo_API_EFT.xlsx) y [manual de usuario](docs/Anexo_4_Manual_de_Usuario_EFT.docx).
- [Capturas de la ejecución](docs/evidencias/).
