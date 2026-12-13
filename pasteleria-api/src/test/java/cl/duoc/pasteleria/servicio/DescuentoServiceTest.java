package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.modelo.Producto;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class DescuentoServiceTest {
    private final DescuentoService servicio = new DescuentoService();

    @Test
    void aplicaOfertaValidaPorCantidad() {
        Producto producto = new Producto();
        producto.setPrecio(java.math.BigDecimal.valueOf(9000));
        producto.setPrecioAnterior(java.math.BigDecimal.valueOf(10000));
        var linea = servicio.calcularLinea(producto, 3);
        assertEquals(java.math.BigDecimal.valueOf(3000), linea.getDescuento());
        assertEquals(java.math.BigDecimal.valueOf(27000), linea.getSubtotal());
        assertEquals(java.math.BigDecimal.valueOf(9000), linea.getPrecioUnitario());
    }

    @Test
    void noAplicaOfertasAusentesNiPreciosAnterioresInvalidos() {
        Producto producto = new Producto();
        producto.setPrecio(java.math.BigDecimal.valueOf(9000));
        assertEquals(java.math.BigDecimal.valueOf(0), servicio.calcularLinea(producto, 1).getDescuento());
        producto.setPrecioAnterior(java.math.BigDecimal.valueOf(9000));
        assertEquals(java.math.BigDecimal.valueOf(0), servicio.calcularLinea(producto, 1).getDescuento());
        producto.setPrecioAnterior(java.math.BigDecimal.valueOf(8000));
        assertEquals(java.math.BigDecimal.valueOf(0), servicio.calcularLinea(producto, 2).getDescuento());
    }
}
