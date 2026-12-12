package cl.duoc.pasteleria.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Falta el correo") @jakarta.validation.constraints.Email @jakarta.validation.constraints.Size(max = 100) String email,
        @NotBlank(message = "Falta la contraseña") String password
) {
}