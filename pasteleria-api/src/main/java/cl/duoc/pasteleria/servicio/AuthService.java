package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.dto.LoginRequest;
import cl.duoc.pasteleria.dto.LoginResponse;
import cl.duoc.pasteleria.error.CredencialesInvalidasException;
import cl.duoc.pasteleria.modelo.Usuario;
import cl.duoc.pasteleria.repositorio.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AuthService {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public LoginResponse login(LoginRequest solicitud) {
        if (solicitud.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new CredencialesInvalidasException();
        }
        Usuario usuario = usuarios.findByEmail(solicitud.email().strip().toLowerCase(Locale.ROOT))
                .filter(Usuario::puedeAutenticarse)
                .filter(u -> encoder.matches(solicitud.password(), u.getPassword()))
                .orElseThrow(CredencialesInvalidasException::new);
        return new LoginResponse(jwt.generar(usuario), usuario.getNombre(), usuario.getEmail(), usuario.getRol().name());
    }
}
