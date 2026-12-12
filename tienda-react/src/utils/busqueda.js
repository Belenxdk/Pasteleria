export function normalizar(texto) {
  return String(texto ?? '').trim().toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '')
}
