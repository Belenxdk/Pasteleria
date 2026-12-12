package cl.duoc.pasteleria.dto;

import java.math.BigDecimal;
import cl.duoc.pasteleria.modelo.EstadoPago;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import java.util.UUID;

@Schema(description = "Solicitud de pago simulado. El servidor calcula el precio y obtiene el comprador de la sesión.")
public record PedidoRequest(
        @NotBlank(message = "La dirección de entrega es obligatoria") @Size(max = 900)
        @Schema(example = "Calle Dulce 25, Santiago") String direccion,
        @NotEmpty @Size(max = 100) List<@NotNull @Valid LineaPedido> items,
        @NotNull @Schema(allowableValues = {"APROBADO", "RECHAZADO"}, example = "APROBADO")
        EstadoPago pagoSimulado,
        @NotNull @Schema(description = "UUID nuevo por intento. Reutilícelo al reintentar la misma solicitud.")
        UUID claveSolicitud,
        @PositiveOrZero @Schema(description = "Total mostrado por la cotización, para confirmar que el precio sigue vigente.")
        BigDecimal totalEsperado
) {}
