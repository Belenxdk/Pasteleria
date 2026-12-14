export function validarContacto(datos) {
  const errores = {}
  const nombre = datos.nombre.trim()
  const correo = datos.correo.trim()
  const telefono = datos.telefono.trim()
  const asunto = datos.asunto.trim()
  const mensaje = datos.mensaje.trim()

  if (!nombre || nombre.length > 100) {
    errores.nombre = 'Ingresa tu nombre completo (máximo 100 caracteres).'
  }
  if (correo && (correo.length > 100 || !/^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i.test(correo))) {
    errores.correo = 'Usa @duoc.cl, @profesor.duoc.cl o @gmail.com.'
  }
  if (telefono !== '' && !/^\+?\d{8,12}$/.test(telefono.replace(/\s/g, ''))) {
    errores.telefono = 'Ingresa un teléfono válido, por ejemplo +56 9 1234 5678.'
  }
  if (asunto.length > 100) {
    errores.asunto = 'Ingresa un asunto (máximo 100 caracteres).'
  }
  if (!mensaje || mensaje.length > 500) {
    errores.mensaje = 'Escribe un mensaje de hasta 500 caracteres.'
  }

  return errores
}