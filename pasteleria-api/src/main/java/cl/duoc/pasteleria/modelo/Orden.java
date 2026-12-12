package cl.duoc.pasteleria.modelo;

import java.math.BigDecimal;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ordenes", uniqueConstraints = @UniqueConstraint(
        name = "uk_orden_comprador_solicitud", columnNames = {"comprador_id", "clave_solicitud"}))
public class Orden {
    @Id
    private String id;
    private String usuarioId;
    @Column(name = "comprador_id")
    private Long compradorId;
    @Column(name = "clave_solicitud", length = 36)
    private String claveSolicitud;
    @Column(length = 64)
    private String huellaSolicitud;
    private String cliente;
    private String email;
    @Column(length = 900)
    private String direccion;
    @jakarta.persistence.Column(precision = 24, scale = 2)
    private BigDecimal total;
    @jakarta.persistence.Column(precision = 24, scale = 2)
    private BigDecimal subtotal;
    @jakarta.persistence.Column(precision = 24, scale = 2)
    private BigDecimal descuento;
    private String estado;
    @Enumerated(EnumType.STRING)
    private EstadoPago estadoPago;
    private LocalDateTime fecha;

    @ElementCollection(fetch = FetchType.EAGER)
    private List<ItemOrden> items = new ArrayList<>();

    protected Orden() {}

    public Orden(String id, Usuario comprador, String direccion, String claveSolicitud, String huellaSolicitud,
                 EstadoPago estadoPago, LocalDateTime fecha, List<ItemOrden> items, BigDecimal subtotal,
                 BigDecimal descuento, BigDecimal total) {
        this.id = id;
        this.compradorId = comprador.getId();
        this.usuarioId = comprador.getEmail();
        this.cliente = comprador.getNombre() + (comprador.getApellidos() == null ? "" : " " + comprador.getApellidos());
        this.email = comprador.getEmail();
        this.direccion = direccion;
        this.claveSolicitud = claveSolicitud;
        this.huellaSolicitud = huellaSolicitud;
        this.estadoPago = estadoPago;
        this.estado = (estadoPago == EstadoPago.APROBADO ? EstadoOrden.PENDIENTE : EstadoOrden.PAGO_RECHAZADO).name();
        this.fecha = fecha;
        this.items.addAll(items);
        this.subtotal = subtotal;
        this.descuento = descuento;
        this.total = total;
    }

    public String getId() { return id; }
    public String getUsuarioId() { return usuarioId; }
    public void vincularComprador(Long id) { this.compradorId = id; }
    public String getHuellaSolicitud() { return huellaSolicitud; }
    public String getCliente() { return cliente; }
    public String getEmail() { return email; }
    public String getDireccion() { return direccion; }
    public BigDecimal getTotal() { return total; }
    public BigDecimal getSubtotal() { return subtotal == null ? total : subtotal; }
    public BigDecimal getDescuento() { return descuento == null ? BigDecimal.ZERO : descuento; }
    public EstadoOrden getEstado() {
        return estado == null || estado.equals("Pendiente") ? EstadoOrden.PENDIENTE : EstadoOrden.valueOf(estado);
    }
    public void cambiarEstado(EstadoOrden nuevo) { this.estado = nuevo.name(); }
    public EstadoPago getEstadoPago() { return estadoPago == null ? EstadoPago.SIN_REGISTRO : estadoPago; }
    public LocalDateTime getFecha() { return fecha; }
    public List<ItemOrden> getItems() { return items; }
}
