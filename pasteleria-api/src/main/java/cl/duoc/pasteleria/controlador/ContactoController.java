package cl.duoc.pasteleria.controlador;

import cl.duoc.pasteleria.modelo.Mensaje;
import cl.duoc.pasteleria.repositorio.MensajeRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/contacto")
public class ContactoController {
    private final MensajeRepository mensajes;

    public ContactoController(MensajeRepository mensajes) { this.mensajes = mensajes; }

    public record Contacto(
            @NotBlank @Size(max = 100) String nombre,
            @Email @Size(max = 100)
            @Pattern(regexp = "(?i)([^\\s@]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com))?") String correo,
            @Pattern(regexp = "(\\+?[0-9]{8,12})?") String telefono,
            @Size(max = 100) String asunto,
            @NotBlank @Size(max = 500) String mensaje) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Guardar un mensaje de contacto")
    public Map<String, Long> enviar(@Valid @RequestBody Contacto c) {
        var guardado = mensajes.save(new Mensaje(c.nombre(), c.correo(), c.telefono(), c.asunto(), c.mensaje()));
        return Map.of("id", guardado.getId());
    }

    @GetMapping
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Consultar mensajes de contacto como administrador")
    public List<Mensaje> listar() {
        return mensajes.findAll(Sort.by("id").descending());
    }
}
