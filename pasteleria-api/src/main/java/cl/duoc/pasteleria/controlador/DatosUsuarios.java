package cl.duoc.pasteleria.controlador;

import cl.duoc.pasteleria.modelo.Rol;
import cl.duoc.pasteleria.modelo.Usuario;
import cl.duoc.pasteleria.repositorio.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

@Component
@Order(2)
public class DatosUsuarios implements CommandLineRunner {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final Environment entorno;

    public DatosUsuarios(UsuarioRepository usuarios, PasswordEncoder encoder, Environment entorno) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.entorno = entorno;
    }

    @Override
    public void run(String... args) {
        preparar("Administrador", "admin@milsabores.cl", Rol.ADMIN);
        preparar("Vendedor", "vendedor@milsabores.cl", Rol.VENDEDOR);
        preparar("Cliente", "cliente@milsabores.cl", Rol.CLIENTE);
    }

    private void preparar(String nombre, String email, Rol rol) {
        String clave = entorno.getProperty("PASTELERIA_" + rol + "_PASSWORD");
        if (clave == null || clave.isBlank()) return;
        if (clave.length() < 12 || clave.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("La clave de configuración de " + rol + " debe tener al menos 12 caracteres y hasta 72 bytes");
        }
        Usuario usuario = usuarios.findByEmail(email).orElseGet(Usuario::new);
        if (usuario.getId() != null && usuario.puedeAutenticarse()) return;
        if (usuario.getId() == null) {
            usuario.setNombre(nombre);
            usuario.setEmail(email);
            usuario.setRol(rol);
        }
        usuario.setPassword(encoder.encode(clave));
        usuario.confirmarCredencial();
        usuarios.save(usuario);
    }
}
