package cl.duoc.pasteleria.dto;

import java.math.BigDecimal;
import cl.duoc.pasteleria.modelo.*;
import java.time.LocalDateTime;
import java.util.List;

public record OrdenRespuesta(String id, String cliente, String email, String direccion,
                             LocalDateTime fecha, List<ItemOrden> items, BigDecimal subtotal,
                             BigDecimal descuento, BigDecimal total, EstadoOrden estado, EstadoPago estadoPago,
                             List<EstadoOrden> siguientesEstados) {

    public static OrdenRespuesta de(Orden orden) {
        EstadoOrden estado = orden.getEstado();
        return new OrdenRespuesta(orden.getId(), orden.getCliente(), orden.getEmail(), orden.getDireccion(),
                orden.getFecha(), orden.getItems(), orden.getSubtotal(), orden.getDescuento(), orden.getTotal(),
                estado, orden.getEstadoPago(), estado.siguientes());
    }
}
