package cl.duoc.pasteleria.repositorio;

import cl.duoc.pasteleria.modelo.Mensaje;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MensajeRepository extends JpaRepository<Mensaje, Long> {}
