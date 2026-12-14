package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.modelo.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {
    private static final String EMISOR = "pasteleria-api";
    private final SecretKey clave;
    private final JwtParser lector;
    private final long expiracionMs;

    public JwtService(@Value("${jwt.secret}") String secreto,
                      @Value("${jwt.expiracion-ms}") long expiracionMs) {
        clave = Keys.hmacShaKeyFor(secreto.getBytes(StandardCharsets.UTF_8));
        lector = Jwts.parser().verifyWith(clave).requireIssuer(EMISOR).build();
        this.expiracionMs = expiracionMs;
    }

    public String generar(Usuario usuario) {
        Instant ahora = Instant.now();
        return Jwts.builder().issuer(EMISOR).subject(usuario.getId().toString())
                .claim("version", usuario.getVersionSesion())
                .issuedAt(Date.from(ahora)).expiration(Date.from(ahora.plusMillis(expiracionMs)))
                .signWith(clave).compact();
    }

    public Claims leer(String token) {
        Claims datos = lector.parseSignedClaims(token).getPayload();
        if (datos.getSubject() == null || datos.getExpiration() == null) {
            throw new JwtException("Faltan datos obligatorios del token");
        }
        return datos;
    }
}
