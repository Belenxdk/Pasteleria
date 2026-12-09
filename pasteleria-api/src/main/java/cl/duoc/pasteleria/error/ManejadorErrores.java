package cl.duoc.pasteleria.error;

import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import tools.jackson.databind.DatabindException;

@RestControllerAdvice
public class ManejadorErrores {
    @ExceptionHandler(RecursoNoEncontradoException.class)
    public ResponseEntity<ErrorApi> noEncontrado(RecursoNoEncontradoException ex) {
        return responder(HttpStatus.NOT_FOUND, ex.getMessage(), Map.of());
    }

    @ExceptionHandler({StockInsuficienteException.class, ConflictoException.class})
    public ResponseEntity<ErrorApi> conflicto(RuntimeException ex) {
        return responder(HttpStatus.CONFLICT, ex.getMessage(), Map.of());
    }

    @ExceptionHandler(CredencialesInvalidasException.class)
    public ResponseEntity<ErrorApi> credenciales(CredencialesInvalidasException ex) {
        return responder(HttpStatus.UNAUTHORIZED, ex.getMessage(), Map.of());
    }

    @ExceptionHandler(CampoInvalidoException.class)
    public ResponseEntity<ErrorApi> campoInvalido(CampoInvalidoException ex) {
        return responder(HttpStatus.BAD_REQUEST, "Revisa los datos marcados", Map.of(ex.getCampo(), ex.getMessage()));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorApi> cuerpoInvalido(HttpMessageNotReadableException ex) {
        if (ex.getCause() instanceof DatabindException error && error.getPath().stream()
                .anyMatch(ref -> "fechaNacimiento".equals(ref.getPropertyName()))) {
            return responder(HttpStatus.BAD_REQUEST, "Revisa los datos marcados",
                    Map.of("fechaNacimiento", "Ingresa una fecha válida con formato AAAA-MM-DD"));
        }
        return responder(HttpStatus.BAD_REQUEST, "El cuerpo de la solicitud contiene datos inválidos", Map.of());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorApi> integridad(DataIntegrityViolationException ex) {
        return responder(HttpStatus.CONFLICT, "Los datos duplican o contradicen un registro existente", Map.of());
    }

    @ExceptionHandler(PessimisticLockingFailureException.class)
    public ResponseEntity<ErrorApi> bloqueo(PessimisticLockingFailureException ex) {
        return responder(HttpStatus.CONFLICT, "El recurso se está actualizando. Reintenta la solicitud.", Map.of());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorApi> datosInvalidos(MethodArgumentNotValidException ex) {
        Map<String, String> campos = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            campos.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        return responder(HttpStatus.BAD_REQUEST, "Revisa los datos marcados", campos);
    }

    private ResponseEntity<ErrorApi> responder(HttpStatus estado, String mensaje, Map<String, String> campos) {
        return ResponseEntity.status(estado).body(new ErrorApi(estado.value(), mensaje, campos));
    }
}
