import { soldes } from '../calculs/caisse.js'
import { estVente, coutDe } from '../calculs/lignes.js'
import { totalDu } from '../calculs/carnet.js'
import { valeurStock } from '../calculs/stock.js'
import { feuCredits, feuTresorerie, feuMarge, joursDeStock } from '../calculs/guide.js'
import { formaterFCFA } from '../calculs/resultat.js'

const JOUR = 86400000
const points = { vert: 'bg-succes', orange: 'bg-action', rouge: 'bg-alerte' }

export default function Tableau({ operations, produits, dettes, mouvements }) {
  const maintenant = Date.now()
  const valides = operations.filter((o) => !o.annulee)
  const periode = (de, a) => valides.filter((o) => o.date > maintenant - de * JOUR && o.date <= maintenant - a * JOUR)
  const somme = (ops) => ops.reduce((t, o) => t + o.montant, 0)
  const ventes = (ops) => somme(ops.filter(estVente))
  const cout = (ops) => ops.filter(estVente).reduce((t, o) => t + coutDe(o), 0)
  const taux = (ops) => (ventes(ops) ? (100 * (ventes(ops) - cout(ops))) / ventes(ops) : null)
  const mois = periode(30, 0)
  const s = soldes(operations)
  const argent = s.especes + s.mobile
  const creances = totalDu(dettes, 'client')
  const charges = somme(mois.filter((o) => o.type === 'charge' && o.categorie !== 'variable'))
  const t = taux(mois)
  const avant = taux(periode(60, 30))
  const stock = valeurStock(produits)
  const achats = somme(mois.filter((o) => o.type.startsWith('achat')))
  const jours = joursDeStock(Math.max(stock + cout(mois) - achats, 0), stock, cout(mois))
  const ancien = valides.some((o) => o.date < maintenant - 90 * JOUR)
  const dormants = ancien ? produits.filter((p) => p.quantite > 0
    && !mouvements.some((m) => m.produitId === p.id && m.origine === 'vente' && m.date > maintenant - 90 * JOUR)) : []

  const lignes = [
    ['Ventes des 7 derniers jours', formaterFCFA(ventes(periode(7, 0)))],
    ['Marge brute sur 30 jours', t === null ? 'Pas de vente' : `${formaterFCFA(Math.round(ventes(mois) - cout(mois)))} (${t.toFixed(1)} %)`,
      t !== null && avant !== null && feuMarge(t, avant)],
    ['Crédits clients', formaterFCFA(creances), feuCredits(creances, ventes(mois))],
    ['Argent disponible', formaterFCFA(argent), charges > 0 && feuTresorerie(argent, charges)],
    ['Dettes fournisseurs', formaterFCFA(totalDu(dettes, 'fournisseur'))],
    ['Jours de stock', jours === null ? 'Pas assez de ventes' : `${jours} jours`],
    ['Stock dormant (3 mois)', formaterFCFA(valeurStock(dormants))],
  ]

  return (
    <section className="carte overflow-x-auto">
      <table className="tableau">
        <tbody>
          {lignes.map(([nom, valeur, feu]) => (
            <tr key={nom}><td>{feu && <span className={`point block ${points[feu]}`} />}</td><td>{nom}</td><td className="text-right font-bold">{valeur}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
