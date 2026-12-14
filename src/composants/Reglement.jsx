import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db.js'
import { MOYENS } from '../calculs/caisse.js'

// Espèces, mobile money ou crédit (avec contact et échéance)
export default function Reglement({ role, valeur, changer }) {
  const contacts = useLiveQuery(() => db.contacts.where('id').above(0).filter((c) => c.role === role).toArray(), [role], [])
  const maj = (cle) => (e) => changer({ ...valeur, [cle]: e.target.value })
  return (
    <>
      <select className="champ" value={valeur.moyen} onChange={maj('moyen')}>
        {Object.entries(MOYENS).map(([cle, nom]) => <option key={cle} value={cle}>{nom}</option>)}
        <option value="credit">À crédit</option>
      </select>
      {valeur.moyen === 'credit' && (
        <>
          <select className="champ" value={valeur.contactId} onChange={maj('contactId')}>
            <option value="">Choisir un {role} (créé dans le Carnet)</option>
            {contacts.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
          <label className="block">Échéance<input className="champ" type="date" value={valeur.echeance} onChange={maj('echeance')} /></label>
        </>
      )}
    </>
  )
}
export const reglementVide = { moyen: 'especes', contactId: '', echeance: '' }
