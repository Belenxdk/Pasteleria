package cl.duoc.pasteleria.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record CotizacionRequest(@NotEmpty @Size(max = 100) List<@NotNull @Valid LineaPedido> items) {}
