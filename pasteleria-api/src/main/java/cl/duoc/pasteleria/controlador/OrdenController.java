package cl.duoc.pasteleria.controlador;

import cl.duoc.pasteleria.dto.*;
import cl.duoc.pasteleria.servicio.OrdenService;
import io.swagger.v3.oas.annotations.*;
import cl.duoc.pasteleria.error.ErrorApi;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ordenes")
@Tag(name = "Órdenes", description = "Cotización, simulación de pagos, historial y seguimiento de pedidos.")
@SecurityRequirement(name = "bearerAuth")
@ApiResponse(responseCode = "401", description = "Token ausente o inválido",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
@ApiResponse(responseCode = "403", description = "Rol sin permiso",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
public class OrdenController {
    private final OrdenService servicio;

    public OrdenController(OrdenService servicio) {
        this.servicio = servicio;
    }

    @Operation(summary = "Simular pago y registrar la orden",
            description = "CLIENTE o ADMIN. Use un UUID en claveSolicitud. Un reintento idéntico devuelve la orden previa. Campo pagoSimulado: APROBADO o RECHAZADO. No se procesan datos bancarios.")
    @ApiResponse(responseCode = "201", description = "Resultado de la simulación y orden registrada o recuperada")
    @ApiResponse(responseCode = "400", description = "Dirección, líneas o simulación inv?lidas",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @ApiResponse(responseCode = "404", description = "Producto inexistente o inactivo",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @ApiResponse(responseCode = "409", description = "Stock insuficiente, cotización cambió o clave reutilizada con otros datos",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrdenRespuesta crear(@AuthenticationPrincipal SesionRespuesta sesion,
                                @Valid @RequestBody PedidoRequest solicitud) {
        return OrdenRespuesta.de(servicio.crear(sesion.id(), solicitud));
    }

    @Operation(summary = "Cotizar la compra", description = "CLIENTE o ADMIN. Consulta productos activos, stock, ofertas y total, sin reservar existencias.")
    @ApiResponse(responseCode = "200", description = "Desglose de precios vigentes en CLP")
    @ApiResponse(responseCode = "400", description = "Líneas inv?lidas",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @ApiResponse(responseCode = "404", description = "Producto inexistente o inactivo",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @ApiResponse(responseCode = "409", description = "Stock insuficiente",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @PostMapping("/cotizacion")
    public Cotizacion cotizar(@Valid @RequestBody CotizacionRequest solicitud) {
        return servicio.cotizar(solicitud);
    }

    @Operation(summary = "Listar mis compras", description = "CLIENTE o ADMIN. Historial propio en orden descendente, con el resultado de cada intento.")
    @ApiResponse(responseCode = "200", description = "Lista de órdenes del usuario autenticado")
    @GetMapping("/mis-compras")
    public List<OrdenRespuesta> propias(@AuthenticationPrincipal SesionRespuesta sesion) {
        return servicio.listarPropias(sesion.id()).stream().map(OrdenRespuesta::de).toList();
    }

    @Operation(summary = "Consultar una compra propia", description = "CLIENTE o ADMIN. El identificador se busca junto al comprador autenticado.")
    @ApiResponse(responseCode = "200", description = "Orden propia con detalle de ítems")
    @ApiResponse(responseCode = "404", description = "Orden inexistente o perteneciente a otra cuenta",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @GetMapping("/mis-compras/{id}")
    public OrdenRespuesta detallePropio(@AuthenticationPrincipal SesionRespuesta sesion,
                                      @Parameter(description = "UUID de la orden") @PathVariable String id) {
        return OrdenRespuesta.de(servicio.obtenerPropia(sesion.id(), id));
    }

    @Operation(summary = "Recuperar un intento de compra",
            description = "CLIENTE o ADMIN. Recupera su propio intento por UUID de solicitud tras una interrupción de red.")
    @ApiResponse(responseCode = "200", description = "El intento ya se registró")
    @ApiResponse(responseCode = "404", description = "No existe un intento registrado para esta cuenta y UUID",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @GetMapping("/mis-compras/solicitudes/{clave}")
    public OrdenRespuesta porSolicitud(@AuthenticationPrincipal SesionRespuesta sesion,
                                       @Parameter(description = "UUID enviado en claveSolicitud")
                                       @PathVariable java.util.UUID clave) {
        return OrdenRespuesta.de(servicio.obtenerPorSolicitud(sesion.id(), clave));
    }

    @Operation(summary = "Listar órdenes", description = "ADMIN y VENDEDOR. Devuelve todas las órdenes, de la más reciente a la más antigua.")
    @ApiResponse(responseCode = "200", description = "Listado de órdenes")
    @GetMapping
    public List<OrdenRespuesta> listar() {
        return servicio.listar().stream().map(OrdenRespuesta::de).toList();
    }

    @Operation(summary = "Consultar una orden", description = "ADMIN y VENDEDOR. Devuelve comprador, dirección, importes y estados.")
    @ApiResponse(responseCode = "200", description = "Detalle de la orden")
    @ApiResponse(responseCode = "404", description = "Orden inexistente",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @GetMapping("/{id}")
    public OrdenRespuesta detalle(@Parameter(description = "UUID de la orden") @PathVariable String id) {
        return OrdenRespuesta.de(servicio.obtener(id));
    }

    @Operation(summary = "Cambiar el estado de despacho", description = "ADMIN. Avanza de PENDIENTE a EN_PREPARACION, EN_DESPACHO y ENTREGADA. El estado del pago se conserva.")
    @ApiResponse(responseCode = "200", description = "Orden actualizada")
    @ApiResponse(responseCode = "400", description = "Estado no reconocido",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @ApiResponse(responseCode = "404", description = "Orden inexistente",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @ApiResponse(responseCode = "409", description = "Transición no permitida",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @PatchMapping("/{id}/estado")
    public OrdenRespuesta cambiarEstado(@Parameter(description = "UUID de la orden") @PathVariable String id,
                                       @Valid @RequestBody CambioEstadoRequest solicitud) {
        return OrdenRespuesta.de(servicio.cambiarEstado(id, solicitud.estado()));
    }
}
