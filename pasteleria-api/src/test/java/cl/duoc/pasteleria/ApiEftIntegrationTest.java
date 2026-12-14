package cl.duoc.pasteleria;

import cl.duoc.pasteleria.modelo.*;
import cl.duoc.pasteleria.repositorio.*;
import cl.duoc.pasteleria.servicio.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.*;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ApiEftIntegrationTest {
    private static final String CLAVE_JWT = UUID.randomUUID().toString() + UUID.randomUUID();

    @org.springframework.test.context.DynamicPropertySource
    static void jwtPruebas(org.springframework.test.context.DynamicPropertyRegistry registro) {
        registro.add("jwt.secret", () -> CLAVE_JWT);
    }

    @LocalServerPort
    int puerto;
    @Autowired
    ObjectMapper json;
    @Autowired
    org.springframework.jdbc.core.JdbcTemplate jdbc;
    @Autowired
    cl.duoc.pasteleria.config.VincularOrdenesAnteriores vincular;
    @Autowired
    ProductoRepository productos;
    @Autowired
    UsuarioRepository usuarios;
    @Autowired
    PasswordEncoder encoder;
    private final HttpClient http = HttpClient.newHttpClient();

    @Test
    void compraAprobadaCongelaPreciosIgnoraIdentidadYRepiteSinDuplicar() throws Exception {
        var comprador = cuenta(Rol.CLIENTE);
        var ajeno = cuenta(Rol.CLIENTE);
        var producto = producto(4);
        String token = login(comprador);
        UUID clave = UUID.randomUUID();
        var body = pedido(producto, "APROBADO", 2, clave);
        body.put("total", 1);
        body.put("email", ajeno.getEmail());
        body.put("descuento", 89999);
        var itemsManipulados = List.of(Map.of("productoId", producto.getId(), "cantidad", 2, "precioUnitario", 1));
        body.put("items", itemsManipulados);
        var cotizacion = respuesta("POST", "/ordenes/cotizacion", token, Map.of("items", itemsManipulados), 200);
        assertEquals(24000, cotizacion.get("subtotal").asInt());
        assertEquals(4000, cotizacion.get("descuento").asInt());
        var orden = respuesta("POST", "/ordenes", token, body, 201);
        assertEquals("APROBADO", orden.get("estadoPago").asText());
        assertEquals("PENDIENTE", orden.get("estado").asText());
        assertEquals(comprador.getEmail(), orden.get("email").asText());
        assertEquals(20000, orden.get("total").asInt());
        assertEquals(10000, orden.at("/items/0/precioUnitario").asInt());
        String id = orden.get("id").asText();
        assertEquals(id, respuesta("POST", "/ordenes", token, body, 201).get("id").asText());
        assertEquals(id,
                respuesta("GET", "/ordenes/mis-compras/solicitudes/" + clave, token, null, 200).get("id").asText());
        assertEquals(2, stock(producto));
        assertEquals(1, respuesta("GET", "/ordenes/mis-compras", token, null, 200).size());
        assertEquals("Calle Dulce 25",
                respuesta("GET", "/ordenes/mis-compras/" + id, token, null, 200).get("direccion").asText());
        assertEquals(0, respuesta("GET", "/ordenes/mis-compras", login(ajeno), null, 200).size());
        respuesta("GET", "/ordenes/mis-compras/" + id, login(ajeno), null, 404);
        respuesta("GET", "/ordenes/" + id, login(ajeno), null, 403);
        body.put("direccion", "Otra dirección");
        respuesta("POST", "/ordenes", token, body, 409);
    }

    @Test
    void rechazoNoDescuentaYNoPermiteDespachar() throws Exception {
        var p = producto(3);
        String token = login(cuenta(Rol.CLIENTE));
        var orden = respuesta("POST", "/ordenes", token, pedido(p, "RECHAZADO", 2, UUID.randomUUID()), 201);
        assertEquals("RECHAZADO", orden.get("estadoPago").asText());
        assertEquals("PAGO_RECHAZADO", orden.get("estado").asText());
        assertEquals(3, stock(p));
        respuesta("PATCH", "/ordenes/" + orden.get("id").asText() + "/estado",
                login(cuenta(Rol.ADMIN)), Map.of("estado", "EN_PREPARACION"), 409);
    }

    @Test
    void validaDireccionCantidadStockYRevierteElPedidoParcial() throws Exception {
        var primero = producto("a-" + UUID.randomUUID(), 3);
        var segundo = producto("z-" + UUID.randomUUID(), 1);
        String token = login(cuenta(Rol.CLIENTE));
        var pedido = pedido(primero, "APROBADO", 2, UUID.randomUUID());
        pedido.remove("direccion");
        assertTrue(respuesta("POST", "/ordenes", token, pedido, 400).get("campos").has("direccion"));
        pedido.put("direccion", "Calle 20");
        pedido.put("items", List.of(linea(primero, 2), linea(segundo, 2)));
        respuesta("POST", "/ordenes", token, pedido, 409);
        assertEquals(3, stock(primero));
        assertEquals(1, stock(segundo));
        pedido.put("items", List.of(linea(primero, 0)));
        respuesta("POST", "/ordenes", token, pedido, 400);
        pedido.put("items", List.of(Map.of("productoId", primero.getId(), "cantidad", 1.5)));
        respuesta("POST", "/ordenes", token, pedido, 400);
        pedido.put("items", List.of(linea(primero, 1)));
        pedido.put("totalEsperado", 9);
        respuesta("POST", "/ordenes", token, pedido, 409);
        assertEquals(3, stock(primero));
        assertEquals(0, respuesta("GET", "/ordenes/mis-compras", token, null, 200).size());
    }

    @Test
    void dosCompradoresCompitenPorLaUltimaUnidad() throws Exception {
        var p = producto(1);
        String a = login(cuenta(Rol.CLIENTE));
        String b = login(cuenta(Rol.CLIENTE));
        try (var ejecutor = Executors.newFixedThreadPool(2)) {
            var barrera = new CyclicBarrier(2);
            Callable<Integer> compraA = () -> {
                barrera.await(5, TimeUnit.SECONDS);
                return enviar("POST", "/ordenes", a, pedido(p, "APROBADO", 1, UUID.randomUUID())).statusCode();
            };
            Callable<Integer> compraB = () -> {
                barrera.await(5, TimeUnit.SECONDS);
                return enviar("POST", "/ordenes", b, pedido(p, "APROBADO", 1, UUID.randomUUID())).statusCode();
            };
            var resultados = ejecutor.invokeAll(List.of(compraA, compraB));
            assertEquals(Set.of(201, 409), Set.of(resultados.get(0).get(), resultados.get(1).get()));
        }
        assertEquals(0, stock(p));
    }

    @Test
    void registroValidaRunFechaYAsignaClienteAunqueSeEnvieRol() throws Exception {
        var registro = new HashMap<String, Object>(Map.of(
                "run", "123456784", "nombre", "Rosa", "apellidos", "Dulce",
                "email", UUID.randomUUID() + "@gmail.com", "direccion", "Calle Dulce 25",
                "fechaNacimiento", "1994-02-28", "password", UUID.randomUUID().toString().substring(0, 10), "rol",
                "ADMIN"));
        registro.put("region", "Valparaíso");
        registro.put("comuna", "Valparaíso");
        assertTrue(respuesta("POST", "/auth/registro", null, registro, 400).at("/campos/run").asText()
                .contains("verificador"));
        registro.put("run", "123456785");
        registro.put("fechaNacimiento", "1994-02-30");
        assertTrue(respuesta("POST", "/auth/registro", null, registro, 400).get("campos").has("fechaNacimiento"));
        registro.put("fechaNacimiento", LocalDate.now().plusDays(3).toString());
        assertTrue(respuesta("POST", "/auth/registro", null, registro, 400).get("campos").has("fechaNacimiento"));
        registro.remove("fechaNacimiento");
        assertTrue(respuesta("POST", "/auth/registro", null, registro, 400)
                .get("campos").has("fechaNacimiento"));

        registro.put("fechaNacimiento", "1994-02-28");
        registro.put("comuna", "Santiago");

        assertTrue(respuesta("POST", "/auth/registro", null, registro, 400)
                .get("campos").has("comuna"));
        registro.put("comuna", "Valparaíso");
        var alta = respuesta("POST", "/auth/registro", null, registro, 201);
        assertEquals("CLIENTE", alta.get("rol").asText());
        var cuenta = usuarios.findByEmail(registro.get("email").toString()).orElseThrow();
        assertEquals(LocalDate.of(1994, 2, 28), cuenta.getFechaNacimiento());
        assertEquals("Valparaíso", cuenta.getComuna());
        var perfil = respuesta("GET", "/auth/me", alta.get("token").asText(), null, 200);
        assertEquals("Valparaíso", perfil.get("region").asText());
        assertEquals("Calle Dulce 25", perfil.get("direccion").asText());
        assertNotEquals(registro.get("password"), cuenta.getPassword());
        assertTrue(encoder.matches(registro.get("password").toString(), cuenta.getPassword()));
        respuesta("POST", "/auth/registro", null, registro, 409);
    }

    @Test
    void contactoConfirmaPersistenciaYRestringeLectura() throws Exception {
        respuesta("POST", "/contacto", null, Map.of("nombre", "Ana", "mensaje", "x".repeat(501)), 400);
        respuesta("POST", "/contacto", null, Map.of("nombre", "Ana", "mensaje", "Hola", "correo", "a@example.org"),
                400);
        var recibo = respuesta("POST", "/contacto", null, Map.of("nombre", "Ana", "mensaje", "Hola"), 201);
        respuesta("GET", "/contacto", null, null, 401);
        for (var rol : List.of(Rol.CLIENTE, Rol.VENDEDOR))
            respuesta("GET", "/contacto", login(cuenta(rol)), null, 403);
        var lista = respuesta("GET", "/contacto", login(cuenta(Rol.ADMIN)), null, 200);
        assertEquals(recibo.get("id"), lista.at("/0/id"));
        assertEquals("Hola", lista.at("/0/mensaje").asText());
    }

    @Test
    void renovarRequiereClaveYRevocaElTokenAnterior() throws Exception {
        var cuenta = cuenta(Rol.CLIENTE);
        var anterior = login(cuenta);
        var datos = Map.of("password", claveDePrueba(cuenta));
        respuesta("POST", "/auth/renovar", null, datos, 401);
        respuesta("POST", "/auth/renovar", anterior, Map.of("password", UUID.randomUUID().toString()), 400);
        var nuevo = respuesta("POST", "/auth/renovar", anterior, datos, 200).get("token").asText();
        assertNotEquals(anterior, nuevo);
        respuesta("GET", "/auth/me", anterior, null, 401);
        respuesta("POST", "/auth/renovar", anterior, datos, 401);
        respuesta("GET", "/auth/me", nuevo, null, 200);
    }

    @Test
    void jwtValidaFirmaVencimientoRolActualYUsuarioEliminado() throws Exception {
        Usuario cuenta = cuenta(Rol.ADMIN);
        String token = login(cuenta);
        assertEquals("ADMIN", respuesta("GET", "/auth/me", token, null, 200).get("rol").asText());
        respuesta("GET", "/auth/me", null, null, 401);
        int firma = token.lastIndexOf('.') + 1;
        String modificado = token.substring(0, firma) + (token.charAt(firma) == 'A' ? "B" : "A")
                + token.substring(firma + 1);
        respuesta("GET", "/auth/me", modificado, null, 401);
        var vencido = new JwtService(CLAVE_JWT, -60000).generar(cuenta);
        respuesta("GET", "/auth/me", vencido, null, 401);
        cuenta.setRol(Rol.CLIENTE);
        usuarios.save(cuenta);
        assertEquals("CLIENTE", respuesta("GET", "/auth/me", token, null, 200).get("rol").asText());
        respuesta("GET", "/usuarios", token, null, 403);
        usuarios.delete(cuenta);
        respuesta("GET", "/auth/me", token, null, 401);
    }

    @Test
    void vendedorSoloLeeYAdministradorPuedeAvanzarLaOrden() throws Exception {
        var p = producto(2);
        String cliente = login(cuenta(Rol.CLIENTE));
        String vendedor = login(cuenta(Rol.VENDEDOR));
        String admin = login(cuenta(Rol.ADMIN));
        String id = respuesta("POST", "/ordenes", cliente, pedido(p, "APROBADO", 1, UUID.randomUUID()), 201).get("id")
                .asText();
        String ruta = "/ordenes/" + id;
        respuesta("GET", ruta, vendedor, null, 200);
        respuesta("GET", "/usuarios", vendedor, null, 403);
        respuesta("DELETE", "/productos/" + p.getId(), vendedor, null, 403);
        respuesta("PATCH", ruta + "/estado", vendedor, Map.of("estado", "EN_PREPARACION"), 403);
        respuesta("GET", "/usuarios", admin, null, 200);
        respuesta("PATCH", ruta + "/estado", admin, Map.of("estado", "ENTREGADA"), 409);
        var actualizada = respuesta("PATCH", ruta + "/estado", admin, Map.of("estado", "EN_PREPARACION"), 200);
        assertEquals("EN_PREPARACION", actualizada.get("estado").asText());
        assertEquals("APROBADO", actualizada.get("estadoPago").asText());
        respuesta("PATCH", ruta + "/estado", admin, Map.of("estado", "EN_PREPARACION"), 200);
        respuesta("PATCH", ruta + "/estado", admin, Map.of("estado", "EN_DESPACHO"), 200);
        respuesta("PATCH", ruta + "/estado", admin, Map.of("estado", "ENTREGADA"), 200);
        respuesta("PATCH", ruta + "/estado", admin, Map.of("estado", "PENDIENTE"), 409);
        respuesta("DELETE", "/productos/" + p.getId(), admin, null, 204);
        respuesta("GET", "/ordenes/mis-compras/" + id, cliente, null, 200);
    }

    @Test
    void crudDeUsuariosConservaCompatibilidadYProtegeLasCuentas() throws Exception {
        var cuentaAdmin = cuenta(Rol.ADMIN);
        String admin = login(cuentaAdmin);
        var datos = new HashMap<String, Object>(Map.of(
                "run", "112223339", "nombre", "Rosa", "apellidos", "Prueba",
                "email", UUID.randomUUID() + "@gmail.com", "direccion", "Calle 25",
                "fechaNacimiento", "1990-03-12", "password", UUID.randomUUID().toString().substring(0, 12),
                "rol", "VENDEDOR"));
        datos.put("region", "Valparaíso");
        datos.put("comuna", "Valparaíso");
        var alta = respuesta("POST", "/usuarios", admin, datos, 201);
        assertEquals("VENDEDOR", alta.get("rol").asText());
        assertFalse(alta.has("password"));
        String ruta = "/usuarios/" + alta.get("id").asText();

        datos.put("run", "156669911");
        datos.put("nombre", "Rosa editada");
        datos.put("email", UUID.randomUUID() + "@gmail.com");
        datos.put("rol", "CLIENTE");
        var actualizada = respuesta("PUT", ruta, admin, datos, 200);
        assertEquals("Rosa editada", actualizada.get("nombre").asText());
        assertEquals("CLIENTE", actualizada.get("rol").asText());
        respuesta("GET", ruta, admin, null, 200);

        datos.put("email", cuentaAdmin.getEmail());
        respuesta("PUT", ruta, admin, datos, 409);
        respuesta("DELETE", "/usuarios/" + cuentaAdmin.getId(), admin, null, 409);
        respuesta("DELETE", "/usuarios/" + cuenta(Rol.ADMIN).getId(), admin, null, 409);
        respuesta("DELETE", ruta, admin, null, 204);
        respuesta("GET", ruta, admin, null, 404);
    }

    @Test
    void administradorPreparaYConfirmaLaOfertaDelCatalogo() throws Exception {
        String admin = login(cuenta(Rol.ADMIN));
        var datos = new HashMap<String, Object>(Map.of("nombre", "Oferta EFT", "categoria", "Tortas",
                "descripcion", "Oferta de prueba", "imagen", "/img/productos/tortaChocolate.jpg",
                "stock", 2, "precio", 8000, "precioAnterior", 9000));
        respuesta("POST", "/productos", admin, datos, 400);
        datos.put("codigo", "EFT-01");
        datos.put("stockCritico", 2);
        datos.remove("imagen");
        datos.put("descripcion", "x".repeat(500));
        datos.put("precio", 0);
        var creada = respuesta("POST", "/productos", admin, datos, 201);
        String ruta = "/productos/" + creada.get("id").asText();
        assertEquals(2, creada.get("stockCritico").asInt());
        assertEquals("/img/productos/tienda.jpg", creada.get("imagen").asText());
        datos.put("precio", 8000.25);
        datos.put("precioAnterior", 5000);
        respuesta("PUT", ruta, admin, datos, 400);
        assertEquals(9000, respuesta("GET", ruta, null, null, 200).get("precioAnterior").asInt());
        datos.put("precioAnterior", 10000);
        datos.put("stock", 3);
        datos.put("activo", false);
        var actualizada = respuesta("PUT", ruta, admin, datos, 200);
        assertEquals(8000.25, actualizada.get("precio").asDouble());
        assertEquals(3, actualizada.get("stock").asInt());
        assertFalse(actualizada.get("activo").asBoolean());
        respuesta("DELETE", ruta, admin, null, 204);
        respuesta("GET", ruta, null, null, 404);
    }

    @Test
    void conservaComprasAnterioresAlMigrarYBloqueaAsociacionesFuturas() throws Exception {
        var cliente = cuenta(Rol.CLIENTE);
        String id = UUID.randomUUID().toString();
        String idHuerfano = UUID.randomUUID().toString();
        String emailSinCuenta = UUID.randomUUID() + "@gmail.com";
        for (var fila : List.of(Map.entry(id, cliente.getEmail()), Map.entry(idHuerfano, emailSinCuenta))) {
            jdbc.update(
                    "insert into ordenes(id, usuario_id, cliente, email, total, estado, fecha) values (?, ?, ?, ?, 3200, 'Pendiente', current_timestamp)",
                    fila.getKey(), fila.getValue(), "Histórico", fila.getValue());
        }
        vincular.run();
        String token = login(cliente);
        var orden = respuesta("GET", "/ordenes/mis-compras/" + id, token, null, 200);
        assertEquals("SIN_REGISTRO", orden.get("estadoPago").asText());
        assertEquals("PENDIENTE", orden.get("estado").asText());
        assertEquals(3200, orden.get("subtotal").asInt());
        assertEquals(0, orden.get("descuento").asInt());
        cliente.setEmail(emailSinCuenta);
        usuarios.save(cliente);
        vincular.run();
        respuesta("GET", "/ordenes/mis-compras/" + idHuerfano, token, null, 404);
        respuesta("GET", "/ordenes/mis-compras/" + id, token, null, 200);
    }

    @Test
    void contratoOpenApiDescribeOperacionesYBearer() throws Exception {
        var spec = http.send(
                HttpRequest.newBuilder(URI.create("http://localhost:" + puerto + "/v3/api-docs")).GET().build(),
                HttpResponse.BodyHandlers.ofString());
        assertEquals(200, spec.statusCode());
        var documento = json.readTree(spec.body());
        assertEquals("bearer", documento.at("/components/securitySchemes/bearerAuth/scheme").asText());
        assertEquals("Simular pago y registrar la orden",
                documento.at("/paths/~1api~1v1~1ordenes/post/summary").asText());
        assertTrue(documento.at("/paths/~1api~1v1~1ordenes/post/security/0").has("bearerAuth"));
    }

    private Usuario cuenta(Rol rol) {
        Usuario usuario = new Usuario();
        usuario.setNombre("Cuenta " + rol);
        usuario.setEmail(UUID.randomUUID() + "@gmail.com");
        usuario.setPassword(encoder.encode(claveDePrueba(usuario)));
        usuario.setRol(rol);
        return usuarios.save(usuario);
    }

    private String claveDePrueba(Usuario cuenta) {
        return cuenta.getEmail().substring(0, 18);
    }

    private Producto producto(int stock) {
        return producto(UUID.randomUUID().toString(), stock);
    }

    private Producto producto(String id, int stock) {
        Producto p = new Producto();
        p.setId(id);
        p.setNombre("Torta de prueba");
        p.setCategoria("Tortas");
        p.setPrecio(java.math.BigDecimal.valueOf(10000));
        p.setPrecioAnterior(java.math.BigDecimal.valueOf(12000));
        p.setStock(stock);
        return productos.save(p);
    }

    private int stock(Producto p) {
        return productos.findById(p.getId()).orElseThrow().getStock();
    }

    private Map<String, Object> linea(Producto p, int cantidad) {
        return Map.of("productoId", p.getId(), "cantidad", cantidad);
    }

    private Map<String, Object> pedido(Producto p, String pago, int cantidad, UUID clave) {
        return new HashMap<>(Map.of("direccion", "Calle Dulce 25", "pagoSimulado", pago,
                "items", List.of(linea(p, cantidad)), "claveSolicitud", clave));
    }

    private String login(Usuario cuenta) throws Exception {
        return respuesta("POST", "/auth/login", null,
                Map.of("email", cuenta.getEmail(), "password", claveDePrueba(cuenta)), 200).get("token").asText();
    }

    private JsonNode respuesta(String metodo, String ruta, String token, Object body, int status) throws Exception {
        var respuesta = enviar(metodo, ruta, token, body);
        assertEquals(status, respuesta.statusCode(), metodo + " " + ruta + " -> " + respuesta.body());
        return respuesta.body().isBlank() ? null : json.readTree(respuesta.body());
    }

    private HttpResponse<String> enviar(String metodo, String ruta, String token, Object body) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + puerto + "/api/v1" + ruta));
        if (token != null)
            req.header("Authorization", "Bearer " + token);
        req.method(metodo, body == null ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body)));
        if (body != null)
            req.header("Content-Type", "application/json");
        return http.send(req.build(), HttpResponse.BodyHandlers.ofString());
    }
}
