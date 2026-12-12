package cl.duoc.pasteleria.servicio;

import java.math.BigDecimal;
import cl.duoc.pasteleria.modelo.ItemOrden;
import cl.duoc.pasteleria.modelo.Producto;
import org.springframework.stereotype.Service;

@Service
public class DescuentoService {

    public ItemOrden calcularLinea(Producto producto, int cantidad) {
        BigDecimal precio = producto.getPrecio();
        BigDecimal anterior = producto.getPrecioAnterior();
        BigDecimal oferta = anterior != null && anterior.compareTo(precio) > 0
                ? anterior.subtract(precio) : BigDecimal.ZERO;
        return new ItemOrden(producto.getId(), producto.getNombre(), precio, cantidad,
                precio.multiply(BigDecimal.valueOf(cantidad)), oferta.multiply(BigDecimal.valueOf(cantidad)));
    }
}
