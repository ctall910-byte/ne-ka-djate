import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db/db.js'
import Reglages from './ecrans/Reglages.jsx'
import Icone from './composants/Icone.jsx'
import Accueil from './ecrans/Accueil.jsx'
import Ventes from './ecrans/Ventes.jsx'
import Achats from './ecrans/Achats.jsx'
import Caisse from './ecrans/Caisse.jsx'
import Stock from './ecrans/Stock.jsx'
import Carnet from './ecrans/Carnet.jsx'
import Prix from './ecrans/Prix.jsx'
import Rapports from './ecrans/Rapports.jsx'

const ecrans = { Accueil, Ventes, Caisse, Achats, Stock, Carnet, Prix, Rapports, Réglages: Reglages }
const surTelephone = ['Accueil', 'Stock', 'Carnet']

export default function App() {
  const [nom, setNom] = useState('Accueil')
  const [reduit, setReduit] = useState(() => {
    try { return localStorage.getItem('menu') === 'reduit' } catch { return false }
  })
  const Ecran = ecrans[nom]
  // undefined : en cours de lecture ; null : jamais rempli
  const reglages = useLiveQuery(() => db.reglages.get(1).then((r) => r ?? null), [])

  function basculer() {
    setReduit(!reduit)
    try { localStorage.setItem('menu', reduit ? 'complet' : 'reduit') } catch { /* non mémorisé */ }
  }
  const style = (actif) => `flex min-h-14 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-xs font-medium md:min-h-11 md:flex-none md:shrink-0 md:flex-row md:justify-start md:gap-3 md:rounded-2xl md:px-4 md:text-base ${reduit ? 'md:!justify-center md:!px-0' : ''} ${actif ? 'bg-[#FEF0D8] text-[#1B3E64]' : ''}`
  const texte = reduit ? 'md:hidden' : ''

  if (reglages === undefined) return null
  if (reglages === null) return <Reglages premier />

  return (
    <div className={`pb-20 md:pb-0 ${reduit ? 'md:pl-[76px]' : 'md:pl-[250px]'}`}>
      <aside className={`px-5 pt-4 font-bold md:fixed md:inset-y-0 md:left-0 md:flex md:flex-col md:bg-carte md:py-3 ${reduit ? 'md:w-[76px] md:px-2' : 'md:w-[250px]'}`}>
        <div className={`flex items-center gap-3 ${reduit ? 'md:justify-center' : ''}`}>
          <img src="/icone-192.png" alt="Né ka Djaté" className="h-11 w-11 rounded-xl" />
          <span className={texte}>Né ka Djaté</span>
        </div>
        <nav className="fixed inset-x-0 bottom-0 z-10 flex bg-carte shadow-lg md:static md:mt-3 md:min-h-0 md:flex-1 md:flex-col md:gap-1 md:overflow-y-auto md:shadow-none">
          {Object.keys(ecrans).map((e) => (
            <button key={e} title={e} onClick={() => setNom(e)} className={`${style(e === nom)} ${surTelephone.includes(e) ? '' : 'max-md:hidden'}`}>
              <Icone nom={e} /><span className={texte}>{e}</span>
            </button>
          ))}
          <button onClick={() => setNom('Plus')} className={`${style(nom === 'Plus')} md:!hidden`}>
            <Icone nom="Plus" />Plus
          </button>
        </nav>
        <button onClick={basculer} title={reduit ? 'Agrandir le menu' : 'Réduire le menu'} className="mt-2 hidden min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-fond font-medium md:flex">
          <Icone nom={reduit ? 'Agrandir' : 'Reduire'} /><span className={texte}>Réduire le menu</span>
        </button>
      </aside>
      {nom === 'Plus' ? (
        <main className="page">
          {Object.keys(ecrans).filter((e) => !surTelephone.includes(e)).map((e) => (
            <button key={e} className="carte flex w-full items-center gap-3 font-bold" onClick={() => setNom(e)}><Icone nom={e} />{e}</button>
          ))}
        </main>
      ) : (
        <Ecran aller={setNom} />
      )}
    </div>
  )
}
