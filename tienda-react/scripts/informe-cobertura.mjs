import { readFileSync, writeFileSync } from 'node:fs'

const cobertura = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8'))
if (!cobertura.total) throw new Error('Ejecuta npm test antes de generar el informe.')

const escape = valor => String(valor).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]))
const metricas = [['statements', 'Sentencias'], ['branches', 'Ramas'], ['functions', 'Funciones'], ['lines', 'Líneas']]
const filas = metricas.map(([clave, nombre]) => {
  const m = cobertura.total[clave]
  return `<tr><th scope="row">${nombre}</th><td>${m.covered} / ${m.total}</td><td>${m.pct} %</td></tr>`
}).join('')
const archivos = Object.entries(cobertura).filter(([ruta]) => ruta !== 'total')
  .map(([ruta, m]) => [ruta.replaceAll('\\', '/').split('/src/').at(-1), m])
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([ruta, m]) => `<tr><th scope="row">${escape(ruta)}</th><td>${m.lines.pct} %</td><td>${m.branches.pct} %</td></tr>`)
  .join('')

writeFileSync('docs/Informe_cobertura_actualizado.html', `<!doctype html>
<html lang="es">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Informe de cobertura EFT · Mil Sabores</title>
<style>
body{font:15px system-ui;max-width:850px;margin:3rem auto;padding:0 1rem;color:#263342}
h1,h2{color:#24496a}table{border-collapse:collapse;width:100%;margin:12px 0}
th,td{padding:8px;border:1px solid #c8d3dd;text-align:left;overflow-wrap:anywhere}
thead{background:#e9f0f6}@media print{body{margin:0}tr{break-inside:avoid}}
</style>
<main>
<h1>Informe de cobertura del frontend · EFT</h1>
<p>Pastelería Mil Sabores · DSY1104 Desarrollo Fullstack II<br>Eduardo Aguirre Flores y Belén Conalef</p>
<p>Fecha de generación UTC ${escape(new Date().toISOString().slice(0, 10))}</p>
<h2>Alcance</h2>
<p>Istanbul instrumenta el punto de entrada de React y sus dependencias, incluidas páginas, componentes, contextos, servicios y utilidades. Jasmine y Karma ejecutan los casos unitarios y de componentes. Playwright verifica la API real por separado.</p>
<h2>Resultados globales</h2>
<table><thead><tr><th scope="col">Métrica</th><th scope="col">Cubierto / total</th><th scope="col">Cobertura</th></tr></thead><tbody>${filas}</tbody></table>
<h2>Cobertura por archivo</h2>
<table><thead><tr><th scope="col">Archivo</th><th scope="col">Líneas</th><th scope="col">Ramas</th></tr></thead><tbody>${archivos}</tbody></table>
</main></html>
`)
console.log('Generado docs/Informe_cobertura_actualizado.html desde el resumen de Istanbul.')
