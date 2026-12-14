import { useLayoutEffect, useRef } from 'react'

export default function FondoMovil({ children, centrado = false, ...props }) {
  const inicio = useRef(null)
  useLayoutEffect(() => {
    const el = inicio.current
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)')
    const movil = window.matchMedia('(max-width: 767px)')
    let frame
    let limite
    function medir() {
      // En marcos estrechos, reservar menos imagen para evitar un zoom excesivo.
      const recorrido = Math.min(120, Math.max(64, window.innerWidth * .09))
      limite = centrado ? recorrido / 2 : recorrido
      el.style.setProperty('--recorrido', recorrido + 'px')
      el.style.setProperty('--reserva-superior', -limite + 'px')
      desplazar()
    }
    function actualizar() {
      frame = null
      const { top, height } = el.getBoundingClientRect()
      if (top >= window.innerHeight || top + height <= 0) return
      const intensidad = movil.matches ? .2 : .3
      // Las portadas parten al entrar en pantalla. Las fotos interiores
      // alcanzan su mayor velocidad al cruzar el centro de la ventana.
      const avance = centrado
        ? (window.innerHeight - height) / 2 - top
        : Math.max(0, Math.min(window.scrollY, window.innerHeight - top))
      // Desacelerar al acercarse al borde sin detener la imagen de golpe.
      const suave = Math.tanh(avance * intensidad / limite)
      // Mantener movimiento también al entrar y salir de la ventana.
      const progreso = centrado ? .65 * suave + .35 * avance / ((window.innerHeight + height) / 2) : suave
      const y = limite * progreso
      el.style.setProperty('--desplazamiento', y + 'px')
    }
    function desplazar() {
      if (!frame) frame = requestAnimationFrame(actualizar)
    }
    function parar() {
      cancelAnimationFrame(frame)
      frame = null
      window.removeEventListener('scroll', desplazar)
      window.removeEventListener('resize', medir)
      el.style.removeProperty('--desplazamiento')
      el.style.removeProperty('--recorrido')
      el.style.removeProperty('--reserva-superior')
    }
    function iniciar() {
      parar()
      if (reducir.matches) return
      medir()
      window.addEventListener('scroll', desplazar, { passive: true })
      window.addEventListener('resize', medir)
    }
    iniciar()
    reducir.addEventListener('change', iniciar)
    return () => { parar(); reducir.removeEventListener('change', iniciar) }
  }, [centrado])

  return <div {...props} ref={inicio}>{children}</div>
}
