package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.modelo.ItemOrden;
import cl.duoc.pasteleria.modelo.Producto;
import org.springframework.stereotype.Service;

@Service
public class DescuentoService {

    public ItemOrden calcularLinea(Producto producto, int cantidad) {
        int precio = producto.getPrecio();
        Integer anterior = producto.getPrecioAnterior();
        int oferta = anterior != null && anterior > precio ? anterior - precio : 0;
        return new ItemOrden(producto.getId(), producto.getNombre(), precio, cantidad,
                Math.multiplyExact(precio, cantidad), Math.multiplyExact(oferta, cantidad));
    }
}
