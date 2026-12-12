import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarProductos } from "../../servicios/productos.js";
import { listarUsuarios } from "../../servicios/usuarios.js";
import { mensajeDeError } from "../../servicios/errores.js";
import { useSesion } from "../../context/SesionContext.jsx";

function Dashboard() {
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const { usuario: sesion } = useSesion();
  const esAdmin = sesion?.rol === "ADMIN";

  useEffect(() => {
    let ignorar = false;

    async function cargar() {
      try {
        const datos = await listarProductos();
        if (!ignorar) setProductos(datos);

        if (esAdmin) {
          const lista = await listarUsuarios();
          if (!ignorar) setUsuarios(lista);
        }
      } catch (e) {
        if (!ignorar) setError(mensajeDeError(e));
      } finally {
        if (!ignorar) setCargando(false);
      }
    }

    cargar();
    return () => {
      ignorar = true;
    };
  }, [esAdmin]);

  const criticos = productos.filter(p => p.stockCritico != null && p.stock <= p.stockCritico);
  const productosSinStock = productos.filter(
    (producto) => producto.stock === 0
  ).length;

  return (
    <main className="container py-4">
      <h1 className="h2">Panel de administración</h1>
      <p>Bienvenido, {sesion?.nombre}.</p>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h2 className="h5">Productos registrados</h2>
              <p className="display-6 mb-0">
                {cargando ? "-" : productos.length}
              </p>
            </div>
          </div>
        </div>

        {esAdmin && (
          <div className="col-12 col-md-4">
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <h2 className="h5">Usuarios registrados</h2>
                <p className="display-6 mb-0">
                  {cargando ? "-" : usuarios.length}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="col-12 col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h2 className="h5">Productos sin stock</h2>
              <p className="display-6 mb-0">
                {cargando ? "-" : productosSinStock}
              </p>
            </div>
          </div>
        </div>
      </div>

      {criticos.length > 0 && <section className="alert alert-warning" role="alert">
        <h2 className="h5">Stock crítico</h2>
        <ul>{criticos.map(p => <li key={p.id}>{p.nombre} · {p.stock} de {p.stockCritico} unidades</li>)}</ul>
      </section>}

      <nav aria-label="Áreas del panel" className="d-flex flex-wrap gap-2">
      <Link to="/admin/productos" className="btn btn-success">
        {esAdmin ? "Administrar productos" : "Ver productos"}
      </Link>

      {esAdmin && (
        <Link to="/admin/usuarios" className="btn btn-primary">
          Administrar usuarios
        </Link>
      )}

      <Link to="/admin/ordenes" className="btn btn-outline-primary">
        {esAdmin ? "Administrar órdenes" : "Ver órdenes"}
      </Link>
      {esAdmin && <Link to="/admin/mensajes" className="btn btn-outline-primary">Mensajes de contacto</Link>}
      </nav>
    </main>
  );
}

export default Dashboard;