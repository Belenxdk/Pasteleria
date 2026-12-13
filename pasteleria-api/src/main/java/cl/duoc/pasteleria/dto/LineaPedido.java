package cl.duoc.pasteleria.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

public record LineaPedido(
        @NotBlank @Size(max = 100) @Schema(example = "torta-chocolate") String productoId,
        @NotNull @Min(1) @Max(10000) @Schema(example = "1") Integer cantidad
) {}
