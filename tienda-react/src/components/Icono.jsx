const trazos = {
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
