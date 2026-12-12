package cl.duoc.pasteleria.dto;

import cl.duoc.pasteleria.modelo.Rol;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record UsuarioEdicion(
        // Opcionales: las cuentas existentes pueden no tener estos datos todavía.
        @Pattern(regexp = "(?i)[0-9]{6,8}[0-9K]", message = "RUN inválido") String run,
        @NotBlank @Size(max = 50) String nombre,
        @Size(max = 100) String apellidos,
        @NotBlank @Email @Size(max = 100) String email,
        @Size(max = 300) String direccion,
        String region, String comuna,
        @PastOrPresent LocalDate fechaNacimiento,
        @Size(min = 6, max = 50) String password,
        @NotNull Rol rol
) {}
