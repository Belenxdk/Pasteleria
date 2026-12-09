package cl.duoc.pasteleria.modelo;

import jakarta.persistence.Embeddable;

@Embeddable
public class ItemOrden {
    private String productoId;
    private String nombre;
    private Integer precioUnitario;
    private Integer cantidad;
    private Integer subtotal;
    private Integer descuento;

    protected ItemOrden() {}

    public ItemOrden(String productoId, String nombre, int precioUnitario, int cantidad, int subtotal, int descuento) {
        this.productoId = productoId;
        this.nombre = nombre;
        this.precioUnitario = precioUnitario;
        this.cantidad = cantidad;
        this.subtotal = subtotal;
        this.descuento = descuento;
    }

    public String getProductoId() { return productoId; }
    public String getNombre() { return nombre; }
    public Integer getPrecioUnitario() { return precioUnitario; }
    public Integer getCantidad() { return cantidad; }
    public Integer getSubtotal() { return subtotal; }
    public int getDescuento() { return descuento == null ? 0 : descuento; }
}
