# API · Pastelería Mil Sabores

Java 21, Spring Boot, Spring Security, JPA, MySQL y Swagger. Las pruebas HTTP ejecutan una base aislada H2.

## Ejecutar

Usa el [script de inicio](../Iniciar-Pasteleria.ps1) con `-Demo`, o define `JWT_SECRET`, `DB_URL`, `DB_USER` y `DB_PASSWORD` para una base MySQL y ejecuta `.\mvnw.cmd spring-boot:run`. Por defecto usa el puerto 8081, configurable mediante `SERVER_PORT`. Spring acepta los orígenes locales de Vite, ajustables mediante `CORS_ORIGINS`.

Consulta el [manual técnico](../docs/MANUAL_TECNICO.md) para la actualización de la base EP3, las cuentas iniciales y el modelo de datos. Abre Swagger en `http://localhost:8081/swagger-ui/index.html`. El [catálogo REST](../docs/API_REST.md) describe los contratos, los estados y el ejemplo de compra con Bearer JWT.

## Verificar

```powershell
.\mvnw.cmd -B clean verify
```

Resultados en `target/surefire-reports/` e informe JaCoCo en `target/site/jacoco/index.html`.
