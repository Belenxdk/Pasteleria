import { useEffect, useRef } from 'react'

export default function FondoMovil({ children, origen = 0, ...props }) {
  const inicio = useRef(null)
  useEffect(() => {
    const el = inicio.current
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    function actualizar() {
      frame = null
      const y = el.getBoundingClientRect().top - origen * window.innerHeight
      el.style.setProperty('--desplazamiento', Math.min(52, Math.max(0, -y * .13)) + 'px')
    }
    function desplazar() {
      if (!frame) frame = requestAnimationFrame(actualizar)
    }
    function parar() {
      cancelAnimationFrame(frame)
      frame = null
      window.removeEventListener('scroll', desplazar)
      el.style.removeProperty('--desplazamiento')
    }
    function iniciar() {
      parar()
      if (reducir.matches) return
      actualizar()
      window.addEventListener('scroll', desplazar, { passive: true })
    }
    iniciar()
    reducir.addEventListener('change', iniciar)
    return () => { parar(); reducir.removeEventListener('change', iniciar) }
  }, [origen])

  return <div {...props} ref={inicio}>{children}</div>
}
