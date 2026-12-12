package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.dto.UsuarioEdicion;
import cl.duoc.pasteleria.error.ConflictoException;
import cl.duoc.pasteleria.modelo.*;
import cl.duoc.pasteleria.repositorio.UsuarioRepository;
import org.junit.jupiter.api.Test;
import java.util.*;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

class UsuarioServiceTest {
    @Test void protegeUltimoAdministrador() {
        var repo = mock(UsuarioRepository.class);
        var admin = new Usuario();
        admin.setId(1L);
        admin.setRol(Rol.ADMIN);
        when(repo.bloquearAdministradores()).thenReturn(List.of(admin));
        when(repo.bloquearPorId(1L)).thenReturn(Optional.of(admin));
        var servicio = new UsuarioService(repo, null, null);
        var cambio = new UsuarioEdicion(null, "Ana", null, "ana@gmail.com", null, null, null, null, null, Rol.CLIENTE);
        assertThrows(ConflictoException.class, () -> servicio.actualizar(1L, cambio));
        assertThrows(ConflictoException.class, () -> servicio.eliminar(1L, 2L));
        verify(repo, never()).save(any());
        verify(repo, never()).delete(any());
    }
}
