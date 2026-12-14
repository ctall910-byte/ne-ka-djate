// Formules de l’ebook « Mon commerce gagne-t-il vraiment ? »
export const coutRevient = (matieres, mainOeuvre, chargesMois, pieces) =>
  matieres + mainOeuvre + (pieces > 0 ? chargesMois / pieces : 0)
export const joursDeStock = (debut, fin, coutVendu) =>
  coutVendu > 0 ? Math.round(((debut + fin) / 2 / coutVendu) * 30) : null
export const seuilCommande = (parJour, delai, securite) => Math.ceil(parJour * delai + securite)
export const mensualiteMax = (benefice, salaire) => Math.max((benefice - salaire) / 2, 0)

export function feuCredits(creances, ventes) {
  if (!creances) return 'vert'
  const taux = ventes ? creances / ventes : 1
  return taux < 0.05 ? 'vert' : taux <= 0.1 ? 'orange' : 'rouge'
}
export function feuTresorerie(argent, chargesMois) {
  const semaine = chargesMois / 4
  if (argent <= semaine * 0.25) return 'rouge' // « proche de zéro »
  return argent >= semaine ? 'vert' : 'orange'
}
// Taux de marge brute en %, ce mois et le mois précédent
export function feuMarge(taux, avant) {
  const baisse = avant - taux
  return baisse < 1 ? 'vert' : baisse <= 2 ? 'orange' : 'rouge'
}
export const trancheAge = (jours) =>
  jours <= 7 ? 'Rappel amical' : jours <= 15 ? 'Demander une date' : jours <= 30 ? 'Échéancier écrit' : 'Arrêter le crédit'
