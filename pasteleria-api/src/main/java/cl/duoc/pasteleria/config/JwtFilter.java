package cl.duoc.pasteleria.config;

import cl.duoc.pasteleria.dto.SesionRespuesta;
import cl.duoc.pasteleria.modelo.Usuario;
import cl.duoc.pasteleria.repositorio.UsuarioRepository;
import cl.duoc.pasteleria.servicio.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

public class JwtFilter extends OncePerRequestFilter {
    private final JwtService jwt;
    private final UsuarioRepository usuarios;

    public JwtFilter(JwtService jwt, UsuarioRepository usuarios) {
        this.jwt = jwt;
        this.usuarios = usuarios;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String cabecera = request.getHeader("Authorization");
        if (cabecera != null && cabecera.regionMatches(true, 0, "Bearer ", 0, 7)) {
            try {
                Claims datos = jwt.leer(cabecera.substring(7));
                usuarios.findById(Long.valueOf(datos.getSubject())).filter(Usuario::puedeAutenticarse)
                        .filter(u -> java.util.Objects.equals(u.getVersionSesion(), datos.get("version", String.class)))
                        .ifPresent(usuario -> {
                            var sesion = new SesionRespuesta(usuario.getId(), usuario.getNombre(), usuario.getEmail(),
                                    usuario.getRol(), datos.getExpiration().toInstant(), usuario.getApellidos(),
                                    usuario.getDireccion(), usuario.getRegion(), usuario.getComuna());
                            var autenticacion = UsernamePasswordAuthenticationToken.authenticated(
                                    sesion, null, List.of(new SimpleGrantedAuthority("ROLE_" + sesion.rol())));
                            SecurityContextHolder.getContext().setAuthentication(autenticacion);
                        });
            } catch (JwtException | IllegalArgumentException ex) {
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}
