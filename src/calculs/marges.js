export function marges(cout, vente) {
  const marge = vente - cout
  return { marge, tauxMarge: cout ? (marge / cout) * 100 : 0, tauxMarque: vente ? (marge / vente) * 100 : 0 }
}
export const prixConseille = (cout, taux) => Math.round(cout * (1 + taux / 100))
// Nombre d’unités à vendre pour couvrir les charges fixes
export const seuil = (chargesFixes, margeUnitaire) =>
  margeUnitaire > 0 ? Math.ceil(chargesFixes / margeUnitaire) : null
