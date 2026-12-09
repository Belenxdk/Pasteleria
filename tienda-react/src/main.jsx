import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import './correcciones.css'
import App from './App.jsx'
import { limpiarUsuariosAnteriores } from './utils/almacenamiento.js'

const contenedor = document.getElementById('root')
if (contenedor) {
  limpiarUsuariosAnteriores()
  createRoot(contenedor).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
}
