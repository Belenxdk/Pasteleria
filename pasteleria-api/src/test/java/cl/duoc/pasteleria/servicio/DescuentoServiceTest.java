package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.modelo.Producto;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class DescuentoServiceTest {
    private final DescuentoService servicio = new DescuentoService();

    @Test
    void aplicaOfertaValidaPorCantidad() {
        Producto producto = new Producto();
        producto.setPrecio(9000);
        producto.setPrecioAnterior(10000);
        var linea = servicio.calcularLinea(producto, 3);
        assertEquals(3000, linea.getDescuento());
        assertEquals(27000, linea.getSubtotal());
        assertEquals(9000, linea.getPrecioUnitario());
    }

    @Test
    void noAplicaOfertasAusentesNiPreciosAnterioresInvalidos() {
        Producto producto = new Producto();
        producto.setPrecio(9000);
        assertEquals(0, servicio.calcularLinea(producto, 1).getDescuento());
        producto.setPrecioAnterior(9000);
        assertEquals(0, servicio.calcularLinea(producto, 1).getDescuento());
        producto.setPrecioAnterior(8000);
        assertEquals(0, servicio.calcularLinea(producto, 2).getDescuento());
    }
}
