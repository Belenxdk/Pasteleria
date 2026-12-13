package cl.duoc.pasteleria.dto;

import cl.duoc.pasteleria.modelo.Rol;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record UsuarioNuevo(
        @NotBlank @Size(max = 9) @Pattern(regexp = "(?i)[0-9]{6,8}[0-9K]", message = "RUN inválido") String run,
        @NotBlank @Size(max = 50) String nombre,
        @NotBlank @Size(max = 100) String apellidos,
        @NotBlank @Email @Size(max = 100) String email,
        @NotBlank @Size(max = 300) String direccion,
        @NotBlank String region, @NotBlank String comuna,
        @PastOrPresent LocalDate fechaNacimiento,
        @NotBlank @Size(min = 6, max = 50) String password,
        @NotNull Rol rol
) {}
