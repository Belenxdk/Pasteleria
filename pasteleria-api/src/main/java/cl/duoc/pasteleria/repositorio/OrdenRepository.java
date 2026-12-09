package cl.duoc.pasteleria.repositorio;

import cl.duoc.pasteleria.modelo.Orden;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import java.util.List;
import java.util.Optional;

public interface OrdenRepository extends JpaRepository<Orden, String> {
    Optional<Orden> findByCompradorIdAndClaveSolicitud(Long compradorId, String claveSolicitud);
    Optional<Orden> findByIdAndCompradorId(String id, Long compradorId);
    List<Orden> findByCompradorIdOrderByFechaDescIdDesc(Long compradorId);
    List<Orden> findByCompradorIdIsNull();
    List<Orden> findAllByOrderByFechaDescIdDesc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from Orden o where o.id = :id")
    Optional<Orden> bloquearPorId(String id);
}
