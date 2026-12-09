package cl.duoc.pasteleria.config;

import cl.duoc.pasteleria.modelo.Usuario;
import cl.duoc.pasteleria.repositorio.OrdenRepository;
import cl.duoc.pasteleria.repositorio.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(1)
public class VincularOrdenesAnteriores implements CommandLineRunner {
    private final OrdenRepository ordenes;
    private final UsuarioRepository usuarios;

    public VincularOrdenesAnteriores(OrdenRepository ordenes, UsuarioRepository usuarios) {
        this.ordenes = ordenes;
        this.usuarios = usuarios;
    }

    @Override
    @Transactional
    public void run(String... args) {
        ordenes.findByCompradorIdIsNull().forEach(orden -> {
            // Cierra los registros sin correspondencia para impedir asociaciones con cuentas futuras.
            Long id = usuarios.findByEmail(orden.getUsuarioId()).map(Usuario::getId).orElse(0L);
            orden.vincularComprador(id);
        });
    }
}
