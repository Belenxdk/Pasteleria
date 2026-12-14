package cl.duoc.pasteleria.repositorio;

import cl.duoc.pasteleria.modelo.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<Usuario> findByRun(String run);
    boolean existsByRun(String run);

    @Query(value = "select * from usuarios where rol = 'ADMIN' order by id for update", nativeQuery = true)
    java.util.List<Usuario> bloquearAdministradores();

    // La cláusula sin alias de bloqueo funciona en MySQL, MariaDB y el perfil H2.
    @Query(value = "select * from usuarios where id = :id for update", nativeQuery = true)
    Optional<Usuario> bloquearPorId(Long id);
}
