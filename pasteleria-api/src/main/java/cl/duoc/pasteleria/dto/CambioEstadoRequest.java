package cl.duoc.pasteleria.dto;

import cl.duoc.pasteleria.modelo.EstadoOrden;
import jakarta.validation.constraints.NotNull;

public record CambioEstadoRequest(@NotNull EstadoOrden estado) {}
