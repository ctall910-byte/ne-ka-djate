import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, exporter, restaurer } from '../db/db.js'
import { TYPES, MOYENS, soldes } from '../calculs/caisse.js'
import Operations from '../composants/Operations.jsx'
import { Onglets, Message } from '../composants/Ui.jsx'
import { formaterFCFA } from '../calculs/resultat.js'

const champ = 'champ'
const bouton = 'bouton'

export default function Caisse() {
  const operations = useLiveQuery(() => db.operations.reverse().toArray(), [], [])
  const controles = useLiveQuery(() => db.controles.reverse().limit(1).toArray(), [], [])
  const [type, setType] = useState('depart')
  const [moyen, setMoyen] = useState('especes')
  const [montant, setMontant] = useState('')
  const [compte, setCompte] = useState('')
  const [message, setMessage] = useState('')
  const total = soldes(operations)

  async function enregistrer() {
    const valeur = Number(montant)
    if (!Number.isInteger(valeur) || valeur <= 0) return setMessage('Entrez un montant entier.')
    await db.operations.add({ date: Date.now(), type, moyen, montant: valeur, annulee: false })
    setMontant('')
    setMessage('✓ Opération enregistrée')
  }

  async function controler() {
    if (compte === '') return
    const ecart = Number(compte) - total.especes
    await db.controles.add({ date: Date.now(), theorique: total.especes, compte: Number(compte), ecart })
    setCompte('')
  }

  async function choisirFichier(e) {
    const fichier = e.target.files[0]
    e.target.value = ''
    if (!fichier || !window.confirm('Remplacer toutes les données actuelles ?')) return
    try {
      await restaurer(fichier)
      setMessage('✓ Sauvegarde restaurée')
    } catch {
      setMessage('Ce fichier n’est pas une sauvegarde valide.')
    }
  }

  return (
    <main className="page">
      <h1 className="text-[28px] font-bold">Ma caisse</h1>

      <div className="trois">
        <div className="solde">Argent disponible<p className="montant">{formaterFCFA(total.especes + total.mobile)}</p></div>
        <div className="carte">Espèces<p className="montant">{formaterFCFA(total.especes)}</p></div>
        <div className="carte">Mobile money<p className="montant">{formaterFCFA(total.mobile)}</p></div>
      </div>

      <Message texte={message} effacer={() => setMessage('')} />
      <Onglets pages={{
        'Opérations': (
      <Operations titre="Opérations" operations={operations} />
        ),
        'Argent': (
      <section className="carte space-y-3">
        <select className={champ} value={type} onChange={(e) => setType(e.target.value)}>
          {Object.entries(TYPES).filter(([cle]) => ['depart', 'transfert', 'pret_recu', 'pret_rembourse', 'interets'].includes(cle)).map(([cle, t]) => <option key={cle} value={cle}>{t.nom}</option>)}
        </select>
        <select className={champ} value={moyen} onChange={(e) => setMoyen(e.target.value)}>
          {Object.entries(MOYENS).map(([cle, nom]) => <option key={cle} value={cle}>{nom}</option>)}
        </select>
        <input className={champ} type="number" inputMode="numeric" placeholder="Montant en FCFA"
          value={montant} onChange={(e) => setMontant(e.target.value)} />
        <button className={bouton} onClick={enregistrer}>Enregistrer</button>
        
      </section>
        ),
        'Soir': (
      <section className="carte space-y-2">
        <h2 className="font-bold">Contrôle du soir (espèces)</h2>
        <input className={champ} type="number" inputMode="numeric" placeholder="Argent compté"
          value={compte} onChange={(e) => setCompte(e.target.value)} />
        <button className={bouton} onClick={controler}>Comparer</button>
        {controles[0] && (
          <p>Dernier écart, le {new Date(controles[0].date).toLocaleDateString('fr-FR')} : {formaterFCFA(controles[0].ecart)}</p>
        )}
      </section>
        ),
        'Sauvegarde': (
      <section className="carte space-y-2">
        <h2 className="font-bold">Sauvegarde</h2>
        <button className={bouton} onClick={exporter}>Sauvegarder dans un fichier</button>
        <label className="block">Restaurer un fichier
          <input className={champ} type="file" accept=".json" onChange={choisirFichier} />
        </label>
      </section>
        ),
      }} />
    </main>
  )
}
