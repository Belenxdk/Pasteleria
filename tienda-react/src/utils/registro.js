export function validarRun(valor = '') {
  const run = valor.trim().toUpperCase()
  if (!/^\d{6,8}[\dK]$/.test(run)) return false

  let suma = 0
  let multiplicador = 2
  for (let i = run.length - 2; i >= 0; i--) {
    suma += Number(run[i]) * multiplicador
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1
  }
  const resultado = 11 - (suma % 11)
  const esperado = resultado === 11 ? '0' : resultado === 10 ? 'K' : String(resultado)
  return run.at(-1) === esperado
}

export function hoyLocal() {
  const hoy = new Date()
  return [hoy.getFullYear(), String(hoy.getMonth() + 1).padStart(2, '0'),
    String(hoy.getDate()).padStart(2, '0')].join('-')
}
