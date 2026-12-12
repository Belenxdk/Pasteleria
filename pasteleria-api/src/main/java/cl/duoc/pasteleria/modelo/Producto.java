package cl.duoc.pasteleria.modelo;

import java.math.BigDecimal;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.validation.constraints.*;

@Entity
public class Producto {
    @Id
    private String id;


    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "El nombre admite hasta 100 caracteres")
    private String nombre;

    @Size(max = 500, message = "La descripción admite hasta 500 caracteres")
    @jakarta.persistence.Column(length = 500)
    private String descripcion;

    @jakarta.persistence.Column(columnDefinition = "TEXT")
    private String codigo;

    @PositiveOrZero
    private Integer stockCritico;

    public Integer getStockCritico() { return stockCritico; }
    public void setStockCritico(Integer valor) { stockCritico = valor; }
    public String getCodigo() { return codigo == null ? id : codigo; }
    public void setCodigo(String valor) { codigo = valor == null ? null : valor.strip(); }

    public void validarCodigo() {
        if (codigo == null || codigo.length() < 3)
            throw new cl.duoc.pasteleria.error.CampoInvalidoException("codigo", "Ingresa un código de al menos 3 caracteres");
    }


    @NotBlank(message = "La categoria es OBLIGATORIA")
    private String categoria;

    @NotNull(message = "El precio es OBLIGATORIO")
    @PositiveOrZero @Digits(integer = 12, fraction = 2)
    @jakarta.persistence.Column(precision = 24, scale = 2)
    private BigDecimal precio;

    @Digits(integer = 12, fraction = 2)
    @Positive(message = "El precio anterior debe ser mayor que cero")
    @jakarta.persistence.Column(precision = 24, scale = 2)
    private BigDecimal precioAnterior;

    @AssertTrue(message = "El precio anterior debe ser mayor que el precio actual")
    @com.fasterxml.jackson.annotation.JsonIgnore
    public boolean isOfertaValida() {
        return precioAnterior == null || (precio != null && precioAnterior.compareTo(precio) > 0);
    }

    public BigDecimal getPrecioAnterior() { return precioAnterior; }
    public void setPrecioAnterior(BigDecimal precioAnterior) { this.precioAnterior = precioAnterior; }

    private String imagen;

    @NotNull(message = "El stock es OBLIGATORIO")
    @PositiveOrZero(message = "El stock no puede ser negativo")
    private Integer stock;

    private Boolean activo = true;

    public Producto(){
    }

    public String getId(){return id;}
    public void setId(String id){this.id = id;}

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }

    public BigDecimal getPrecio() { return precio; }
    public void setPrecio(BigDecimal precio) { this.precio = precio; }

    public String getImagen() { return imagen == null || imagen.isBlank() ? "/img/productos/tienda.jpg" : imagen; }
    public void setImagen(String imagen) { this.imagen = imagen; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }

    public Boolean getActivo(){return activo;}
    public void setActivo(Boolean activo) { this.activo = activo;}
}