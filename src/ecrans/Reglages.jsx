import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db.js'
import { appliquerTheme, lireTheme } from '../theme.js'
import { Message } from '../composants/Ui.jsx'

const champs = {
  commerce: 'Nom du commerce', metier: 'Métier', salaire: 'Salaire du patron par mois',
  plafond: 'Plafond de crédit par client', materiel: 'Valeur du matériel', emprunt: 'Emprunt restant au démarrage',
}
const textes = ['commerce', 'metier']

// Sert au premier lancement et aux réglages
export default function Reglages({ premier }) {
  const enregistre = useLiveQuery(() => db.reglages.get(1), [])
  const dejaUtilise = useLiveQuery(() => db.operations.count(), [], 1)
  const [saisie, setSaisie] = useState({})
  const [theme, setTheme] = useState(lireTheme())
  const [message, setMessage] = useState('')
  const valeur = (c) => saisie[c] ?? enregistre?.[c] ?? ''

  async function enregistrer() {
    const r = { id: 1 }
    for (const c of Object.keys(champs)) r[c] = textes.includes(c) ? String(valeur(c)).trim() : Number(valeur(c))
    await db.transaction('rw', db.reglages, db.operations, async () => {
      await db.reglages.put(r)
      for (const moyen of ['especes', 'mobile']) {
        const montant = Math.round(Number(saisie[moyen]))
        if (premier && montant > 0) {
          await db.operations.add({ date: Date.now(), type: 'depart', moyen, montant, annulee: false })
        }
      }
    })
    setMessage('✓ Réglages enregistrés')
  }

  const liste = premier && !dejaUtilise
    ? { ...champs, especes: 'Argent en caisse (espèces)', mobile: 'Solde mobile money' }
    : champs

  return (
    <main className="page">
      <h1 className="text-[28px] font-bold">{premier ? 'Bienvenue' : 'Réglages'}</h1>
      {premier && <p>Remplissez ce que vous savez. Tout peut être complété plus tard.</p>}
      <section className="carte max-w-xl space-y-3">
        {Object.entries(liste).map(([c, nom]) => (
          <label key={c} className="block">{nom}
            <input className="champ" type={textes.includes(c) ? 'text' : 'number'} min="0"
              value={valeur(c)} onChange={(e) => setSaisie({ ...saisie, [c]: e.target.value })} />
          </label>
        ))}
        <label className="block">Apparence
          <select className="champ" value={theme} onChange={(e) => { setTheme(e.target.value); appliquerTheme(e.target.value) }}>
            <option value="auto">Automatique</option>
            <option value="jour">Jour</option>
            <option value="sombre">Sombre</option>
          </select>
        </label>
        <button className="bouton" onClick={enregistrer}>{premier ? 'Commencer' : 'Enregistrer'}</button>
      </section>
      <Message texte={message} effacer={() => setMessage('')} />
    </main>
  )
}
