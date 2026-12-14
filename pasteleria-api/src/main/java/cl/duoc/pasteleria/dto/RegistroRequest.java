package cl.duoc.pasteleria.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Schema(description = "Registro público de una cuenta CLIENTE.")
public record RegistroRequest(
                @NotBlank @Size(max = 9) @Pattern(regexp = "(?i)[0-9]{6,8}[0-9K]", message = "RUN inválido, sin puntos ni guion") @Schema(example = "123456785") String run,
                @NotBlank @Size(max = 50) String nombre,
                @NotBlank @Size(max = 100) String apellidos,
                @NotBlank @Email @Size(max = 100) @Pattern(regexp = "(?i)[^\\s@]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com)", message = "Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com") String email,
                @NotBlank @Size(max = 300) String direccion,
                @NotBlank String region, @NotBlank String comuna,
                @NotNull(message = "La fecha de nacimiento es obligatoria") @PastOrPresent(message = "La fecha de nacimiento no puede ser futura") @Schema(example = "1998-04-24") LocalDate fechaNacimiento,
                @NotBlank @Size(min = 6, max = 50) @Schema(format = "password") String password) {
}
