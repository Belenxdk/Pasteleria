package cl.duoc.pasteleria.controlador;

import cl.duoc.pasteleria.dto.*;
import cl.duoc.pasteleria.servicio.AuthService;
import cl.duoc.pasteleria.servicio.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import cl.duoc.pasteleria.error.ErrorApi;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticación", description = "Registro, ingreso y verificación de la sesión.")
public class AuthController {
    private final AuthService servicio;
    private final UsuarioService usuarios;

    public AuthController(AuthService servicio, UsuarioService usuarios) {
        this.servicio = servicio;
        this.usuarios = usuarios;
    }

    @Operation(summary = "Iniciar sesión", description = "Ruta pública. Verifica la contraseña BCrypt y emite un JWT.")
    @ApiResponse(responseCode = "200", description = "Token de acceso emitido")
    @ApiResponse(responseCode = "400", description = "Faltan datos obligatorios",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @ApiResponse(responseCode = "401", description = "Credenciales incorrectas",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest solicitud) {
        return servicio.login(solicitud);
    }

    @Operation(summary = "Registrar un cliente", description = "Ruta pública. Valida RUN, fecha y datos de contacto. Asigna el rol CLIENTE.")
    @ApiResponse(responseCode = "201", description = "Cliente creado y token emitido")
    @ApiResponse(responseCode = "400", description = "Campos inválidos. El objeto campos indica dónde corregirlos",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @ApiResponse(responseCode = "409", description = "Correo o RUN duplicado",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public LoginResponse registro(@Valid @RequestBody RegistroRequest solicitud) {
        return usuarios.registrar(solicitud);
    }

    public record Renovacion(@jakarta.validation.constraints.NotBlank String password) {}

    @PostMapping("/renovar")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Renovar una sesión vigente con la contraseña e invalidar los JWT anteriores")
    public LoginResponse renovar(@AuthenticationPrincipal SesionRespuesta sesion,
                                 @RequestBody @Valid Renovacion solicitud) {
        return servicio.renovar(sesion.id(), solicitud.password());
    }

    @Operation(summary = "Consultar mi sesión", description = "Cualquier rol autenticado. Devuelve identidad, rol vigente en base de datos y vencimiento.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "200", description = "Sesión vigente")
    @ApiResponse(responseCode = "401", description = "Token ausente, inválido, vencido o cuenta inaccesible",
            content = @Content(schema = @Schema(implementation = ErrorApi.class)))
    @GetMapping("/me")
    public SesionRespuesta me(@AuthenticationPrincipal SesionRespuesta sesion) {
        return sesion;
    }
}
