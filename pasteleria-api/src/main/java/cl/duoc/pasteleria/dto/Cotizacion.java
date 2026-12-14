package cl.duoc.pasteleria.dto;

import java.math.BigDecimal;
import cl.duoc.pasteleria.modelo.ItemOrden;
import java.util.List;

public record Cotizacion(List<ItemOrden> items, BigDecimal subtotal, BigDecimal descuento, BigDecimal total) {}
