const trazos = {
  espiga: 'M12 22V9m0 0Q7 5 12 1q5 4 0 8Zm0 5Q5 14 5 7q7 1 7 7Zm0 0q7 0 7-7-7 1-7 7Zm0 6q-7 0-8-6 7 0 8 6Zm0 0q7 0 8-6-7 0-8 6Z',
  destellos: 'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6m-3 13v4m-2-2h4',
  arriba: 'M12 20V4m-7 7 7-7 7 7',
  telefono: 'M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4q0 3-4 2C10 20 4 14 3 7Q2 3 5 3Z',
  cerrar: 'M5 5l14 14M19 5 5 19',
  corazon: 'M12 21 3.8 13C-2 6 6 0 12 6 18 0 26 6 20.2 13Z',
  panel: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  menu: 'M3 6h18M3 12h18M3 18h18',
  personas: 'M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM1 21v-2a7 6 0 0 1 14 0v2M16 4a4 4 0 0 1 0 7m2 3q5 1 5 7',
  correo: 'M2 5h20v14H2zM2 6l10 8L22 6',
  salir: 'M10 3H3v18h7M9 12h12m-5-5 5 5-5 5',
  perfil: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
  buscar: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  copiar: 'M9 9h12v12H9zM5 15H3V3h12v2',
  reloj: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  torta: 'M3 21h18M4 21V10h16v11M4 14q2 4 4 0 2 4 4 0 2 4 4 0 2 4 4 0M8 10V6m4 4V5m4 5V6M12 2v.5',
  reparto: 'M2 17V5h13v12H8m7-9h4l3 5v4h-1M2 17h2m4 1a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm13 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-6-1h2',
  error: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9l6 6m0-6-6 6',
  casa: 'm3 10 9-8 9 8v11h-6v-7H9v7H3z',
  ubicacion: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  atras: 'M20 12H4m7-7-7 7 7 7',
  siguiente: 'M4 12h16m-7-7 7 7-7 7',
  bolsa: 'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',
  menos: 'M5 12h14',
  mas: 'M5 12h14M12 5v14',
  listo: 'm4 12 5 5L20 6',
}

export default function Icono({ nombre, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={trazos[nombre]} />
  </svg>
}
