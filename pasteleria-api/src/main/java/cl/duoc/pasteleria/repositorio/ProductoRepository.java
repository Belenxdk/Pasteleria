package cl.duoc.pasteleria.repositorio;

import cl.duoc.pasteleria.modelo.Producto;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Producto p where p.id = :id")
    Optional<Producto> bloquearPorId(String id);
}
