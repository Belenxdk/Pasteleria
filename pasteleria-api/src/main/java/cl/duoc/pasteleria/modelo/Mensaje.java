package cl.duoc.pasteleria.modelo;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class Mensaje {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nombre;
    private String correo;
    private String telefono;
    private String asunto;
    @Column(length = 500)
    private String mensaje;
    private Instant fecha;

    protected Mensaje() {}

    public Mensaje(String nombre, String correo, String telefono, String asunto, String mensaje) {
        this.nombre = nombre.strip();
        this.correo = correo;
        this.telefono = telefono;
        this.asunto = asunto;
        this.mensaje = mensaje.strip();
        this.fecha = Instant.now();
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getCorreo() { return correo; }
    public String getTelefono() { return telefono; }
    public String getAsunto() { return asunto; }
    public String getMensaje() { return mensaje; }
    public Instant getFecha() { return fecha; }
}
