package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.dto.*;
import cl.duoc.pasteleria.error.*;
import cl.duoc.pasteleria.modelo.*;
import cl.duoc.pasteleria.repositorio.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;

@Service
public class OrdenService {
    private final ProductoRepository productos;
    private final OrdenRepository ordenes;
    private final UsuarioRepository usuarios;
    private final DescuentoService descuentos;

    public OrdenService(ProductoRepository productos, OrdenRepository ordenes,
                        UsuarioRepository usuarios, DescuentoService descuentos) {
        this.productos = productos;
        this.ordenes = ordenes;
        this.usuarios = usuarios;
        this.descuentos = descuentos;
    }

    @Transactional(readOnly = true)
    public Cotizacion cotizar(CotizacionRequest solicitud) {
        return calcular(cantidades(solicitud.items()), productos::findById, false);
    }

    @Transactional
    public Orden crear(Long compradorId, PedidoRequest solicitud) {
        if (solicitud.pagoSimulado() == EstadoPago.SIN_REGISTRO) {
            throw new CampoInvalidoException("pagoSimulado", "Selecciona aprobado o rechazado");
        }

        // Serializa intentos del mismo comprador antes de consultar la clave.
        Usuario comprador = usuarios.bloquearPorId(compradorId)
                .orElseThrow(CredencialesInvalidasException::new);
        if (comprador.getRol() != Rol.CLIENTE && comprador.getRol() != Rol.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Tu cuenta no tiene permiso para comprar");
        }
        String direccion = solicitud.direccion().strip();
        String clave = solicitud.claveSolicitud().toString();
        Map<String, Integer> cantidades = cantidades(solicitud.items());
        String huella = huella(solicitud, direccion, cantidades);
        Optional<Orden> existente = ordenes.findByCompradorIdAndClaveSolicitud(compradorId, clave);
        if (existente.isPresent()) {
            Orden orden = existente.get();
            if (!huella.equals(orden.getHuellaSolicitud())) {
                throw new ConflictoException("La clave de solicitud ya pertenece a otro intento de compra");
            }
            return orden;
        }

        boolean aprobado = solicitud.pagoSimulado() == EstadoPago.APROBADO;
        Cotizacion cotizacion = calcular(cantidades, productos::bloquearPorId, aprobado);
        if (solicitud.totalEsperado() != null && solicitud.totalEsperado() != cotizacion.total()) {
            throw new ConflictoException("Cambió el precio de la compra. Actualiza la cotización antes de pagar.");
        }
        return ordenes.save(new Orden(UUID.randomUUID().toString(), comprador, direccion, clave, huella,
                solicitud.pagoSimulado(), LocalDateTime.now(), cotizacion.items(), cotizacion.subtotal(),
                cotizacion.descuento(), cotizacion.total()));
    }

    private Map<String, Integer> cantidades(List<LineaPedido> items) {
        // El orden estable de los IDs evita invertir el orden de los bloqueos.
        Map<String, Integer> cantidades = new TreeMap<>();
        for (LineaPedido linea : items) {
            cantidades.merge(linea.productoId(), linea.cantidad(), Integer::sum);
        }
        return cantidades;
    }

    private Cotizacion calcular(Map<String, Integer> cantidades,
                                Function<String, Optional<Producto>> buscar, boolean descontarStock) {
        List<ItemOrden> detalle = new ArrayList<>();
        int total = 0;
        int descuento = 0;
        try {
            for (var entrada : cantidades.entrySet()) {
                Producto producto = buscar.apply(entrada.getKey())
                        .filter(p -> Boolean.TRUE.equals(p.getActivo()))
                        .orElseThrow(() -> new RecursoNoEncontradoException(
                                "El producto " + entrada.getKey() + " ya no está disponible"));
                int cantidad = entrada.getValue();
                if (cantidad > producto.getStock()) {
                    throw new StockInsuficienteException("Stock insuficiente para «" + producto.getNombre()
                            + "». Quedan " + producto.getStock() + " unidades.");
                }
                ItemOrden item = descuentos.calcularLinea(producto, cantidad);
                total = Math.addExact(total, item.getSubtotal());
                descuento = Math.addExact(descuento, item.getDescuento());
                detalle.add(item);
                if (descontarStock) producto.setStock(producto.getStock() - cantidad);
            }
            return new Cotizacion(detalle, Math.addExact(total, descuento), descuento, total);
        } catch (ArithmeticException ex) {
            throw new CampoInvalidoException("items", "El monto del pedido supera el máximo permitido");
        }
    }

    private String huella(PedidoRequest solicitud, String direccion, Map<String, Integer> cantidades) {
        StringBuilder datos = new StringBuilder()
                .append(solicitud.pagoSimulado()).append('|').append(solicitud.totalEsperado()).append('|')
                .append(direccion.length()).append(':').append(direccion);
        cantidades.forEach((id, cantidad) ->
                datos.append('|').append(id.length()).append(':').append(id).append('=').append(cantidad));
        try {
            byte[] resumen = MessageDigest.getInstance("SHA-256").digest(datos.toString().getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(resumen);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

    @Transactional(readOnly = true)
    public List<Orden> listar() {
        return ordenes.findAllByOrderByFechaDescIdDesc();
    }

    @Transactional(readOnly = true)
    public List<Orden> listarPropias(Long compradorId) {
        return ordenes.findByCompradorIdOrderByFechaDescIdDesc(compradorId);
    }

    @Transactional(readOnly = true)
    public Orden obtenerPropia(Long compradorId, String id) {
        return ordenes.findByIdAndCompradorId(id, compradorId)
                .orElseThrow(() -> noEncontrada(id));
    }

    @Transactional(readOnly = true)
    public Orden obtenerPorSolicitud(Long compradorId, UUID clave) {
        return ordenes.findByCompradorIdAndClaveSolicitud(compradorId, clave.toString())
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe un intento registrado para esta solicitud"));
    }

    @Transactional(readOnly = true)
    public Orden obtener(String id) {
        return ordenes.findById(id).orElseThrow(() -> noEncontrada(id));
    }

    @Transactional
    public Orden cambiarEstado(String id, EstadoOrden destino) {
        Orden orden = ordenes.bloquearPorId(id).orElseThrow(() -> noEncontrada(id));
        if (orden.getEstado() == destino) return orden;
        if (!orden.getEstado().siguientes().contains(destino)) {
            throw new ConflictoException("La orden no puede pasar de " + orden.getEstado() + " a " + destino);
        }
        orden.cambiarEstado(destino);
        return orden;
    }

    private RecursoNoEncontradoException noEncontrada(String id) {
        return new RecursoNoEncontradoException("La orden " + id + " no existe");
    }
}
