// Icônes au trait (2 px), sans bibliothèque
const traits = {
  Accueil: 'M3 11l9-8 9 8M5 10v10h14V10',
  Ventes: 'M3 4h2l2 12h11l2-8H6M9 20h.01M17 20h.01',
  Caisse: 'M3 7h18v12H3zM3 11h18M16 15h2',
  Achats: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  Stock: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  Carnet: 'M5 4h14v16H5zM9 4v16M12 9h4',
  Prix: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  Rapports: 'M4 20h16M7 20v-7M12 20V5M17 20v-11',
  Réglages: 'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4',
  Theme: 'M20 14A8 8 0 019.5 4 8 8 0 1020 14z',
  Plus: 'M5 12h.01M12 12h.01M19 12h.01',
  Reduire: 'M15 6l-6 6 6 6',
  Agrandir: 'M9 6l6 6-6 6',
}

export default function Icone({ nom }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={traits[nom]} />
    </svg>
  )
}
