import { Link } from 'react-router-dom'
import useFavoritos from '../../context/useFavoritos.js'
import { useSesion } from '../../context/SesionContext.jsx'
import { estaEnOferta } from '../../utils/ofertas.js'
import { useEffect, useState } from 'react'
import { Container, Spinner, Alert, Button } from 'react-bootstrap'
import Catalogo from '../../components/Catalogo.jsx'
import { listarProductos } from '../../servicios/productos.js'
import { mensajeDeError } from '../../servicios/errores.js'

function Productos({ soloOfertas = false, soloFavoritos = false }) {
    const { favoritos } = useFavoritos()
    const { estado } = useSesion()
    const [productos, setProductos] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(null)
    const [intento, setIntento] = useState(0)

    useEffect(() => {
        let ignorar = false

        async function cargar() {
            setCargando(true)
            setError(null)
            try {
                const datos = await listarProductos()
                if (!ignorar) setProductos(datos)
            } catch (e) {
                if (!ignorar) setError(mensajeDeError(e))
            } finally {
                if (!ignorar) setCargando(false)
            }
        }

        cargar()
        return () => {
            ignorar = true
        }
    }, [intento])

    const lista = productos.filter(p => p.activo !== false && (!soloOfertas || estaEnOferta(p)) &&
        (!soloFavoritos || favoritos.has(p.id)))
    return (
        <Container as="main" className="py-4">
            <h1 className="h2 mb-4 text-center">{soloFavoritos ? "Mis favoritos" : soloOfertas ? "Ofertas" : "Nuestros Productos"}</h1>

            {cargando || (soloFavoritos && estado === 'verificando') ? (
                <div className="text-center py-5">
                    <Spinner animation="border" role="status" />
                    <p className="mt-2">Cargando productos…</p>
                </div>
            ) : error ? (
                <Alert variant="danger">
                    <Alert.Heading>No pudimos cargar los productos</Alert.Heading>
                    <p>{error}</p>
                    <Button variant="outline-danger" onClick={() => setIntento((n) => n + 1)}>
                        Reintentar
                    </Button>
                </Alert>
            ) : (
                soloFavoritos && !lista.length ? <section className="sin-resultados">
                    <h2>Guarda aquí tus favoritos</h2>
                    <p>Pulsa el corazón en los productos que quieras volver a ver.</p>
                    <Link to="/productos" className="btn btn-primario">Explorar productos</Link>
                </section> : <Catalogo key={soloFavoritos ? 'favoritos' : soloOfertas ? 'ofertas' : 'todos'}
                    soloOfertas={soloOfertas} productos={lista} />
            )}
        </Container>
    )
}

export default Productos
