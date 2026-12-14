package cl.duoc.pasteleria.dto;

import cl.duoc.pasteleria.modelo.Rol;
import java.time.Instant;

public record SesionRespuesta(Long id, String nombre, String email, Rol rol, Instant venceEn,
                              String apellidos, String direccion, String region, String comuna) {}
