import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { verificarSesion } from "../../data/auth.js";
import { useSesion } from "../../context/SesionContext.jsx";
import {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from "../../servicios/usuarios.js";
import { mensajeDeError } from "../../servicios/errores.js";
import Ubicacion from "../../components/Ubicacion.jsx";
import { hoyLocal, validarRun } from "../../utils/registro.js";

const formularioVacio = {
  run: "",
  nombre: "",
  apellidos: "",
  direccion: "",
  region: "",
  comuna: "",
  email: "",
  fechaNacimiento: "",
  password: "",
  rol: "CLIENTE",
};

const nombreRol = {
  ADMIN: "Administrador",
  VENDEDOR: "Vendedor",
  CLIENTE: "Cliente",
};

function explicarError(error) {
  const mensaje = mensajeDeError(error);
  const campos = error.response?.data?.campos;
  return campos && Object.keys(campos).length
    ? `${mensaje}: ${Object.values(campos).join(". ")}`
    : mensaje;
}

function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [formulario, setFormulario] = useState({ ...formularioVacio });
  const [idEditando, setIdEditando] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const usuarioActual = useSesion().usuario?.id;

  useEffect(() => {
    let activo = true;

    async function cargar() {
      try {
        const lista = await listarUsuarios();
        if (activo) setUsuarios(lista);
      } catch (e) {
        if (activo) setError(explicarError(e));
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargar();
    return () => { activo = false; };
  }, []);

  async function recargar() {
    const lista = await listarUsuarios();
    setUsuarios(lista);
  }

  function limpiarFormulario() {
    setFormulario({ ...formularioVacio });
    setIdEditando(null);
  }

  function manejarCambio(evento) {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value, ...(name === "region" ? { comuna: "" } : {}) }));
    setMensaje("");
    setError("");
  }

  function manejarEditar(usuario) {
    setIdEditando(usuario.id);
    setFormulario({
      run: usuario.run ?? "",
      nombre: usuario.nombre,
      apellidos: usuario.apellidos ?? "",
      region: usuario.region ?? "",
      comuna: usuario.comuna ?? "",
      direccion: usuario.direccion ?? "",
      email: usuario.email,
      fechaNacimiento: usuario.fechaNacimiento ?? "",
      password: "",
      rol: usuario.rol,
    });
    setMensaje("");
    setError("");
  }

  async function manejarGuardar(evento) {
    evento.preventDefault();
    setMensaje("");
    setError("");

    const nombre = formulario.nombre.trim();
    const email = formulario.email.trim().toLowerCase();
    const password = formulario.password;

    if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Ingresa un nombre y un correo válido.");
      return;
    }
    if ((idEditando === null || password !== "") && password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (idEditando === null && !validarRun(formulario.run)) {
      setError("Ingresa un RUN válido, sin puntos ni guion.");
      return;
    }
    if (idEditando !== null && formulario.run.trim() && !validarRun(formulario.run)) {
      setError("RUN inválido.");
      return;
    }
    if (idEditando === null && (!formulario.apellidos.trim() || !formulario.direccion.trim())) {
      setError("Completa los apellidos y la dirección.");
      return;
    }
    const anterior = usuarios.find(u => u.id === idEditando);
    if (email !== anterior?.email && !/^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i.test(email)) {
      setError("Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com");
      return;
    }
    if (password && (!password.trim() || new TextEncoder().encode(password).length > 72)) {
      setError("Usa una contraseña no vacía de hasta 72 bytes");
      return;
    }
    const datos = {
      ...(formulario.region ? { region: formulario.region, comuna: formulario.comuna } : {}),
      nombre, email, rol: formulario.rol,
      ...(formulario.run.trim() ? { run: formulario.run.trim().toUpperCase() } : {}),
      ...(formulario.apellidos.trim() ? { apellidos: formulario.apellidos.trim() } : {}),
      ...(formulario.direccion.trim() ? { direccion: formulario.direccion.trim() } : {}),
    };
    if (formulario.fechaNacimiento) datos.fechaNacimiento = formulario.fechaNacimiento;
    // Al editar, no enviamos la contraseña si se deja vacía.
    if (password) datos.password = password;

    setGuardando(true);
    try {
      if (idEditando === null) {
        await crearUsuario(datos);
      } else {
        await actualizarUsuario(idEditando, datos);
        if (idEditando === usuarioActual) await verificarSesion();
      }
      await recargar();
      setMensaje(idEditando === null
        ? "Usuario creado correctamente."
        : "Usuario actualizado correctamente.");
      limpiarFormulario();
    } catch (e) {
      setError(explicarError(e));
    } finally {
      setGuardando(false);
    }
  }

  async function manejarEliminar(usuario) {
    if (usuario.id === usuarioActual) {
      setError("No puedes eliminar tu propia cuenta.");
      return;
    }
    if (!window.confirm(`¿Quieres eliminar la cuenta de ${usuario.nombre}?`)) return;

    setMensaje("");
    setError("");
    setEliminando(usuario.id);
    try {
      await eliminarUsuario(usuario.id);
      await recargar();
      if (idEditando === usuario.id) limpiarFormulario();
      setMensaje("Usuario eliminado correctamente.");
    } catch (e) {
      setError(explicarError(e));
    } finally {
      setEliminando(null);
    }
  }

  return (
    <main className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 className="h2">Administración de usuarios</h1>
          <p className="mb-0">Usuarios registrados: {usuarios.length}</p>
        </div>
        <Link to="/admin" className="btn btn-outline-secondary">Volver al panel</Link>
      </div>

      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <form className="card card-body mb-4" onSubmit={manejarGuardar}>
        <h2 className="h3">{idEditando === null ? "Crear usuario" : "Editar usuario"}</h2>
        {idEditando !== null && (
          <p className="text-muted">Deja la contraseña vacía para conservar la actual.</p>
        )}

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="usuario-run">RUN sin puntos ni guion</label>
            <input id="usuario-run" name="run" className="form-control" maxLength={9}
              value={formulario.run} onChange={manejarCambio} required={idEditando === null} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="usuario-apellidos">Apellidos</label>
            <input id="usuario-apellidos" name="apellidos" className="form-control" maxLength={100}
              value={formulario.apellidos} onChange={manejarCambio} required={idEditando === null} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="usuario-direccion">Dirección</label>
            <input id="usuario-direccion" name="direccion" className="form-control" maxLength={300}
              value={formulario.direccion} onChange={manejarCambio} required={idEditando === null} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="usuario-nombre">Nombre</label>
            <input id="usuario-nombre" name="nombre" className="form-control"
              value={formulario.nombre} onChange={manejarCambio} maxLength={50} required />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="usuario-email">Correo electrónico</label>
            <input id="usuario-email" name="email" className="form-control" type="email"
              value={formulario.email} onChange={manejarCambio} maxLength={100} required />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="usuario-nacimiento">Fecha de nacimiento</label>
            <input id="usuario-nacimiento" name="fechaNacimiento" className="form-control" type="date"
              value={formulario.fechaNacimiento} onChange={manejarCambio} max={hoyLocal()} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="usuario-password">Contraseña</label>
            <input id="usuario-password" name="password" className="form-control" type="password"
              value={formulario.password} onChange={manejarCambio}
              minLength={6} maxLength={50}
              required={idEditando === null} autoComplete="new-password" />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="usuario-rol">Rol</label>
            <select id="usuario-rol" name="rol" className="form-select"
              value={formulario.rol} onChange={manejarCambio}>
              <option value="CLIENTE">Cliente</option>
              <option value="VENDEDOR">Vendedor</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </div>
          <Ubicacion datos={formulario} cambiar={manejarCambio} obligatorio={idEditando === null || Boolean(usuarios.find(u => u.id === idEditando)?.region)} />
        </div>

        <div className="mt-3 d-flex gap-2">
          <button className="btn btn-success" type="submit" disabled={guardando}>
            {guardando ? "Guardando..." : idEditando === null ? "Crear usuario" : "Guardar cambios"}
          </button>
          {idEditando !== null && (
            <button type="button" className="btn btn-secondary" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      {cargando ? <p>Cargando usuarios...</p> : (
        <div className="table-responsive" role="region" aria-label="Tabla de usuarios" tabIndex={0}>
          <table className="table table-striped table-bordered align-middle">
            <caption className="visually-hidden">Usuarios registrados</caption>
            <thead className="table-dark">
              <tr>
                <th scope="col">ID</th><th scope="col">RUN</th><th scope="col">Nombre</th><th scope="col">Apellidos</th><th scope="col">Correo</th><th scope="col">Dirección</th><th scope="col">Rol</th><th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>{usuario.id}</td>
                  <td>{usuario.run ?? "—"}</td>
                  <td>{usuario.nombre}</td>
                  <td>{usuario.apellidos ?? "—"}</td>
                  <td>{usuario.email}</td>
                  <td>{[usuario.direccion, usuario.comuna, usuario.region].filter(Boolean).join(", ") || "—"}</td>
                  <td>{nombreRol[usuario.rol] ?? usuario.rol}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <button type="button" className="btn btn-warning btn-sm"
                        onClick={() => manejarEditar(usuario)}>Editar</button>
                      <button type="button" className="btn btn-danger btn-sm"
                        onClick={() => manejarEliminar(usuario)}
                        disabled={eliminando !== null || usuario.rol === "ADMIN" || usuario.id === usuarioActual}>
                        {eliminando === usuario.id ? "Eliminando..." : "Eliminar"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {usuarios.length === 0 && (
                <tr><td colSpan={8} className="text-center">No hay usuarios registrados.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default UsuariosAdmin;
