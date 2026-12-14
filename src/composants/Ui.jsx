import { useEffect, useRef, useState } from 'react'
import { formaterFCFA } from '../calculs/resultat.js'

// Affiche une seule partie à la fois : moins de défilement
export function Onglets({ pages }) {
  const noms = Object.keys(pages)
  const [actif, setActif] = useState(noms[0])
  return (
    <div className="space-y-3">
      <div className="flex gap-1 rounded-2xl bg-ligne p-1">
        {noms.map((n) => (
          <button key={n} onClick={() => setActif(n)} className={`min-h-11 flex-1 cursor-pointer rounded-xl px-2 text-sm font-medium ${n === actif ? 'bg-carte font-bold shadow-sm' : 'text-texte-doux'}`}>{n}</button>
        ))}
      </div>
      <div key={actif} className="entree">{pages[actif]}</div>
    </div>
  )
}

export function Message({ texte, effacer }) {
  useEffect(() => {
    if (!texte) return
    const minuteur = setTimeout(effacer, 3500)
    return () => clearTimeout(minuteur)
  }, [texte])
  if (!texte) return null
  return <p role="status" className="entree fixed inset-x-4 bottom-20 z-20 mx-auto max-w-md rounded-2xl bg-[#1B3E64] p-4 text-center font-bold text-white shadow-lg md:bottom-6">{texte}</p>
}

// Le nombre défile vers sa nouvelle valeur
export function Compteur({ valeur }) {
  const [affiche, setAffiche] = useState(valeur)
  const depart = useRef(valeur)
  useEffect(() => {
    const debut = performance.now()
    const de = depart.current
    let image
    const avancer = (t) => {
      const p = Math.min((t - debut) / 400, 1)
      depart.current = Math.round(de + (valeur - de) * p)
      setAffiche(depart.current)
      if (p < 1) image = requestAnimationFrame(avancer)
    }
    image = requestAnimationFrame(avancer)
    return () => cancelAnimationFrame(image)
  }, [valeur])
  return <>{formaterFCFA(affiche).replace(' FCFA', '')}<span className="devise">FCFA</span></>
}
