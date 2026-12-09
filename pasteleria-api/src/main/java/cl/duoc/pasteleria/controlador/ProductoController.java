package cl.duoc.pasteleria.controlador;


import cl.duoc.pasteleria.modelo.Producto;
import cl.duoc.pasteleria.servicio.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/productos")
@Tag(name = "Productos", description = "Consulta del catálogo y administración de productos.")
public class ProductoController {

    private final ProductoService servicio;

    public ProductoController(ProductoService servicio){
        this.servicio = servicio;
    }

    @Operation(summary = "Listar productos", description = "Ruta pública. Devuelve el catálogo ordenado por nombre.")
    @ApiResponse(responseCode = "200", description = "Catálogo disponible")
    @GetMapping
    public List<Producto> listar(){
        return servicio.listar();
    }

    @Operation(summary = "Consultar un producto", description = "Ruta pública. Busca un producto por su identificador.")
    @ApiResponse(responseCode = "200", description = "Producto encontrado")
    @ApiResponse(responseCode = "404", description = "Producto inexistente")
    @GetMapping("/{id}")
    public Producto obtener(@Parameter(description = "Identificador del producto") @PathVariable("id") String id){
        return servicio.buscar(id);
    }

    @Operation(summary = "Crear un producto", description = "ADMIN. Registra un producto con precio, existencias y estado.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "401", description = "Token ausente o inválido")
    @ApiResponse(responseCode = "403", description = "Rol sin permiso")
    @ApiResponse(responseCode = "201", description = "Producto creado")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Producto crear(@Valid @RequestBody Producto producto){
        return servicio.crear(producto);
    }

    @Operation(summary = "Actualizar un producto", description = "ADMIN. Modifica precio, oferta, existencias y datos del catálogo.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "401", description = "Token ausente o inválido")
    @ApiResponse(responseCode = "403", description = "Rol sin permiso")
    @ApiResponse(responseCode = "200", description = "Producto actualizado")
    @ApiResponse(responseCode = "400", description = "Datos inválidos")
    @ApiResponse(responseCode = "404", description = "Producto inexistente")
    @PutMapping("/{id}")
    public Producto actualizar(@Parameter(description = "Identificador del producto") @PathVariable("id") String id, @Valid @RequestBody Producto producto){
        return servicio.actualizar(id, producto);
    }

    @Operation(summary = "Eliminar un producto", description = "ADMIN. Retira un producto del catálogo. Las órdenes conservan su detalle histórico.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "401", description = "Token ausente o inválido")
    @ApiResponse(responseCode = "403", description = "Rol sin permiso")
    @ApiResponse(responseCode = "204", description = "Producto eliminado")
    @ApiResponse(responseCode = "404", description = "Producto inexistente")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@Parameter(description = "Identificador del producto") @PathVariable("id") String id){
        servicio.eliminar(id);
    }
}
