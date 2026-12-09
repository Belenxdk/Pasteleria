package cl.duoc.pasteleria.dto;

import cl.duoc.pasteleria.modelo.ItemOrden;
import java.util.List;

public record Cotizacion(List<ItemOrden> items, int subtotal, int descuento, int total) {}
