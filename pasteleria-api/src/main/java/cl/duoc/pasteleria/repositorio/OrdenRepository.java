package cl.duoc.pasteleria.repositorio;

import cl.duoc.pasteleria.modelo.Orden;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface OrdenRepository extends JpaRepository<Orden, String> {
    Optional<Orden> findByCompradorIdAndClaveSolicitud(Long compradorId, String claveSolicitud);
    Optional<Orden> findByIdAndCompradorId(String id, Long compradorId);
    List<Orden> findByCompradorIdOrderByFechaDescIdDesc(Long compradorId);
    List<Orden> findByCompradorIdIsNull();
    List<Orden> findAllByOrderByFechaDescIdDesc();

    // La cláusula sin alias de bloqueo funciona en MySQL, MariaDB y el perfil H2.
    @Query(value = "select * from ordenes where id = :id for update", nativeQuery = true)
    Optional<Orden> bloquearPorId(String id);
}
