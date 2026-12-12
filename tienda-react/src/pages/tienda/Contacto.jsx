import { useState } from 'react'
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap'
import api from '../../servicios/api.js'
import { validarContacto } from '../../utils/contacto.js'

const vacio = { nombre: '', correo: '', telefono: '', asunto: '', mensaje: '' }

function Contacto() {
    const [datos, setDatos] = useState(vacio)
    const [errores, setErrores] = useState({})
    const [enviado, setEnviado] = useState(false)

    const [enviando, setEnviando] = useState(false)
    function cambiar(evento) {
        setEnviado(false)
        const { name, value } = evento.target
        setDatos((actual) => ({ ...actual, [name]: value }))
    }

    async function enviar(evento) {
        evento.preventDefault()
        const nuevosErrores = validarContacto(datos)
        setErrores(nuevosErrores)

        setEnviado(false)
        if (enviando || Object.keys(nuevosErrores).length) return
        setEnviando(true)
        try {
            const respuesta = await api.post('/contacto', {
                nombre: datos.nombre.trim(), correo: datos.correo.trim(),
                telefono: datos.telefono.replace(/\s/g, ''), asunto: datos.asunto.trim(),
                mensaje: datos.mensaje.trim(),
            })
            if (respuesta.status !== 201 || !respuesta.data?.id) throw new Error()
            setEnviado(true)
            setDatos(vacio)
        } catch {
            setErrores({ envio: 'No se pudo confirmar el envío. Conservamos tus datos para reintentar.' })
        } finally {
            setEnviando(false)
        }
    }

    return (
        <Container as="main" className="py-4">
            <h1 className="h2 text-center mb-2">Contáctanos</h1>
            <p className="text-center mb-4">
                ¿Tienes dudas o quieres hacer un pedido especial? Escríbenos.
            </p>

            <Row className="g-4">
                <Col lg={7}>
                    <Form noValidate onSubmit={enviar} className="caja-contacto">
                        {errores.envio && <Alert variant="danger">{errores.envio}</Alert>}
                        <fieldset disabled={enviando}>
                        {enviado && (
                            <Alert variant="success">
                                ¡Gracias! Recibimos tu mensaje.
                            </Alert>
                        )}

                        <Form.Group className="mb-3" controlId="nombre">
                            <Form.Label>Nombre completo</Form.Label>
                            <Form.Control
                                name="nombre" maxLength={100} required
                                value={datos.nombre}
                                onChange={cambiar}
                                placeholder="Ej: María González"
                                isInvalid={Boolean(errores.nombre)}
                            />
                            <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="correo">
                            <Form.Label>Correo electrónico (opcional)</Form.Label>
                            <Form.Control
                                type="email"
                                name="correo" maxLength={100}
                                value={datos.correo}
                                onChange={cambiar}
                                placeholder="ejemplo@gmail.com"
                                isInvalid={Boolean(errores.correo)}
                            />
                            <Form.Control.Feedback type="invalid">{errores.correo}</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="telefono">
                            <Form.Label>Teléfono (opcional)</Form.Label>
                            <Form.Control
                                name="telefono"
                                value={datos.telefono}
                                onChange={cambiar}
                                placeholder="+56 9 1234 5678"
                                isInvalid={Boolean(errores.telefono)}
                            />
                            <Form.Control.Feedback type="invalid">{errores.telefono}</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="asunto">
                            <Form.Label>Asunto (opcional)</Form.Label>
                            <Form.Control
                                name="asunto" maxLength={100}
                                value={datos.asunto}
                                onChange={cambiar}
                                placeholder="Ej: Consulta por pedido especial"
                                isInvalid={Boolean(errores.asunto)}
                            />
                            <Form.Control.Feedback type="invalid">{errores.asunto}</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="mensaje">
                            <Form.Label>Mensaje</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={4}
                                name="mensaje" maxLength={500} required
                                value={datos.mensaje}
                                onChange={cambiar}
                                placeholder="Escribe tu mensaje..."
                                isInvalid={Boolean(errores.mensaje)}
                            />
                            <Form.Control.Feedback type="invalid">{errores.mensaje}</Form.Control.Feedback>
                        </Form.Group>

                        <Button type="submit" className="btn-primario w-100">Enviar mensaje</Button>
                        </fieldset>
                    </Form>
                </Col>

                <Col lg={5}>
                    <div className="caja-contacto">
                        <h2 className="h4">Información de contacto</h2>
                        <ul className="lista-contacto">
                            <li>📍 Av. Siempre Viva 123, Santiago</li>
                            <li>📞 +56 9 1234 5678</li>
                            <li>✉️ contacto@milsabores.cl</li>
                            <li>🕒 Lunes a Sábado: 9:00 - 20:00</li>
                        </ul>
                    </div>
                </Col>
            </Row>
        </Container>
    )
}

export default Contacto