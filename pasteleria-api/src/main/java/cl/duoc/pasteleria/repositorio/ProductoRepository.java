package cl.duoc.pasteleria.repositorio;

import cl.duoc.pasteleria.modelo.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, String> {
    // La cláusula sin alias de bloqueo funciona en MySQL, MariaDB y el perfil H2.
    @Query(value = "select * from producto where id = :id for update", nativeQuery = true)
    Optional<Producto> bloquearPorId(String id);
}
