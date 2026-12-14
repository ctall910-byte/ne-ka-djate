import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db.js'
import { moisDe, resultatDuMois } from '../calculs/rapport.js'
import { bilan } from '../calculs/bilan.js'
import { formaterFCFA } from '../calculs/resultat.js'
import Tableau from './Tableau.jsx'
import { Onglets } from '../composants/Ui.jsx'

const tableau = (lignes) => (
  <section className="carte overflow-x-auto">
    <table className="tableau">
      <tbody>
        {lignes.map(([nom, montant, fort]) => (
          <tr key={nom} className={fort ? 'text-lg font-bold' : ''}>
            <td>{nom}</td><td className="text-right">{formaterFCFA(montant)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </section>
)

export default function Rapports() {
  const [mois, setMois] = useState(moisDe(Date.now()))
  const [operations, mouvements, produits, dettes, reglages] = useLiveQuery(
    () => Promise.all([db.operations.toArray(), db.mouvements.toArray(), db.produits.toArray(),
      db.dettes.toArray(), db.reglages.get(1)]), [], [[], [], [], []])
  const r = resultatDuMois(operations, mouvements, produits, mois)
  const b = bilan({ operations, produits, dettes, materiel: reglages?.materiel, emprunt: reglages?.emprunt })

  return (
    <main className="page">
      <h1 className="text-[28px] font-bold">Rapports</h1>
      {!Capacitor.isNativePlatform() && (
        <button className="bouton bouton-clair no-print !w-auto" onClick={() => window.print()}>Exporter en PDF / Imprimer</button>
      )}
      <Onglets pages={{
        'Tableau de bord': <Tableau {...{ operations, mouvements, produits, dettes }} />,
        'Résultat du mois': (
          <div className="space-y-3">
            <input className="champ max-w-xs" type="month" value={mois} onChange={(e) => setMois(e.target.value)} />
            {tableau([['Ventes', r.ventes], ['Coût des marchandises vendues', r.coutMarchandises],
              ['Marge brute (ventes − coût)', r.margeBrute], ['Charges (loyer, transport…)', r.charges],
              ['Bénéfice net (marge brute − charges)', r.benefice, true],
              ['Pris par le patron', r.prelevements], ['Salaire fixé', reglages?.salaire ?? 0]])}
            {r.ventes > 0 && (
              <section className="carte">
                <h2 className="font-bold">Sur 100 FCFA vendus</h2>
                <p>{Math.round((100 * r.margeBrute) / r.ventes)} FCFA restent après avoir payé la marchandise (marge brute).</p>
                <p><b>{Math.round((100 * r.benefice) / r.ventes)} FCFA</b> restent après toutes les charges (marge nette).</p>
              </section>
            )}
          </div>
        ),
        'Bilan aujourd’hui': tableau([['Argent en caisse et mobile', b.caisse], ['Stock', b.stock],
          ['Les clients me doivent', b.creances], ['Matériel', b.materiel], ['Je dois aux fournisseurs', b.fournisseurs],
          ['Emprunt restant', b.emprunt], ['Richesse nette', b.richesse, true]]),
      }} />
    </main>
  )
}
