package cl.duoc.pasteleria.modelo;

import java.util.List;

public enum EstadoOrden {
    PENDIENTE, EN_PREPARACION, EN_DESPACHO, ENTREGADA, PAGO_RECHAZADO;

    public List<EstadoOrden> siguientes() {
        return switch (this) {
            case PENDIENTE -> List.of(EN_PREPARACION);
            case EN_PREPARACION -> List.of(EN_DESPACHO);
            case EN_DESPACHO -> List.of(ENTREGADA);
            case ENTREGADA, PAGO_RECHAZADO -> List.of();
        };
    }
}
