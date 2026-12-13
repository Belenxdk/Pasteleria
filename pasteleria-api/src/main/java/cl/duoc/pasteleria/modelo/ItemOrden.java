package cl.duoc.pasteleria.modelo;

import java.math.BigDecimal;
import jakarta.persistence.Embeddable;

@Embeddable
public class ItemOrden {
    private String productoId;
    private String nombre;
    @jakarta.persistence.Column(precision = 24, scale = 2)
    private BigDecimal precioUnitario;
    private Integer cantidad;
    @jakarta.persistence.Column(precision = 24, scale = 2)
    private BigDecimal subtotal;
    @jakarta.persistence.Column(precision = 24, scale = 2)
    private BigDecimal descuento;

    protected ItemOrden() {}

    public ItemOrden(String productoId, String nombre, BigDecimal precioUnitario, int cantidad, BigDecimal subtotal, BigDecimal descuento) {
        this.productoId = productoId;
        this.nombre = nombre;
        this.precioUnitario = precioUnitario;
        this.cantidad = cantidad;
        this.subtotal = subtotal;
        this.descuento = descuento;
    }

    public String getProductoId() { return productoId; }
    public String getNombre() { return nombre; }
    public BigDecimal getPrecioUnitario() { return precioUnitario; }
    public Integer getCantidad() { return cantidad; }
    public BigDecimal getSubtotal() { return subtotal; }
    public BigDecimal getDescuento() { return descuento == null ? BigDecimal.ZERO : descuento; }
}
