package cl.duoc.pasteleria.modelo;


import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.Set;

@Entity
@Table(name = "usuarios")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    // Nullable para no perder las cuentas antiguas, creadas antes de este cambio.
    @Column(unique = true, length = 9)
    private String run;

    @Column(length = 100)
    private String apellidos;

    @Column(length = 300)
    private String direccion;
    private String region;
    private String comuna;

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }
    public String getComuna() { return comuna; }
    public void setComuna(String comuna) { this.comuna = comuna; }

    private LocalDate fechaNacimiento;
    private Boolean credencialConfigurada;
    private String versionSesion;

    public String getVersionSesion() { return versionSesion; }
    public void revocarSesiones() { versionSesion = java.util.UUID.randomUUID().toString(); }

    private static final Set<String> CUENTAS_INICIALES = Set.of(
            "admin@milsabores.cl", "vendedor@milsabores.cl", "cliente@milsabores.cl");

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    private Rol rol;

    public Usuario(){
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getRun() { return run; }
    public void setRun(String run) { this.run = run; }

    public String getApellidos() { return apellidos; }
    public void setApellidos(String apellidos) { this.apellidos = apellidos; }

    public String getDireccion() { return direccion; }
    public void setDireccion(String direccion) { this.direccion = direccion; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public LocalDate getFechaNacimiento() { return fechaNacimiento; }
    public void setFechaNacimiento(LocalDate fechaNacimiento) { this.fechaNacimiento = fechaNacimiento; }
    public boolean puedeAutenticarse() {
        return rol != null && (Boolean.TRUE.equals(credencialConfigurada) || !CUENTAS_INICIALES.contains(email));
    }
    public void confirmarCredencial() { this.credencialConfigurada = true; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; revocarSesiones(); }

    public Rol getRol() { return rol; }
    public void setRol(Rol rol) { this.rol = rol; }
}
