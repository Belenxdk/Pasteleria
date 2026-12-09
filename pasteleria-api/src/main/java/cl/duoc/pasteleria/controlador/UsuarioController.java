package cl.duoc.pasteleria.controlador;

import cl.duoc.pasteleria.dto.UsuarioEdicion;
import cl.duoc.pasteleria.dto.UsuarioNuevo;
import cl.duoc.pasteleria.dto.UsuarioRespuesta;
import cl.duoc.pasteleria.servicio.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import cl.duoc.pasteleria.dto.SesionRespuesta;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
@Tag(name = "Usuarios", description = "Administración de cuentas. Todas las operaciones requieren rol ADMIN.")
public class UsuarioController {

    private final UsuarioService servicio;

    public UsuarioController(UsuarioService servicio) {
        this.servicio = servicio;
    }

    @Operation(summary = "Listar usuarios", description = "ADMIN. Devuelve los perfiles sin hashes de contraseña.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "401", description = "Token ausente o inválido")
    @ApiResponse(responseCode = "403", description = "Rol sin permiso")
    @ApiResponse(responseCode = "200", description = "Listado de usuarios")
    @GetMapping
    public List<UsuarioRespuesta> listar() {
        return servicio.listar().stream().map(UsuarioRespuesta::de).toList();
    }

    @Operation(summary = "Consultar un usuario", description = "ADMIN. Consulta los datos de una cuenta por su identificador.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "401", description = "Token ausente o inválido")
    @ApiResponse(responseCode = "403", description = "Rol sin permiso")
    @ApiResponse(responseCode = "200", description = "Perfil encontrado")
    @ApiResponse(responseCode = "404", description = "Cuenta inexistente")
    @GetMapping("/{id}")
    public UsuarioRespuesta detalle(@Parameter(description = "Identificador del usuario") @PathVariable("id") Long id) {
        return UsuarioRespuesta.de(servicio.obtener(id));
    }

    @Operation(summary = "Crear una cuenta", description = "ADMIN. Registra un usuario con rol y contraseña inicial.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "401", description = "Token ausente o inválido")
    @ApiResponse(responseCode = "403", description = "Rol sin permiso")
    @ApiResponse(responseCode = "201", description = "Cuenta creada")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    @ApiResponse(responseCode = "409", description = "Correo o RUN duplicado")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioRespuesta crear(@Valid @RequestBody UsuarioNuevo solicitud) {
        return UsuarioRespuesta.de(servicio.crear(solicitud));
    }

    @Operation(summary = "Editar una cuenta", description = "ADMIN. Puede editar el rol y los datos de la cuenta. La fecha es opcional para cuentas antiguas.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "401", description = "Token ausente o inválido")
    @ApiResponse(responseCode = "403", description = "Rol sin permiso")
    @ApiResponse(responseCode = "200", description = "Cuenta actualizada")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    @ApiResponse(responseCode = "404", description = "Cuenta inexistente")
    @ApiResponse(responseCode = "409", description = "Correo o RUN duplicado")
    @PutMapping("/{id}")
    public UsuarioRespuesta actualizar(@Parameter(description = "Identificador del usuario") @PathVariable("id") Long id, @Valid @RequestBody UsuarioEdicion solicitud) {
        return UsuarioRespuesta.de(servicio.actualizar(id, solicitud));
    }

    @Operation(summary = "Eliminar una cuenta", description = "ADMIN. Protege la cuenta propia y las cuentas administradoras.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "401", description = "Token ausente o inválido")
    @ApiResponse(responseCode = "403", description = "Rol sin permiso")
    @ApiResponse(responseCode = "204", description = "Cuenta eliminada")
    @ApiResponse(responseCode = "404", description = "Cuenta inexistente")
    @ApiResponse(responseCode = "409", description = "Cuenta protegida")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@Parameter(description = "Identificador del usuario") @PathVariable("id") Long id, @AuthenticationPrincipal SesionRespuesta sesion) {
        servicio.eliminar(id, sesion.id());
    }
}