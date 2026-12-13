package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.dto.LineaPedido;
import cl.duoc.pasteleria.dto.PedidoRequest;
import cl.duoc.pasteleria.error.*;
import cl.duoc.pasteleria.modelo.*;
import cl.duoc.pasteleria.repositorio.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrdenServiceTest {
    @Mock private ProductoRepository productos;
    @Mock private OrdenRepository ordenes;
    @Mock private UsuarioRepository usuarios;
    private OrdenService servicio;
    private Producto producto;

    @BeforeEach
    void preparar() {
        servicio = new OrdenService(productos, ordenes, usuarios, new DescuentoService());
        producto = new Producto();
        producto.setId("torta");
        producto.setNombre("Torta");
        producto.setStock(4);
        producto.setPrecio(java.math.BigDecimal.valueOf(1000));
        producto.setPrecioAnterior(java.math.BigDecimal.valueOf(1200));
    }

    private PedidoRequest pedido(EstadoPago estado, int cantidad, Integer total, UUID clave) {
        return new PedidoRequest("Calle Dulce 25", List.of(new LineaPedido("torta", cantidad)), estado, clave, total == null ? null : java.math.BigDecimal.valueOf(total));
    }

    private void compradorAutorizado() {
        Usuario comprador = new Usuario();
        comprador.setId(1L);
        comprador.setEmail("cliente@example.test");
        comprador.setRol(Rol.CLIENTE);
        when(usuarios.bloquearPorId(1L)).thenReturn(Optional.of(comprador));
    }

    @Test
    void agrupaProductosYAplicaPrecioVigente() {
        compradorAutorizado();
        when(productos.bloquearPorId("torta")).thenReturn(Optional.of(producto));
        when(ordenes.save(any())).thenAnswer(call -> call.getArgument(0));
        var solicitud = new PedidoRequest("Calle Dulce 25",
                List.of(new LineaPedido("torta", 1), new LineaPedido("torta", 2)),
                EstadoPago.APROBADO, UUID.randomUUID(), java.math.BigDecimal.valueOf(3000));

        Orden orden = servicio.crear(1L, solicitud);

        assertEquals(1, producto.getStock());
        assertEquals(1, orden.getItems().size());
        assertEquals(3, orden.getItems().getFirst().getCantidad());
        assertEquals(java.math.BigDecimal.valueOf(3600), orden.getSubtotal());
        assertEquals(java.math.BigDecimal.valueOf(600), orden.getDescuento());
        assertEquals(java.math.BigDecimal.valueOf(3000), orden.getTotal());
        assertEquals(EstadoOrden.PENDIENTE, orden.getEstado());
        assertEquals(EstadoPago.APROBADO, orden.getEstadoPago());
    }

    @Test
    void rechazoPersisteSinModificarExistencias() {
        compradorAutorizado();
        when(productos.bloquearPorId("torta")).thenReturn(Optional.of(producto));
        when(ordenes.save(any())).thenAnswer(call -> call.getArgument(0));
        Orden orden = servicio.crear(1L, pedido(EstadoPago.RECHAZADO, 2, 2000, UUID.randomUUID()));
        assertEquals(4, producto.getStock());
        assertEquals(EstadoOrden.PAGO_RECHAZADO, orden.getEstado());
        assertEquals(EstadoPago.RECHAZADO, orden.getEstadoPago());
        verify(ordenes).save(orden);
    }

    @Test
    void claveDuplicadaDevuelveMismaOrdenYColisionRechaza() {
        compradorAutorizado();
        UUID clave = UUID.randomUUID();
        PedidoRequest solicitud = pedido(EstadoPago.APROBADO, 2, null, clave);
        when(productos.bloquearPorId("torta")).thenReturn(Optional.of(producto));
        when(ordenes.save(any())).thenAnswer(call -> call.getArgument(0));
        Orden orden = servicio.crear(1L, solicitud);
        when(ordenes.findByCompradorIdAndClaveSolicitud(1L, clave.toString())).thenReturn(Optional.of(orden));

        assertSame(orden, servicio.crear(1L, solicitud));
        assertThrows(ConflictoException.class, () -> servicio.crear(1L, pedido(EstadoPago.RECHAZADO, 2, null, clave)));
        verify(ordenes, times(1)).save(any());
        assertEquals(2, producto.getStock());
    }

    @Test
    void productoInactivoEsInaccesible() {
        compradorAutorizado();
        producto.setActivo(false);
        when(productos.bloquearPorId("torta")).thenReturn(Optional.of(producto));
        var solicitud = pedido(EstadoPago.APROBADO, 1, null, UUID.randomUUID());
        assertThrows(RecursoNoEncontradoException.class, () -> servicio.crear(1L, solicitud));
        verify(ordenes, never()).save(any());
    }

    @Test
    void precioDesactualizadoImpideGuardarLaOrden() {
        compradorAutorizado();
        when(productos.bloquearPorId("torta")).thenReturn(Optional.of(producto));
        var solicitud = pedido(EstadoPago.APROBADO, 1, 1, UUID.randomUUID());
        assertThrows(ConflictoException.class, () -> servicio.crear(1L, solicitud));
        verify(ordenes, never()).save(any());
    }
}
