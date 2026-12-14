package cl.duoc.pasteleria.servicio;

import cl.duoc.pasteleria.error.RecursoNoEncontradoException;
import cl.duoc.pasteleria.modelo.Producto;
import cl.duoc.pasteleria.repositorio.ProductoRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ProductoService {
    private final ProductoRepository repositorio;

    public ProductoService(ProductoRepository repositorio){
        this.repositorio = repositorio;
    }
    public List<Producto> listar(){
        return repositorio.findAll(Sort.by("nombre"));
    }
    public Producto buscar(String id){
        return repositorio.findById(id).orElseThrow(() -> new RecursoNoEncontradoException("No existe el producto"+ id));
    }
    public Producto crear(Producto producto){
        producto.validarCodigo();
        producto.setId(UUID.randomUUID().toString());
        if (producto.getActivo() == null){
            producto.setActivo(true);
        }
        return repositorio.save(producto);
    }

    @Transactional
    public Producto actualizar(String id, Producto datos){
        Producto actual = bloquear(id);
        datos.validarCodigo();
        actual.setCodigo(datos.getCodigo());
        actual.setStockCritico(datos.getStockCritico());
        actual.setNombre(datos.getNombre());
        actual.setDescripcion(datos.getDescripcion());
        actual.setCategoria(datos.getCategoria());
        actual.setPrecio(datos.getPrecio());
        actual.setPrecioAnterior(datos.getPrecioAnterior());
        actual.setImagen(datos.getImagen());
        actual.setStock(datos.getStock());
        if (datos.getActivo() != null){
            actual.setActivo(datos.getActivo());
        }
        return repositorio.save(actual);

    }

    @Transactional
    public void eliminar(String id){
        repositorio.delete(bloquear(id));
    }

    private Producto bloquear(String id) {
        return repositorio.bloquearPorId(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el producto " + id));
    }
}
