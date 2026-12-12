import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { CartProvider, useCarrito } from '../context/CartContext.jsx'
import TarjetaProducto from '../components/TarjetaProducto.jsx'
import Catalogo from '../components/Catalogo.jsx'
import Carrito from '../pages/tienda/Carrito.jsx'
import Contacto from '../pages/tienda/Contacto.jsx'
import Blog from '../pages/tienda/Blog.jsx'
import BlogDetalle from '../pages/tienda/BlogDetalle.jsx'
import DetalleProducto from '../pages/tienda/DetalleProducto.jsx'
import api from '../servicios/api.js'
const torta = { id: 'torta', nombre: 'Torta de prueba', categoria: 'Tortas', precio: 9000, precioAnterior: 10000, stock: 2, imagen: '/torta.jpg', descripcion: 'Torta artesanal', activo: true }
const macaron = { ...torta, id: 'macaron', nombre: 'Macaron de prueba', categoria: 'Individual', precioAnterior: null }
function Contador() { const { cantidad } = useCarrito(); return <output aria-label="Unidades">{cantidad}</output> }
function montar(ui, ruta = '/') { return render(<MemoryRouter initialEntries={[ruta]}><CartProvider>{ui}</CartProvider></MemoryRouter>) }
describe('Componentes React de Mil Sabores', () => {
  let almacen
  beforeEach(() => { almacen = {}; spyOn(Storage.prototype, 'getItem').and.callFake(k => almacen[k] ?? null); spyOn(Storage.prototype, 'setItem').and.callFake((k, v) => { almacen[k] = v }) })
  afterEach(() => cleanup())
  it('renderiza tarjeta con nombre, descuento y enlace de detalle', () => {
    montar(<TarjetaProducto producto={torta} />)
    expect(screen.getByText(torta.nombre)).toBeTruthy()
    expect(screen.getByText('-10%')).toBeTruthy()
    expect(screen.getByRole('link', {name: 'Ver detalle'}).getAttribute('href')).toBe('/productos/torta')
  })
  it('agrega al contexto y respeta el stock', () => {
    montar(<><TarjetaProducto producto={torta}/><Contador/></>)
    fireEvent.click(screen.getByRole('button', {name:'Agregar al carrito'}))
    fireEvent.click(screen.getByRole('button', {name:'Agregar al carrito'}))
    expect(screen.getByLabelText('Unidades').textContent).toBe('2')
    expect(screen.getByRole('button', {name:'Sin unidades disponibles'}).disabled).toBeTrue()
  })
  it('filtra productos por categoría', () => {
    montar(<Catalogo productos={[torta, macaron]} />)
    fireEvent.click(screen.getByRole('button', {name:'Individual'}))
    expect(screen.queryByText(torta.nombre)).toBeNull()
    expect(screen.getByText(macaron.nombre)).toBeTruthy()
  })
  it('ordena por precio, descuento y nombre, y permite limpiar filtros sin resultados', () => {
    const bajo = { ...macaron, precio: 3000, stock: 0 }
    montar(<Catalogo productos={[torta, bajo]} />)
    const ordenar = value => fireEvent.change(screen.getByLabelText('Ordenar por'), { target: { value } })
    const primero = () => screen.getAllByRole('heading')[0].textContent
    ordenar('menor')
    expect(primero()).toBe(macaron.nombre)
    ordenar('mayor')
    expect(primero()).toBe(torta.nombre)
    ordenar('nombre')
    expect(primero()).toBe(macaron.nombre)
    ordenar('ofertas')
    expect(primero()).toBe(torta.nombre)
    expect(screen.getByText('Agotado')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('En stock'))
    expect(screen.getAllByRole('article').length).toBe(1)
    fireEvent.change(screen.getByLabelText('Buscar productos'), { target: { value: 'MACARÓN' } })
    expect(screen.getByText('Sin resultados')).toBeTruthy()
    fireEvent.click(screen.getByText('Limpiar filtros'))
    expect(screen.getAllByRole('article').length).toBe(2)
    fireEvent.click(screen.getByLabelText('En oferta'))
    expect(screen.getByText('1 producto')).toBeTruthy()
  })
  it('sincroniza el corazón en tarjetas repetidas y tolera datos locales dañados', () => {
    const clave = 'mil-sabores:favoritos:visita'
    almacen[clave] = '{'
    montar(<><TarjetaProducto producto={torta}/><TarjetaProducto producto={torta} compacto/></>)
    const botones = screen.getAllByRole('button', { name: 'Favorito: ' + torta.nombre })
    fireEvent.click(botones[0])
    expect(botones[1].getAttribute('aria-pressed')).toBe('true')
    expect(JSON.parse(almacen[clave])).toEqual([torta.id])
    fireEvent.click(botones[1])
    expect(botones[0].getAttribute('aria-pressed')).toBe('false')
    expect(JSON.parse(almacen[clave])).toEqual([])
  })
  it('muestra carrito vacío', () => {
    montar(<Carrito />)
    expect(screen.getByText(/Tu carrito está vacío/)).toBeTruthy()
  })
  it('actualiza y elimina unidades en la pantalla del carrito', () => {
    montar(<><TarjetaProducto producto={torta}/><Carrito/><Contador/></>)
    fireEvent.click(screen.getByRole('button', {name:'Agregar al carrito'}))
    fireEvent.click(screen.getByRole('button', {name:'Aumentar'}))
    expect(screen.getByLabelText('Unidades').textContent).toBe('2')
    fireEvent.click(screen.getByRole('button', {name:`Eliminar ${torta.nombre}`}))
    expect(screen.getByText(/Tu carrito está vacío/)).toBeTruthy()
  })
  it('valida campos del formulario de contacto vacío', () => {
    montar(<Contacto />)
    fireEvent.click(screen.getByRole('button', {name:'Enviar mensaje'}))
    expect(screen.getByText(/Escribe un mensaje/)).toBeTruthy()
    expect(screen.getByText(/Ingresa tu nombre completo/)).toBeTruthy()
  })
  it('acepta datos válidos en formulario de contacto', async () => {
    const post = spyOn(api, 'post').and.rejectWith(new Error())
    montar(<Contacto />)
    for (const [label, value] of [['Nombre completo','Cliente Prueba'],['Correo electrónico (opcional)','cliente@gmail.com'],['Asunto (opcional)','Pedido'],['Mensaje','Consulta por una torta de chocolate']]) fireEvent.change(screen.getByLabelText(label), { target: { value } })
    fireEvent.click(screen.getByRole('button', {name:'Enviar mensaje'}))
    await screen.findByText(/No se pudo confirmar/)
    expect(screen.queryByText(/Gracias/)).toBeNull()
    post.and.resolveTo({status: 201, data: {id: 1}})
    fireEvent.click(screen.getByRole('button', {name:'Enviar mensaje'}))
    await screen.findByText(/Gracias/)
  })
  it('navega desde blog hacia el artículo', () => {
    montar(<Routes><Route path="/blog" element={<Blog/>}/><Route path="/blog/:id" element={<BlogDetalle/>}/></Routes>, '/blog')
    fireEvent.click(screen.getAllByRole('link',{name:'Leer más'})[0])
    expect(screen.getByRole('heading',{name:'Cómo elegir la torta perfecta para tu evento'})).toBeTruthy()
  })
  it('carga el detalle desde la API simulada', async () => {
    spyOn(api, 'get').and.resolveTo({data:torta})
    montar(<Routes><Route path="/productos/:id" element={<DetalleProducto/>}/></Routes>, '/productos/torta')
    await waitFor(() => expect(screen.getByText('Torta artesanal')).toBeTruthy())
    expect(api.get).toHaveBeenCalledWith('/productos/torta')
    expect(screen.getByText('Stock disponible: 2')).toBeTruthy()
  })
  it('permite borrar la cantidad y limita la suma al stock real', async () => {
    spyOn(api, 'get').and.resolveTo({ data: torta })
    montar(<Routes><Route path="/productos/:id" element={<DetalleProducto/>}/></Routes>, '/productos/torta')
    const campo = await screen.findByLabelText('Cantidad')
    const agregar = screen.getByRole('button', { name: 'Agregar al carrito' })
    const cambiar = value => fireEvent.change(campo, { target: { value } })
    for (const valor of ['0', '-1', '1.5', '3', '']) {
      cambiar(valor)
      expect(agregar.disabled).toBeTrue()
    }
    expect(campo.value).toBe('')
    fireEvent.click(screen.getByLabelText('Aumentar cantidad'))
    expect(campo.value).toBe('1')
    fireEvent.click(agregar)
    cambiar('2')
    expect(agregar.disabled).toBeTrue()
    cambiar('1')
    fireEvent.click(agregar)
    expect(campo.disabled).toBeTrue()
    expect(screen.getByText('En tu carrito: 2')).toBeTruthy()
  })
  it('muestra error de producto cuando la API falla', async () => {
    spyOn(api, 'get').and.rejectWith(new Error('Producto no encontrado'))
    montar(<Routes><Route path="/productos/:id" element={<DetalleProducto/>}/></Routes>, '/productos/inexistente')
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
  })
})
