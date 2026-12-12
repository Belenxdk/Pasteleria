import { Buscador, Editor, Confirmar } from './Herramientas.jsx'
import { normalizar } from '../../utils/busqueda.js'
import { useEffect, useState } from "react";
import { useSesion } from "../../context/SesionContext.jsx";
import {
  listarProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from "../../servicios/productos.js";
import { mensajeDeError } from "../../servicios/errores.js";

function textoDeError(e) {
  const base = mensajeDeError(e);
  const campos = e.response?.data?.campos;
  if (campos && Object.keys(campos).length > 0) {
    return `${base}: ${Object.values(campos).join(". ")}`;
  }
  return base;
}

function ProductosAdmin() {
  const esAdmin = useSesion().usuario?.rol === "ADMIN";

  const [texto, setTexto] = useState('')
  const [filtro, setFiltro] = useState('')
  const [abierto, abrir] = useState(false)
  const [borrar, setBorrar] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const [editando, setEditando] = useState(null);
  const [codigo, setCodigo] = useState("");
  const [stockCritico, setStockCritico] = useState("");
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState("Tortas");
  const [precio, setPrecio] = useState("");
  const [precioAnterior, setPrecioAnterior] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [stock, setStock] = useState("");
  const [imagen, setImagen] = useState("");

  async function recargar() {
    try {
      const datos = await listarProductos();
      setProductos(datos);
    } catch (e) {
      setError(textoDeError(e));
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, []);

  function limpiarFormulario() {
    abrir(false);
    setEditando(null);
    setNombre("");
    setCategoria("Tortas");
    setPrecio("");
    setPrecioAnterior("");
    setDescripcion("");
    setStock("");
    setImagen("");
    setCodigo("");
    setStockCritico("");
  }

  function manejarEditar(producto) {
    abrir(true);
    setEditando(producto);
    setNombre(producto.nombre);
    setCategoria(producto.categoria);
    setPrecio(String(producto.precio));
    setPrecioAnterior(producto.precioAnterior == null ? "" : String(producto.precioAnterior));
    setDescripcion(producto.descripcion ?? "");
    setStock(String(producto.stock));
    setImagen(producto.imagen ?? "");
    setCodigo(producto.codigo ?? producto.id);
    setStockCritico(String(producto.stockCritico ?? ""));
    setMensaje("");
    setError("");
  }

  function cancelarEdicion() {
    limpiarFormulario();
    setMensaje("");
    setError("");
  }

  async function manejarGuardar(evento) {
    evento.preventDefault();
    setMensaje("");
    setError("");

    if (precio.trim() === "" || stock.trim() === "") {
      setError("Completa el precio y el stock.");
      return;
    }

    if (precioAnterior !== "" && (!Number.isFinite(Number(precioAnterior)) || Number(precioAnterior) <= Number(precio))) {
      setError("El precio anterior debe ser mayor que el precio actual.");
      return;
    }

    const datos = {
      codigo: codigo.trim(),
      stockCritico: stockCritico === "" ? null : Number(stockCritico),
      nombre: nombre.trim(),
      categoria,
      precio: Number(precio),
      precioAnterior: precioAnterior === "" ? null : Number(precioAnterior),
      descripcion: descripcion.trim(),
      stock: Number(stock),
      imagen: imagen.trim(),
    };

    setGuardando(true);
    try {
      if (editando !== null) {
        await actualizarProducto(editando.id, {
          ...datos,
          activo: editando.activo ?? true,
        });
        setMensaje("Producto actualizado correctamente.");
      } else {
        await crearProducto({ ...datos, activo: true });
        setMensaje("Producto creado correctamente.");
      }
      limpiarFormulario();
      await recargar();
    } catch (e) {
      setError(textoDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  async function manejarEliminar(producto) {
    setEliminando(true);

    setMensaje("");
    setError("");

    try {
      await eliminarProducto(producto.id);

      if (editando !== null && editando.id === producto.id) {
        limpiarFormulario();
      }

      setMensaje("Producto eliminado correctamente.");
      await recargar();
    } catch (e) {
      setError(textoDeError(e));
    } finally {
      setEliminando(false);
      setBorrar(null);
    }
  }

  const consulta = normalizar(texto)
  const visibles = productos.filter(p => normalizar([p.nombre, p.codigo, p.categoria].join(' ')).includes(consulta)
    && (!filtro || (filtro === 'agotado' ? p.stock === 0 :
      filtro === 'critico' ? p.stockCritico != null && p.stock <= p.stockCritico : p.stock > 0)))
  const opciones = { '': 'Todo el inventario', disponible: 'En stock', critico: 'Stock crítico', agotado: 'Agotado' }
  return (
    <main className="container py-4">
      <h1 className="h2">{esAdmin ? "Administración de productos" : "Productos"}</h1>
      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
      {!abierto && error && <div className="alert alert-danger" role="alert">{error}</div>}
      <Buscador etiqueta="Buscar nombre, categoría o código" texto={texto} cambiar={setTexto}
        filtro={filtro} elegir={setFiltro} opciones={opciones} total={visibles.length}>
        {esAdmin && <button className="btn btn-primary" onClick={() => { setError(''); setMensaje(''); abrir(true) }}>
          Nuevo producto
        </button>}
      </Buscador>
      {esAdmin && abierto && <Editor ocupado={guardando} error={error}
        cerrar={() => { limpiarFormulario(); setError('') }} titulo={editando !== null ? 'Editar producto' : 'Nuevo producto'}>
        <form onSubmit={manejarGuardar}>

          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="codigo" className="form-label">Código comercial</label>
              <input id="codigo" className="form-control mb-2" required minLength={3}
                value={codigo} onChange={e => setCodigo(e.target.value)} />
              <label htmlFor="nombre" className="form-label">
                Nombre
              </label>
              <input
                id="nombre" maxLength={100}
                type="text"
                className="form-control"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="categoria" className="form-label">
                Categoría
              </label>
              <select
                id="categoria"
                className="form-select"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                required
              >
                <option value="Tortas">Tortas</option>
                <option value="Pastelería Individual">Pastelería Individual</option>
                <option value="Sin Azúcar">Sin Azúcar</option>
              </select>
            </div>

            <div className="col-md-6">
              <label htmlFor="precio" className="form-label">
                Precio en pesos
              </label>
              <input
                id="precio"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                required
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="stockCritico" className="form-label">Stock crítico (opcional)</label>
              <input id="stockCritico" className="form-control mb-2" type="number" min="0" step="1"
                value={stockCritico} onChange={e => setStockCritico(e.target.value)} />
              <label htmlFor="stock" className="form-label">
                Stock
              </label>
              <input
                id="stock"
                type="number"
                min="0"
                step="1"
                className="form-control"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="precioAnterior" className="form-label">Precio anterior (opcional, para ofertas)</label>
              <input id="precioAnterior" type="number" min="0.01" step="0.01" className="form-control" value={precioAnterior} onChange={e => setPrecioAnterior(e.target.value)} />
              <small>El precio actual es el que paga el cliente. Dejar vacío para quitar la oferta.</small>
            </div>
            <div className="col-12">
              <label htmlFor="descripcion" className="form-label">Descripción</label>
              <textarea id="descripcion" className="form-control" maxLength={500} value={descripcion} onChange={e => setDescripcion(e.target.value)} />
            </div>
            <div className="col-12">
              <label htmlFor="imagen" className="form-label">
                Ruta de la imagen
              </label>
              <input
                id="imagen"
                type="text"
                className="form-control"
                value={imagen}
                onChange={(e) => setImagen(e.target.value)}
                placeholder="/img/productos/tienda.jpg"
              />
            </div>

            <div className="col-12">
              <button type="submit" className="btn btn-success me-2" disabled={guardando}>
                {guardando
                  ? "Guardando…"
                  : editando !== null
                  ? "Guardar cambios"
                  : "Crear producto"}
              </button>

              <button type="button" className="btn btn-secondary" onClick={cancelarEdicion}>
                  {editando ? "Cancelar edición" : "Cancelar"}
                </button>
            </div>
          </div>
        </form>
      </Editor>}
      {borrar && <Confirmar nombre={borrar.nombre} ocupado={Boolean(eliminando)}
        cancelar={() => setBorrar(null)} eliminar={() => manejarEliminar(borrar)} />}
      {cargando ? (
        <p className="text-center">Cargando productos…</p>
      ) : (
        <div className="table-responsive" role="region" aria-label="Tabla de productos" tabIndex={0}>
          <table className="table align-middle">
            <caption className="visually-hidden">Productos registrados</caption>
            <thead>
              <tr>
                <th scope="col">Imagen</th>
                <th scope="col">Nombre</th>
                <th scope="col">Categoría</th>
                <th scope="col">Precio</th>
                <th scope="col">Stock</th>
                {esAdmin && <th scope="col">Acciones</th>}
              </tr>
            </thead>

            <tbody>
              {visibles.map((producto) => (
                <tr key={producto.id}>
                  <td data-campo="Imagen">
                    <img
                      src={producto.imagen}
                      alt={producto.nombre}
                      width="70"
                      height="70"
                      style={{
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                  </td>

                  <td data-campo="Nombre"><span>{producto.nombre}</span><br /><small>{producto.codigo}</small></td>
                  <td data-campo="Categoría">{producto.categoria}</td>

                  <td data-campo="Precio">
                    {producto.precio.toLocaleString("es-CL", {
                      style: "currency",
                      currency: "CLP", maximumFractionDigits: 2,
                    })}
                  </td>

                  <td data-campo="Stock">{producto.stock} {producto.stockCritico != null && producto.stock <= producto.stockCritico &&
                    <span className="badge text-bg-warning">Stock crítico ≤ {producto.stockCritico}</span>}</td>

                  {esAdmin && (
                    <td data-campo="Acciones">
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-warning btn-sm"
                          onClick={() => manejarEditar(producto)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setBorrar(producto)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}

              {visibles.length === 0 && (
                <tr>
                  <td colSpan={esAdmin ? 6 : 5} className="text-center">
                    {productos.length ? "No hay coincidencias con estos filtros." : "No hay productos registrados."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default ProductosAdmin;
