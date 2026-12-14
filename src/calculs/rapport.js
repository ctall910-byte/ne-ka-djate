import { calculerBenefice } from './resultat.js'
import { coutDe, estVente } from './lignes.js'

export const moisDe = (date) => new Date(date).toLocaleDateString('sv-SE').slice(0, 7)

export function resultatDuMois(operations, mouvements, produits, mois) {
  const ops = operations.filter((o) => !o.annulee && moisDe(o.date) === mois)
  const somme = (...types) => ops.filter((o) => types.includes(o.type)).reduce((s, o) => s + o.montant, 0)
  const ventes = somme('vente', 'vente_credit')
  const coutVendu = ops
    .filter(estVente)
    .reduce((s, o) => s + coutDe(o), 0)
  // Manquant à l’inventaire = coût en plus ; surplus = coût en moins
  const ecarts = mouvements
    .filter((m) => m.origine === 'inventaire' && moisDe(m.date) === mois)
    .reduce((s, m) => s - m.quantite * (m.cout ?? produits.find((p) => p.id === m.produitId)?.cout ?? 0), 0)
  const coutMarchandises = Math.round(coutVendu + ecarts)
  const charges = somme('charge', 'interets')
  return {
    ventes, coutMarchandises, charges,
    margeBrute: ventes - coutMarchandises,
    benefice: calculerBenefice({ ventes, coutMarchandises, charges }),
    prelevements: somme('prelevement', 'maison'),
  }
}
