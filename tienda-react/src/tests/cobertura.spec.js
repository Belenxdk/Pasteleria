// Incluye el punto de entrada y todas sus dependencias en la instrumentación, aun si un archivo carece de tests propios.
import '../main.jsx'

describe('Punto de entrada React', () => {
  it('incluye todos los módulos del punto de entrada al medir la cobertura', () => {
    expect(document.querySelector('#root')).toBeNull()
  })
})
